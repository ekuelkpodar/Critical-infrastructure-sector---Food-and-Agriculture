# Methodology

## Principles

1. **Observed, dated, sourced.** Every statistic is an observation published by a named source for a stated period. The Atlas stores it with that period and never relabels it as "current".
2. **No invention.** The platform does not estimate, interpolate, forecast or back-fill missing values. An indicator without verified data is shown as *not available*, with the reason.
3. **Missing is not zero.** A withheld or absent value is stored as NULL with a suppression status and is rendered as a dash, excluded from totals and rankings, and drawn in a separate "no data" colour on maps.
4. **Like with like.** Figures from different programs are never combined into one series, even when they share a name.

## Indicators and their caveats

- **Establishments, employment, payroll (County Business Patterns).** Establishments with paid employees; mid-March employment; annual payroll. Reference years 2017, 2022 and 2023. CBP applies noise infusion and withholds some cells; source flags are preserved. Industry definitions changed between NAICS 2017 and NAICS 2022, so some detailed codes are not comparable across years.
- **Economic Census highlights (2017, 2022).** Establishment counts and value of shipments for NAICS 325 as published in a Census Bureau article; dollar values are nominal (not adjusted for inflation). The Economic Census and CBP count establishments differently (14,961 vs 14,543–13,571 depending on year and program); the dashboard shows both, labelled, and explains why they differ.
- **Change indicators** (for example +10.2 % establishments 2017→2022) are computed only between two observations of the same metric from the same program, and are stored with an interval period.
- **Producer price indexes and monthly employment (BLS).** Index levels are relative to each series' base period and are not comparable across series. Recent months are preliminary and are revised by BLS; each refresh is a new dataset version.
- **Fertilizer statistics (FAOSTAT).** Tonnes of nutrient (N, P₂O₅, K₂O), not product tonnes. Many values carry FAO flags (official, estimated, imputed), which are shown.
- **Toxics Release Inventory (EPA).** Sums of quantities reported by facilities whose primary NAICS code begins with 325. TRI covers listed chemicals above reporting thresholds from covered facilities; it is not a complete inventory of emissions. **A reported release quantity is not a measure of exposure, toxicity, risk, environmental damage or legal violation**: chemicals differ greatly in hazard, and releases include permitted and managed disposal. The Atlas publishes state and national totals only and makes no statement about any community or facility.
- **Chemical Data Reporting (EPA).** Only the number of chemicals reported per cycle is loaded; production volumes are not.

## Disclosure control

State is the finest geography. Platform-computed cells built from fewer than three reporting units are suppressed (72 state–industry TRI cells in the current snapshot); cells withheld by the source stay withheld. No complementary-suppression analysis is performed beyond this rule, which is a known limitation recorded in the plan.

## Content

Explanatory content (chemicals, technologies, controls, regulations, incidents, courses) is original summary text written for the Atlas, each record citing registry sources. Incident case studies report findings from official investigations and separate documented facts from unknowns. Regulatory entries record a legal status and the date it was last verified. Chemical identifiers and computed properties come from PubChem.

## Knowledge graph

Nodes are published records and categories; edges are derived from the cross-references in the seed content. Each edge stores its source, an evidence statement, a confidence level, a verification status and a review date. Supply-chain and cross-sector edges link **categories of industry**, labelled *documented*, *widely accepted* or *illustrative*; widths in diagrams are uniform because no flow quantities are loaded.

## Simulations

All four models are synthetic teaching models on fictional systems with abstract units. Results depend on the stated assumptions, are reproducible from the seed, and are labelled synthetic in the UI and in exports. Monte Carlo outputs show the median with a 5th–95th percentile band. Sensitivity analysis varies defensive levers one at a time; the models do not search for damaging scenarios and cannot be pointed at real facilities.

## Maturity self-assessment

Thirteen domains, four practices each, rated 0–5 (0 = not assessed). A domain score is the mean of its **rated** practices; unrated practices are excluded rather than counted as zero. The overall score is the mean of rated domains. The roadmap lists practices at level 1 ("Now"), level 2 ("Next") and level 3 without confirmed evidence ("Later"). The baseline shown on the radar chart (level 3) is illustrative. This is an educational instrument designed for this platform; it is not a NIST assessment, a certification, or evidence of regulatory compliance.

## Assistant

Requests are screened for unsafe or out-of-scope intent, then answered from the top-ranked passages of published Atlas content. Without an API key the answer is the passages themselves; with one, a model writes a short answer restricted to those passages and must cite them. Citations are registry sources attached to the retrieved records, so they cannot be invented. Retrieved text is treated as data, not instructions.

## Research index

Publications are retrieved from OpenAlex by fixed topic queries and ranked by citation count. This is a bibliographic convenience, not a systematic review: some highly cited results are only loosely related to the chemical sector, and inclusion is not endorsement.
