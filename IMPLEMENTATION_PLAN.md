# Implementation plan and status

Source of truth for what is **done and tested**, **done but not fully tested**, **pending** and **blocked**. Last updated 2026-12-20.

Legend: ✅ implemented and covered by automated tests · 🟡 implemented, checked by hand or only partly tested · ⬜ not implemented · ⛔ blocked on something external.

> **On the brief.** This build was asked to follow a specification file named `Food-and-Agriculture-Atlas-Claude-Code.md`. That file is not in this repository and was not found anywhere the authoring environment could reach (repository history, the accessible GitHub code search, Notion, Google Drive). The scope below is therefore taken from the request itself and from the Chemical Intelligence Atlas, which the request named as the architectural, visual and functional blueprint. If the specification turns up, the acceptance-criteria table should be re-checked against its exact wording.

## Verification performed (2026-12-20)

| Check | Result |
|---|---|
| `uv run pytest tests/api` on SQLite | 98 passed |
| `pnpm test:web` (Vitest) | 12 passed |
| `pnpm test:e2e` (Playwright, Chromium) | 92 passed: every route renders without a console error; 10 user flows (overview provenance, global search, farm-to-table journey, Food Dollar Explorer, atlas URL state, simulation reproducibility, academy quiz, guest self-assessment, assistant refusal and citation, account lifecycle); axe WCAG 2.2 AA scan of representative pages in light and dark themes with no serious or critical violations; mobile-viewport layout checks and the navigation drawer |
| `pnpm typecheck`, `uv run ruff check .` | clean |
| `next build` with the API unreachable | succeeds; every new route is listed |
| `atlas seed` | 0 warnings, 0 dangling references; 563 graph nodes, 3,401 edges |
| API smoke test of all public, interactive and integration endpoints | 200 for each |
| Assistant refusal set | declines contamination and disease-spreading intent, still answers the defensive form of the same question |
| CISA sector figures | re-read from the live CISA sector page on 2026-12-20 and corrected (the previous text used the superseded 2.1 million / 935,000 / 200,000 figures) |
| FBI PIN source URLs | both `ic3.gov` advisories resolve (HTTP 200, PDF) |

Not verified: the same suite on PostgreSQL (no server in the authoring environment this session — the schema change in `0002_food_agriculture` is therefore 🟡 on PostgreSQL); Docker images and `docker compose up`; Firefox and Safari; screen-reader testing with real assistive technology; the generative assistant path (no API key configured — only the retrieval path is exercised); load or performance testing.

## Phase 1 — Foundation

| Item | Status |
|---|---|
| Monorepo (uv + pnpm workspaces), settings, CLI | ✅ |
| Schema: 51 tables + 5 views, migrations `0001` and `0002_food_agriculture`, SQLite | ✅ (PostgreSQL 🟡 not run this session) |
| `commodities` and `food_journeys` tables; `allows_negative` on metrics; `food_security_statistics` view | ✅ |
| Sector configuration as data (`sector_core/sectors.py` + `data/seeds/sector.yaml`) | ✅ |
| Publication workflow, classifications, roles | ✅ |
| Disclosure layer (geography limit, entity allow-list, minimum cell size, field deny-list incl. farm-specific fields) | ✅ |
| Source registry (158 sources, 12 datasets, 39 metrics) and seed loader | ✅ |
| Design system, app shell, 7 groups / 37 modules, breadcrumbs, command palette, light/dark, guided tour | ✅ (tour: 🟡 manual only) |
| CI workflow (GitHub Actions) | 🟡 unchanged from the previous sector; not re-run for this branch |
| Docker Compose, Dockerfiles | 🟡 written, **not run** |

## Phase 2 — Core intelligence

