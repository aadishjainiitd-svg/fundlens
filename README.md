# Fundlens

**Ten funds. One clear picture.** A working mutual-fund look-through analyzer built for the Giga Capital AI-first trainees application.

## Open the app

[Launch Fundlens on Vercel](https://fundlens-aadishjain15.vercel.app/). This deployment is private and requires access through Vercel Authentication.

## Run locally

Requires Node.js 22 or later. The application has **no runtime dependencies** and ships with the calculated dataset.

```powershell
cd path\to\fundlens
node server.mjs
```

Open the local address printed by the server. The Vercel build uses `api/ask.js` for AI requests.

On Overview, select **Enable AI**, enter a Groq API key, and save. The key stays in that browser tab's memory and is sent with each AI request to the server, then Groq. It is not written to files or browser storage. The default model is `openai/gpt-oss-20b`. Do not commit API keys.

All charts and calculations work without a key. AI requests require internet access and available Groq quota. No subscription upgrade or paid-plan setting is enabled by this app. Groq account availability and quotas determine whether a call is accepted.

## What works

- Ten editable current fund values; defaults total ₹10 lakh.
- Combined stock exposure matched by ISIN, with source workbook/sheet/row drill-down.
- Full asset reconciliation; cash, liabilities, debt, REITs, foreign securities and underlying fund units retained.
- AMC-reported sector/industry cuts and AMFI market-cap classification, with unmapped stocks explicit.
- Pairwise physical-stock overlap matrix and common-stock detail.
- Real historical NAV buy-and-hold scenarios for one, three and five years, compared with official Nifty 500 TRI.
- Total return, CAGR, annualised volatility, maximum drawdown and beta.
- Separate transaction-based XIRR, CSV import, redemption checks and cash-flow-matched benchmark XIRR.
- Allocation sandbox showing before/after exposure changes before applying.
- Live Groq explanations tied to computed fact IDs; the app attaches the numerical fact and its source references.
- CSV holdings export, allocation export and dataset export. Official AMC workbook links remain in the evidence view; local workbook copies are omitted.
- Responsive desktop/mobile views and keyboard-accessible controls.

## Snapshot and provenance

Holdings: **30 November 2026**. Final NAV/benchmark observation: **11 December 2026**. Market-cap classification: **June 2026**. Historical series begin in December 2021 where available.

The sample contains HDFC Flexi Cap, Large Cap, Mid Cap, Small Cap, Focused, Value, Multi Cap and ELSS Tax Saver, plus Parag Parikh Flexi Cap and ELSS Tax Saver. All returns use **Direct Growth** plans. The sample was chosen to test different categories, repeated stocks, foreign holdings and hedge treatment with reproducible official disclosures. It is not a recommended allocation or a comprehensive AMC universe.

| Input | Source | Validation |
|---|---|---|
| Full monthly portfolios | Official HDFC and PPFAS spreadsheets | All ten reconcile to 100%; source rows and SHA-256 hashes retained |
| Historical NAVs | MFAPI AMFI mirror | All ten month-end NAVs checked against AMC workbooks; full history is not independently audited |
| Final NAV | Official AMFI NAVAll.txt | Direct Growth scheme code and final observation matched |
| Market caps | AMFI June 2026 workbook | ISIN matching; unmapped stocks stay unclassified |
| Benchmark | NSE Indices Nifty 500 TRI endpoint | Positive observations, date alignment, shared-session counts |

Primary discovery pages: [HDFC portfolios](https://www.hdfcfund.com/statutory-disclosure/portfolio/monthly-portfolio), [PPFAS portfolios](https://amc.ppfas.com/downloads/portfolio-disclosure/), [AMFI market caps](https://www.amfiindia.com/otherdata/categorisation-of-stocks), [AMFI NAV](https://www.amfiindia.com/net-asset-value), [NSE benchmark history](https://www.niftyindices.com/reports/historical-data). Selected workbook URLs and SHA-256 hashes are recorded in `public/data/dataset.json`.

## Calculation choices

**Current exposure:** sum the disclosed security weights multiplied by the current fund-value weights. The denominator remains the whole portfolio; equities are not silently rescaled to 100%.

**Overlap:** sum the minimum physical-stock weight for every common ISIN. No cash overlap, no equity renormalisation, no claim that overlap is return correlation.

**Historical scenario:** the entered current allocation is interpreted as an initial hypothetical allocation at the selected historical start. Buy units once and hold without rebalancing. Current stock holdings are never used to recreate historical stock returns. Use only common NAV/benchmark dates and disclose omitted sessions.

**XIRR:** solve discounted combined investor cash flows using an ACT/365 day count. Contributions buy units at actual NAVs; withdrawals sell units. Add terminal value on the last common valuation date. Invest equivalent dated cash flows in the benchmark. Reject negative unit balances; flag potentially non-unique roots when grouped cash flows change sign more than once.

**Risk:** daily/common-session sample return standard deviation × √252, peak-to-trough maximum drawdown, and beta from paired return covariance. The Nifty 500 TRI is a broad-market comparator rather than a customised strategy benchmark.

## Transactions

Use a plain CSV, without currency symbols or thousands separators:

```csv
date,fund_id,amount
2023-12-01,118955,10000
2024-01-01,118955,10000
```

Use the actual NAV transaction date. Positive `amount` means investment; negative means redemption. The fund ID is its AMFI code, displayed in the allocation lab. A transaction date must exist in both the selected fund NAVs and the benchmark. Imports stay in browser memory and are not sent to Groq. Sample transactions are synthetic: monthly ₹1,000 per fund over 36 months, applied to real NAVs.

## Verify or rebuild

Runtime and calculation tests require only Node:

```powershell
npm test
```

`npm test` checks calculation identities, edge cases, reconciliation, NAV verification, transaction accounting and AI evidence validation. The dataset is a pinned snapshot; a reproducible raw-data build is available in the separate local project, while this repository contains the deployable app.

## AI architecture

The browser sends the question, selected model, fund values and browser-tab Groq key to the server. The server recomputes the evidence rather than trusting client-supplied metrics. Groq selects verified fact IDs and explains their relevance. JSON schema restricts fact IDs; validation rejects unknown facts and digit-containing generated prose. Numeric fact statements, metric chips and workbook citations are attached by deterministic code. Qualitative explanations still need review: structural validation is not proof that model interpretation is correct.

Requests are bounded, keys are not logged or persisted, and rate-limit errors are shown explicitly. The server makes inference calls only to Groq. It does not execute model output or use it in calculations.

## Limits

- A bounded two-AMC sample, with selection/survivorship bias.
- Monthly snapshots rather than live underlying positions.
- Physical-equity exposure includes hedged arbitrage longs. Gross derivatives are separately reported; no delta-adjusted net risk engine.
- Underlying fund units are not recursively looked through.
- Foreign industry classifications are retained; they are not fully harmonised with Indian industry labels.
- Taxes, exit loads, stamp duty, cash drag between transaction dates and ELSS lock-in enforcement are not modelled.
- Private demo deployment. Browser-tab API keys are supplied per request; they are not shared across visitors.

## Project layout

```text
server.mjs                Local HTTP server and calculation evidence
api/ask.js                Vercel Groq endpoint
api/status.js             Vercel AI status
public/engine.mjs         Independently tested financial calculations
public/app.mjs            Browser interaction and rendering
public/style.css          Responsive design
public/data/dataset.json  Parsed, validated dataset used by the app
tests/engine.test.mjs     Calculation and data tests
SUBMISSION.md             Application narrative and walkthrough
```
