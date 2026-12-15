# Fundlens — Giga Capital Project 1

**Built by Aadish Jain · IIT Delhi**

## The question

Does owning ten mutual funds create ten distinct sources of exposure? Fundlens makes the underlying ownership visible and lets an investor test how allocation changes affect it.

## What I built

A private Vercel web application that combines the full monthly portfolios of ten funds, traces stock exposures to original workbook rows, measures overlap, evaluates real NAV-based performance against Nifty 500 TRI, and calculates cash-flow-matched XIRR. Groq explains verified facts through an evidence-linked interface.

## Findings in the illustrative ₹10 lakh portfolio

- **327 positive-weight underlying stock ISINs**, but the largest ten account for **31.95%** of the whole portfolio.
- **Banks account for 24.87%**, the largest reported equity industry.
- **70.33% shared physical-stock weight** between Parag Parikh Flexi Cap and Parag Parikh ELSS, the highest pairwise overlap in this sample.
- **77% of the entered portfolio is in HDFC funds**: adding fund names does not necessarily diversify the fund house.

These are dated portfolio facts, not buy/sell recommendations. Holdings are from 30 November 2026 and investment values are illustrative.

## A three-minute walkthrough

**0:00–0:30 — Start with the question.** Open Overview. Show the ten-fund sample, stock count and top-ten concentration. Explain that current values are editable.

**0:30–1:00 — Follow a number to its source.** Open Holdings, search HDFC Bank, and open its exposure detail. Show contributions across funds and the Excel sheet/row source links. Explain ISIN matching and the whole-portfolio denominator.

**1:00–1:30 — Test apparent diversification.** Open Overlap. Inspect the highest-overlap pair and show the shared securities. Explain the minimum-weight formula and why it is not return correlation.

**1:30–2:00 — Change an assumption.** In Allocation lab, change a fund value and show changes in concentration and market-cap exposure before applying. Distinguish an analytical experiment from an executable rebalance.

**2:00–2:30 — Separate portfolio returns from investor returns.** Show the buy-and-hold historical scenario, then the separate XIRR section. Explain the same-dated benchmark cash flows and synthetic sample transactions.

**2:30–3:00 — Demonstrate AI with boundaries.** Ask “Which funds overlap most, and what does that mean?” Show the computed fact, source links, and qualitative interpretation. Close on the Evidence page and scope limitations.

## How AI was used

AI assisted with problem framing, source discovery, parsing design, implementation, testing and UI development. In the product, Groq interprets server-computed facts; it does not calculate financial outputs. I tested live responses and tightened the design after a smaller model loosely described supporting evidence. The resulting fact-ID architecture attaches numerical statements and source references from code rather than relying on the model to recreate them.

## Validation

The automated suite covers weighted exposure, overlap, drawdown, buy-and-hold returns, irregular-cash-flow XIRR, redemptions, missing dates and ambiguous roots. All ten holdings files reconcile to 100%, and all ten month-end NAVs match the official AMC workbooks. Desktop and mobile interactions were exercised, including exports, allocation edits, details, transaction import and AI integration. See `VALIDATION.md` for the final recorded checks.

## Trade-offs I would explain in an interview

The universe is deliberately bounded to two AMCs so complete disclosure parsing and traceability could be demonstrated in one day. More AMCs, a rolling ingestion pipeline, recursive fund-of-fund exposure and derivative netting are natural extensions. The current app makes these boundaries visible instead of presenting partial coverage as complete.

## Application note draft

Hi Giga Capital team,

I built Fundlens for the mutual-fund look-through challenge. It combines ten real fund portfolios, traces exposures to source disclosures, measures overlap, and compares historical returns and cash-flow XIRR with Nifty 500 TRI. It also includes an allocation sandbox and a Groq-powered analyst grounded in calculated facts.

My focus was making the analysis inspectable: complete holdings reconciliation, source-row links, separate treatment of current exposure and historical returns, and explicit limitations around hedging and data coverage.

I’m a final-year undergraduate at IIT Delhi. The project includes the runnable app, source links and hashes, methodology, tests and a short walkthrough guide.

Best,
Aadish

