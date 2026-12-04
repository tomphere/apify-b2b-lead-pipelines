#!/usr/bin/env node
/**
 * Quickstart: Query freshly funded US operating startups directly from SEC EDGAR Form D
 * (filtering out >50% pooled VC/hedge/PE funds) using zero external npm packages.
 *
 * Usage:
 *   APIFY_TOKEN=apify_api_xxx node examples/sec-form-d-quickstart.mjs
 */

const token = process.env.APIFY_TOKEN;
if (!token) {
    console.error('Missing APIFY_TOKEN environment variable.');
    process.exit(1);
}

const url =
    'https://api.apify.com/v2/acts/blueoceanstar~sec-form-d-funding-leads/run-sync-get-dataset-items?maxTotalChargeUsd=0.25';

const payload = {
    excludePooledFunds: true,
    onlyNewFilings: true,
    states: ['CA', 'NY', 'TX', 'MA'],
    minAmountSoldUsd: 250000,
    maxLeads: 20,
};

const res = await fetch(url, {
    method: 'POST',
    headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
    },
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(120_000),
});

if (!res.ok) {
    const errText = await res.text().catch(() => '');
    throw new Error(`Apify Form D run failed (HTTP ${res.status}): ${errText.slice(0, 300)}`);
}

const leads = await res.json();
console.log(`Fetched ${leads.length} non-pooled US operating startup Form D filings:\n`);
for (const lead of leads) {
    const raised =
        typeof lead.totalAmountSoldUsd === 'number'
            ? `$${lead.totalAmountSoldUsd.toLocaleString('en-US')}`
            : 'Undisclosed';
    const loc = [lead.city, lead.state].filter(Boolean).join(', ') || 'US';
    const signer = lead.signerName
        ? `${lead.signerName}${lead.signerTitle ? ` (${lead.signerTitle})` : ''}`
        : 'N/A';
    console.log(
        `${lead.filingDate} | ${lead.companyName} (${loc}) | ${raised} | ${lead.industryGroup || 'Tech'} | ${signer} | ${lead.phone || 'No phone'}`
    );
}
