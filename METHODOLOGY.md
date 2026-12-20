# Methodology

## Principles

1. **Observed, dated, sourced.** Every statistic is an observation published by a named source for a stated period. The Atlas stores it with that period and never relabels it as "current".
2. **No invention.** The platform does not estimate, interpolate, forecast or back-fill missing values. An indicator without verified data is shown as *not available*, with the reason. Where a source itself publishes a forecast (ERS farm income for the current year), it is loaded with the source's own forecast flag and labelled as such.
3. **Missing is not zero.** A withheld or absent value is stored as NULL with a suppression status and is rendered as a dash, excluded from totals and rankings, and drawn in a separate "no data" colour on maps.
4. **Like with like.** Figures from different programs are never combined into one series, even when they share a name.

## Indicators and their caveats

- **Farm income, cash receipts and expenses (USDA ERS Farm Income and Wealth Statistics).** Nominal dollars, calendar years from 2000. The publication year is an ERS forecast and the preceding year an estimate subject to revision; both carry the source's quality flag. Cash receipts are *sales*, attributed to the state where the commodity was sold — not a measure of production volume or of profit. Net farm income can be negative and the metric is configured to allow it; it is never clamped to zero.
- **Food dollar (USDA ERS Food Dollar Series).** The series decomposes a dollar of U.S. consumer food expenditure into industry groups and into primary factors. The Atlas keeps each account (marketing bill, industry group, primary factor) separate, shows one year at a time, and preserves negative values: taxes are published net of subsidies and can be negative. Industry-group and primary-factor detail are published for the top-level accounts only. Shares are the source's own, not platform arithmetic.
- **Food security (USDA ERS, from the Census Bureau's Current Population Survey Food Security Supplement).** Household prevalence rates for a calendar year, with the survey's own standard errors and definitions. "Food insecure" and "very low food security" are the source's categories; the Atlas does not re-derive them. National and (where published) state three-year averages are stored as distinct observations with their own periods.
- **Food expenditure (USDA ERS Food Expenditure Series) and SNAP participation (USDA FNS).** Nominal dollars and persons, from the published series. SNAP participation is a monthly or annual average as published; it is not a count of eligible people.
- **Production, trade and fertilizers (FAOSTAT).** Production is in tonnes under FAO item definitions (meat as bone-in carcass weight, eggs in shell); fertilizer is in tonnes of *nutrient* (N, P₂O₅, K₂O), not product tonnes; trade values are nominal US dollars. Many values carry FAO flags (official, estimated, imputed), which are shown. FAO harmonises national data into international definitions, so figures differ from USDA NASS; for official U.S. series use NASS.
- **Establishments, employment, payroll (Census County Business Patterns).** Establishments with paid employees; employment in the pay period including 12 March; annual payroll. Reference years 2017, 2022 and 2023. CBP **excludes crop and animal production (NAICS 111–112)**, self-employed farm operators and most government employment, so it is a measure of food manufacturing, wholesale, retail and service employers, not of farming. Noise infusion applies and some cells are withheld; source flags are preserved. 2017 and 2022 use NAICS 2017, 2023 uses NAICS 2022, so some detailed codes are not comparable across years.
- **Prices and monthly employment (BLS).** Consumer and producer price indexes are relative to each series' base period and are not comparable across series. CES employment is a monthly sample estimate in thousands, converted to persons. CES and CBP are different programs and are never merged into one series; where both are shown they are labelled and charted separately.
- **Multi-year figures** (three-year food-security averages, and any change between two years) are stored with a `multi_year` period that names the interval, and are only ever computed from two observations of the same metric in the same program.

## Disclosure control

State is the finest geography. Platform-computed cells built from fewer than three reporting units are suppressed; cells withheld by the source stay withheld. Sources that publish below the state level (the NASS county tables) are aggregated to state and national totals in memory during ingestion and the finer rows are discarded before anything is written. No complementary-suppression analysis is performed beyond the minimum-cell rule, which is a known limitation recorded in the plan.

## Content

Explanatory content (commodities, journeys, inputs, technologies, controls, regulations, incidents, courses) is original summary text written for the Atlas, each record citing registry sources. Farm-to-table journeys are **generic paths for learning**: they describe no real company, farm, plant or route, and each figure in a stage is a national observation resolved live from the fact table, so years differ between stages and are labelled. Incident case studies report findings from official investigations and separate documented facts from unknowns. Regulatory entries record a legal status and the date it was last verified; the Food Safety Modernization Act traceability rule compliance date, CIRCIA rulemaking and Farm Bill authorisations are tracked as status changes to watch rather than asserted as settled law.

## Knowledge graph

Nodes are published records and categories; edges are derived from the cross-references in the seed content. Each edge stores its source, an evidence statement, a confidence level, a verification status and a review date. Supply-chain and cross-sector edges link **categories of industry**, labelled *documented*, *widely accepted* or *illustrative*; widths in diagrams are uniform because no flow quantities are loaded.

## Simulations

All five models are synthetic teaching models on fictional systems with abstract units: supply interruption and recovery (Monte Carlo), inventory dynamics (system dynamics), network redundancy, order-backlog recovery (discrete-event), and an animal-disease outbreak on a fictional set of farms (stochastic SIR). Results depend on the stated assumptions, are reproducible from the seed, and are labelled synthetic in the UI and in exports. Monte Carlo outputs show the median with a 5th–95th percentile band. Sensitivity analysis varies **defensive levers only** — biosecurity, detection time, movement control, vaccination, reserve inventory, supplier diversification, spare capacity, recovery planning. The models do not search for damaging scenarios, do not take a real location, and cannot be pointed at real farms or plants.

## Maturity self-assessment

Fourteen domains, four practices each, rated 0–5 (0 = not assessed). A domain score is the mean of its **rated** practices; unrated practices are excluded rather than counted as zero. The overall score is the mean of rated domains. The roadmap lists practices at level 1 ("Now"), level 2 ("Next") and level 3 without confirmed evidence ("Later"). The baseline shown on the radar chart (level 3) is illustrative. This is an educational instrument designed for this platform; it is not a NIST assessment, a certification, or evidence of regulatory compliance.

## Assistant

Requests are screened for unsafe or out-of-scope intent — including intent to contaminate food or to spread animal or plant disease — then answered from the top-ranked passages of published Atlas content. Defensive questions on the same subjects ("how do farms stop disease spreading between barns?") are answered. Without an API key the answer is the passages themselves; with one, a model writes a short answer restricted to those passages and must cite them. Citations are registry sources attached to the retrieved records, so they cannot be invented. Retrieved text is treated as data, not instructions.

## Research index

Publications are retrieved from OpenAlex by fixed topic queries and ranked by citation count. This is a bibliographic convenience, not a systematic review: some highly cited results are only loosely related to the food and agriculture sector, and inclusion is not endorsement.
