# B2B Lead & Intelligence Pipelines (n8n · MCP · Node.js)

Production-ready automation templates, Streamable HTTP MCP configs, and zero-dependency Node.js snippets connecting to high-signal B2B data sources (**SEC EDGAR Form D**, **UK Contracts Finder & Find a Tender**, **EU TED Europa v3**, and **Shopify App Store Merchant Intelligence**) without brittle browser scraping or CAPTCHA headaches.

---

## Live Data Connectors (Pay-per-Event · Official APIs & Store Discounts)

All 5 connectors support Apify Store tiered subscription discounts (**10% off Bronze · 20% off Silver · 30% off Gold+**). You can test each one directly in your browser using the **1-Click Preset Task** links below:

| Pipeline / Connector | Primary Data Source | Key Capabilities | 1-Click Preset Task | Live Actor / Docs |
| :--- | :--- | :--- | :--- | :--- |
| **US Funded Startup Leads** (`sec-form-d-funding-leads`) | SEC EDGAR EFTS + `primary_doc.xml` | Isolates operating startups (`excludePooledFunds: true`), extracts CEO/signer phone, SAFE/Equity amounts & `FUNDING_SUMMARY` | [Weekly Non-Pooled Startups](https://apify.com/blueoceanstar/sec-form-d-funding-leads/examples/us-funded-tech-startups-weekly) | [Apify Store](https://apify.com/blueoceanstar/sec-form-d-funding-leads) · [Free Web Radar](https://staroceanx.com/) |
| **UK Government Tenders** (`uk-gov-tenders-intel`) | UK Contracts Finder + Find a Tender (OCDS 1.1) | Dual-portal deduped feed with `buyerEmail`, GBP `awards[].value` fallback, CPV & `smeOnly` filters | [UK IT & Software Tenders](https://apify.com/blueoceanstar/uk-gov-tenders-intel/examples/uk-it-software-gov-tenders-sme) | [Apify Store](https://apify.com/blueoceanstar/uk-gov-tenders-intel) |
| **EU TED Public Tenders** (`eu-ted-tenders-intel`) | EU TED Europa API v3 (27+ EU & EEA states) | ISO-2/ISO-3 country mapping, multilingual (`eng`) fallback, CPV codes, contract values & winners | [EU IT & Software (DE/FR/NL)](https://apify.com/blueoceanstar/eu-ted-tenders-intel/examples/eu-it-software-ted-tenders) | [Apify Store](https://apify.com/blueoceanstar/eu-ted-tenders-intel) |
| **Shopify App Reviews Intel** (`shopify-app-reviews-intel`) | Shopify App Store | Full 1–5★ merchant reviews, developer replies, `replyDelayDays`, pricing plans & 10-tag pain report | [Inventory Sync Pain Points](https://apify.com/blueoceanstar/shopify-app-reviews-intel/examples/shopify-inventory-sync-pain-points) | [Apify Store](https://apify.com/blueoceanstar/shopify-app-reviews-intel) |
| **Shopify App Intel MCP** (`shopify-app-intel-mcp`) | Apify Standby Streamable HTTP MCP | Live search, pricing breakdown, pain tagging & 2–6 app competitor gap benchmarks | [1-Click App Pain Audit](https://apify.com/blueoceanstar/shopify-app-intel-mcp/examples/shopify-app-pain-point-audit) | [Apify Store](https://apify.com/blueoceanstar/shopify-app-intel-mcp) · [Glama](https://glama.ai/mcp/connectors/io.github.tomphere/shopify-app-intel-mcp) · [Docs](https://stockguard.fly.dev/mcp-intel) |

---

## 1. Ready-to-Import n8n Workflows (`/workflows`)

Import either JSON directly in **n8n → Workflows → Import from File** and set two environment variables:
- `APIFY_TOKEN` — your Apify personal API token
- `SLACK_WEBHOOK_URL` — target Slack Incoming Webhook URL

1. **[`workflows/sec-form-d-weekly-slack-leads.json`](workflows/sec-form-d-weekly-slack-leads.json)**  
   Runs every Monday at `08:00 UTC`, filters out >50% hedge/VC pooled funds (`excludePooledFunds: true`, `onlyNewFilings: true`, `minAmountSoldUsd: 250000`), deduplicates by accession number, and posts funded startup leads with signer phones & EDGAR links to Slack.
2. **[`workflows/uk-eu-gov-tenders-daily-radar.json`](workflows/uk-eu-gov-tenders-daily-radar.json)**  
   Runs daily at `07:00 UTC`, queries both UK OCDS portals and EU TED Europa (`DE`, `FR`, `NL`) for IT/software tenders (`cpvPrefixes: ["72", "48"]`), normalizes GBP/EUR contract values, and sends a single sorted Slack procurement digest.

---

## 2. Node.js Quickstart (`fetch`, Zero External Dependencies)

```js
const APIFY_TOKEN = process.env.APIFY_TOKEN;

const response = await fetch(
  'https://api.apify.com/v2/acts/blueoceanstar~sec-form-d-funding-leads/run-sync-get-dataset-items?maxTotalChargeUsd=0.25',
  {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${APIFY_TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      excludePooledFunds: true,
      onlyNewFilings: true,
      states: ['CA', 'NY', 'TX'],
      minAmountSoldUsd: 250000,
      maxLeads: 20,
    }),
  }
);

if (!response.ok) {
  throw new Error(`HTTP ${response.status}`);
}

const leads = await response.json();
console.log(`Fetched ${leads.length} non-pooled US startup Form D filings.`);
```

See also: [`examples/uk-eu-tenders-quickstart.mjs`](examples/uk-eu-tenders-quickstart.mjs) for a parallel UK + EU public procurement quickstart.

---

## 3. AI Agent MCP Config (Claude Desktop / Cursor / Windsurf)

Connect directly to the hosted Streamable HTTP endpoint (`io.github.tomphere/shopify-app-intel-mcp` in the Official MCP Registry):

```json
{
  "mcpServers": {
    "shopify-app-intel": {
      "url": "https://blueoceanstar--shopify-app-intel-mcp.apify.actor/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_APIFY_API_TOKEN",
        "Accept": "application/json, text/event-stream"
      }
    }
  }
}
```

Or add directly in Claude Code CLI:

```bash
claude mcp add --transport http shopify-app-intel \
  https://blueoceanstar--shopify-app-intel-mcp.apify.actor/mcp \
  --header "Authorization: Bearer YOUR_APIFY_API_TOKEN"
```

---

## 4. Tutorials & Case Studies

- **SEC Form D Pipeline Guide:** [How to Filter Out 50%+ Noise in SEC EDGAR Form D Filings to Find Freshly Funded US Startups](https://dev.to/tomphere/how-to-filter-out-50-noise-in-sec-edgar-form-d-filings-to-find-freshly-funded-us-startups-cd1) (Dev.to)
- **Shopify MCP & Negative-Review Benchmark:** [How I Used an MCP Server and 82 Negative Shopify Reviews to Pick My Micro-SaaS Niche](https://dev.to/tomphere/how-i-used-an-mcp-server-and-82-negative-shopify-reviews-to-pick-my-micro-saas-niche-46ei) (Dev.to)
- **UK & EU Public IT Tenders Radar Guide:** [Monitoring UK & EU Public IT Tenders Daily via Official OCDS and TED v3 APIs (No Scraping)](https://dev.to/tomphere/monitoring-uk-eu-public-it-tenders-daily-via-official-ocds-and-ted-v3-apis-no-scraping-h1d) (Dev.to)
- **Hosted MCP Documentation & JSON Snippets:** [stockguard.fly.dev/mcp-intel](https://stockguard.fly.dev/mcp-intel)
- **Resulting Micro-SaaS Case Study:** [StockGuard Safe Inventory Sync](https://stockguard.fly.dev/product)

---

## License

MIT