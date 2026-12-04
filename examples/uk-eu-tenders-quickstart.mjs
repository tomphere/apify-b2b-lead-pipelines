#!/usr/bin/env node
/**
 * Quickstart: Fetch UK + EU public IT & software tenders (CPV 72/48) from official OCDS
 * and EU TED Europa API v3 endpoints using zero external npm packages.
 *
 * Usage:
 *   APIFY_TOKEN=apify_api_xxx node examples/uk-eu-tenders-quickstart.mjs
 */

const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Missing APIFY_TOKEN environment variable.');
    process.exit(1);
}

async function runActorSync(actorId, input) {
    const url = `https://api.apify.com/v2/acts/${actorId}/run-sync-get-dataset-items?maxTotalChargeUsd=0.20`;
    const res = await fetch(url, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(input),
        signal: AbortSignal.timeout(120_000),
    });
    if (!res.ok) {
        const errText = await res.text().catch(() => '');
        throw new Error(`${actorId} failed (HTTP ${res.status}): ${errText.slice(0, 300)}`);
    }
    return res.json();
}

const [ukTenders, euTenders] = await Promise.all([
    runActorSync('blueoceanstar~uk-gov-tenders-intel', {
        sources: ['contracts_finder', 'find_a_tender'],
        stages: ['tender'],
        cpvPrefixes: ['72', '48'],
        smeOnly: true,
        maxTenders: 10,
    }),
    runActorSync('blueoceanstar~eu-ted-tenders-intel', {
        countries: ['DE', 'FR', 'NL'],
        stages: ['tender'],
        cpvPrefixes: ['72', '48'],
        maxTenders: 10,
    }),
]);

console.log(`UK IT Tenders: ${ukTenders.length} | EU IT Tenders: ${euTenders.length}\n`);
for (const item of [...ukTenders.slice(0, 5), ...euTenders.slice(0, 5)]) {
    const region = item.publicationNumber ? `EU-${item.buyerCountry || 'EEA'}` : 'UK';
    const currency = item.valueCurrency || (region === 'UK' ? 'GBP' : 'EUR');
    const amount =
        typeof item.valueAmount === 'number'
            ? `${currency} ${item.valueAmount.toLocaleString('en-US')}`
            : 'Value N/A';
    console.log(
        `[${region}] ${item.title} | ${amount} | Buyer: ${item.buyerName || 'Public Buyer'} (${item.buyerEmail || 'No email'}) | ${item.noticeUrl}`
    );
}