| Item | Status |
|---|---|
| National overview: 22 KPIs in six groups with definition, value, unit, period, scope, source, verification date, methodology and limitations; 5 indicators listed as unavailable | ✅ |
| Crops and livestock: 32 commodity profiles with production, receipts, trade and state concentration | ✅ |
| Agricultural inputs (18) with farm expense series | ✅ |
| Farm-to-table journeys (8) — stage timeline, live observations per stage, generic-path notice | ✅ |
| Food Dollar Explorer — account and year selectors, industry groups, primary factors with negative taxes preserved, history, data table | ✅ |
| Industry taxonomy (28 NAICS categories across 111/112/115/311/312) with statistics and state data; 13 ecosystem categories with NAICS crosswalk | ✅ |
| Food security and nutrition assistance (ERS food security, food expenditure, FNS SNAP) | ✅ |
| Facility types (18, generic), organisations (37), segments (12) | ✅ |
| Statistics / trade / economy explorers, CSV export with provenance | ✅ |
| Environment and resource use (FAOSTAT fertilizer by nutrient, area harvested, input spending) | ✅ |
| Geographic atlas: state choropleth, change layer, ranking, region panel, accessible table | ✅ |
| **USDA NASS Census of Agriculture** (farms, land in farms, market value of products sold, by state) | ⛔ adapter written and unit-tested, **not run**: needs a free `ATLAS_NASS_API_KEY`. The dataset is registered and the indicators show as *not available* |
| Farm-level or county-level statistics | ⬜ **deliberately out of scope** — state is the finest geography (see DISCLOSURE_POLICY.md) |
| ERS food price forecasts; detailed trade by HS code and partner; foodborne-illness and recall counts | ⬜ listed in the UI as not available |
| BEA input-output tables, USDA AMS, EIA, USGS, SEC, UN Comtrade, OECD | ⬜ registered as sources where cited in content; no ingestion |

## Phase 3 — Relationships

| Item | Status |
|---|---|
| Knowledge graph (563 nodes, 3,401 edges) with per-edge source, evidence, confidence, review date; filters, search, neighbourhoods, four guided paths, list view, JSON export | ✅ |
| Supply chain: 22 categories, 37 links with evidence status, 7 resilience strategies, Sankey | ✅ |
| Cross-sector explorer for all 16 sectors, both directions | ✅ |
| Integration contracts (`/sector/manifest`, network-dynamics, market-analytics, regulatory, cyber-defense) with namespaced keys | ✅ |
| Quantified flows (link widths from input-output data) | ⬜ widths are uniform and labelled as such |

## Phase 4 — Security, safety and resilience

| Item | Status |
|---|---|
| Agricultural and food technology (34 technologies, IT/OT/safety layers), cyber threat categories (14), control library (49 controls across the six CSF 2.0 functions) | ✅ |
| Physical security and food defense, emergency preparedness, resilience guidance (31 topics) | ✅ |
| Food safety (19 topics; Swiss-cheese, bow-tie, layers-of-food-protection and hierarchy-of-controls diagrams) | ✅ |
| Incident library (14 case studies, 43 lessons with evidence status) | ✅ |
| Regulatory library (33 documents, 81 version entries, legal status + verification date; FSMA traceability, CIRCIA and Farm Bill tracked as status changes to watch) | ✅ |
| Private maturity self-assessment (14 domains, 56 practices, radar, roadmap, print, guest and saved modes) | ✅ |
| PDF generation on the server | ⬜ reports use the browser's print-to-PDF with a print stylesheet |

Content in this phase is original educational summary text citing public sources. It has **not** been reviewed by subject-matter experts or counsel; that review is a prerequisite for relying on it.

## Phase 5 — Research, simulation and learning

| Item | Status |
|---|---|
| Simulation lab: Monte Carlo supply interruption, system-dynamics inventory, network redundancy, discrete-event recovery, stochastic animal-disease outbreak on fictional farms; seeds, uncertainty bands, playback, scenario comparison, sensitivity over defensive levers only, CSV/JSON export | ✅ |
| Agent-based modelling, forecasting, optimisation | ⬜ listed as planned in the UI |
| Research index (121 OpenAlex records) | ✅; 🟡 relevance — queries are topical and citation-ranked, so some results are only loosely related. Narrowing them to `title_and_abstract.search` and re-ingesting is a pending improvement |
| Learning academy: 24 courses, 71 lessons, 120 quiz questions, server-checked quizzes, browser-stored progress | ✅ |
| Server-side sync of bookmarks and progress for signed-in users | ⬜ (tables exist, unused) |
| Assistant: retrieval mode with citations and request screening | ✅ |
| Assistant: generated answers via the Anthropic API | 🟡 implemented, **never exercised** (no key) |
| Semantic (embedding) search | ⬜ TF-IDF only |

## Phase 6 — Sharing, administration and hardening

