# Validation record

Recorded 13 December 2026 for the bundled snapshot.

## Automated checks

**27 tests passed, 0 failed** with `npm test`.

- Weighted look-through, duplicate ISIN aggregation, invalid/zero allocation handling and zero-weight securities.
- Symmetric physical-stock overlap, correct cash exclusion and duplicate-row treatment.
- Known CAGR, total return, drawdown, constant-return volatility, buy-and-hold unit accounting and missing-date intersections.
- Annual and irregular-flow XIRR, zero/negative returns, missing signs and ambiguous roots.
- CSV validation, impossible dates, invalid fund IDs, overselling and missing NAV dates.
- All ten holdings portfolios reconcile to 100%; every month-end NAV matches its official workbook.
- Foreign equity, REITs and the short-futures overlay remain distinct.
- Real combined exposures and their contributing rows tie out.
- Real historical scenario and synthetic SIP transactions use available fund/benchmark dates.
- AI fact IDs map to the correct deterministic evidence; unknown IDs and digit-containing generated prose are rejected.
- HTTP security headers, no key disclosure through status, cross-origin configuration rejection, source/traversal protection and missing-key handling.

## Browser checks

Chromium, desktop **1440 × 1100** and mobile **390 × 844**:

- Overview renders the ₹10 lakh default and 327 positive-weight stocks.
- Search HDFC Bank; open its eight contributing source rows; close the dialog.
- Open an overlap matrix cell and inspect the common-stock table.
- Switch all three performance periods; render growth and drawdown charts.
- Set HDFC Flexi Cap to zero, preview ₹8.5 lakh, apply, and verify the dashboard updates.
- Restore the sample allocation for the final demo.
- Open all ten source cards and the AI settings dialog.
- Import a valid transaction CSV and reject an impossible calendar date.
- Download the combined holdings CSV with the expected filename.
- Render all six views at mobile width with **no document-level horizontal overflow**.
- **No browser console errors or unhandled page errors** during the completed run.

## Live AI check

A real Groq `openai/gpt-oss-120b` request was completed and rendered in the browser for “Which funds overlap most, and what does that mean?” The response selected the correct highest-overlap fact. The app attached **70.33%**, **Parag Parikh Flexi Cap / Parag Parikh ELSS**, and the two correct disclosure links from deterministic evidence. The browser assertion verified the visible fact and citations.

Earlier smaller-model tests revealed loose factual phrasing and formatting failures. The final architecture constrains selection to verified fact IDs and uses deterministic statements/citations. Free-form interpretation is still model-generated and is not guaranteed correct. No claim is made of an exhaustive model evaluation.

## Default-case checkpoints

| Checkpoint | Result |
|---|---:|
| Current sample portfolio | ₹10,00,000 |
| Positive-weight physical stock ISINs | 327 |
| Top-ten weight | 31.951% |
| Largest equity industry: Banks | 24.8696% |
| HDFC / PPFAS fund-house allocation | 77% / 23% |
| Highest pairwise overlap | 70.33% |
| Three-year actual common date window | 11 Dec 2023–11 Dec 2026 |
| Common observations | 736 |
| Benchmark sessions omitted for missing fund NAVs | 10 |
| Scenario CAGR | 12.2134% |
| Nifty 500 TRI CAGR | 9.8940% |
| Synthetic SIP portfolio XIRR | 8.2902% |
| Synthetic SIP terminal value | ₹4,08,858.18 |

The scenario is hypothetical and not actual investor performance. The XIRR uses synthetic contributions against real NAVs. Only the stated source observations and model requests were verified; the full NAV history and every possible user input have not been independently audited.