| Item | Status |
|---|---|
| Accounts, sessions, CSRF, roles, rate limiting, audit log, account deletion | ✅ |
| Review queue and publication (CLI and `/admin`), user role management | ✅ |
| Share links with URL state, citations, print briefs, chart SVG/PNG/CSV, public collections restricted to public routes | ✅ (chart image export 🟡 manual) |
| Project page on GitHub Pages (`docs/index.html`): static overview and screenshots | 🟡 static page only — the application needs the API and a database, so there is **no hosted live demo** |
| Open Graph metadata | 🟡 title and description only; no generated preview images |
| Password reset, e-mail verification, MFA | ⬜ |
| Shared rate-limit store, background job runner | ⬜ |
| OpenAPI → TypeScript generation | ⛔ `openapi.json` is exported, but `openapi-typescript` does not run under TypeScript 7; hand-written types in `packages/types` are used |

## Acceptance criteria

| # | Criterion | Status |
|---|---|---|
| 1 | Runs locally from documented commands | ✅ |
| 2 | Real frontend connected to a real API and database | ✅ |
| 3 | Navigation covers all 37 modules; no dead links or buttons | ✅ (unit test checks every nav entry has a route; e2e renders each) |
| 4 | KPIs show source, period and limitations | ✅ |
| 5 | No fabricated statistics; missing data shown as missing | ✅ |
| 6 | Crops, livestock, inputs, journeys, food dollar, atlas, graph and supply chain work on real or clearly synthetic data | ✅ |
| 7 | Security, food-safety and food-defense content is defensive and educational | ✅ by design and screening tests; expert review pending |
| 8 | Private assessment is private | ✅ (isolation test across users, search, graph, exports, assistant, audit log) |
| 9 | Simulations are synthetic, seeded and labelled | ✅ |
| 10 | Assistant optional, cited, guarded | ✅ retrieval path; 🟡 generative path |
| 11 | Disclosure controls enforced on the server | ✅ |
| 12 | Publication workflow enforced | ✅ |
| 13 | Accessibility (WCAG 2.2 AA) | 🟡 automated axe scan clean in both themes, keyboard-operable controls, table alternatives for charts and map; no manual assistive-technology audit |
| 14 | Responsive | 🟡 no horizontal overflow at phone width and the drawer works (automated); not reviewed visually on devices |
| 15 | Tests exist and pass | ✅ 202 automated tests |
| 16 | Documentation set present | ✅ |
| 17 | Docker / CI | 🟡 both written; Docker not run, CI not re-run on this branch |
| 18 | Compatible with the unified 16-sector platform and the four downstream products | ✅ manifest and four integration contracts, namespaced keys, tested; 🟡 no consuming system has been run against them |

## Known limitations

- Statistical coverage is eleven datasets. The Census of Agriculture — the sector's central statistical programme — is not loaded, so farm counts, land in farms and market value of products sold are unavailable.
- CBP excludes crop and animal production (NAICS 111–112) entirely, and covers 2017, 2022 and 2023 only. Employment on farms is therefore not measured anywhere in the loaded data.
- FAOSTAT is used for production and trade because it loads without a key; its item definitions differ from USDA's, which is stated on every affected page.
- Unused schema tables from the previous sector remain: `chemicals`, `chemical_families`, `chemical_identifiers`, `products`, `organization_categories`, `reports`, `bookmarks`. `/api/v1/chemicals/{slug}/structure` stays mounted for the chemical sector and returns 404 here.
- The search index is rebuilt in memory at start-up and whenever published counts or audit state change, in that process only.
- Data snapshots are dated 2026-12-20; nothing refreshes them automatically.
- Regulatory statuses were verified on 2026-12-20 and will go stale; each page shows its verification date.

## Next steps, in priority order

1. Obtain a free USDA NASS Quick Stats key, run `atlas ingest nass-census`, review and publish; the state-level Census of Agriculture indicators then stop being blank.
2. Run the API suite against PostgreSQL and `docker compose up --build` on a machine with Docker; fix whatever they reveal.
3. Subject-matter and legal review of food-safety, food-defense, security and regulatory content.
4. Exercise and evaluate the generative assistant path with an API key, including adversarial prompts about contamination and animal disease.
5. Narrow the OpenAlex queries to `title_and_abstract.search` and re-ingest the research index.
6. Manual accessibility audit (screen reader, zoom, high contrast) and device testing.
7. BEA input-output data to quantify supply-chain links; ERS food price forecasts; detailed trade by HS code.
8. Password reset and e-mail verification; shared rate-limit store; nonce-based CSP.
