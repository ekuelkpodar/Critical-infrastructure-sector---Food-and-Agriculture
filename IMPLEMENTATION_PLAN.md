# Implementation plan and status

Source of truth for what is **done and tested**, **done but not fully tested**, **pending** and **blocked**. Last updated 2026-12-15.

Legend: ✅ implemented and covered by automated tests · 🟡 implemented, checked by hand or only partly tested · ⬜ not implemented · ⛔ blocked on something external.

## Verification performed (2026-12-15)

| Check | Result |
|---|---|
| `uv run pytest tests/api` on SQLite | 68 passed |
| Same suite on PostgreSQL 14 (`ATLAS_TEST_DATABASE_URL`) | 68 passed. This run found and fixed a column-width bug that SQLite does not enforce |
| `pnpm test:web` (Vitest) | 12 passed |
| `pnpm test:e2e` (Playwright, system Chrome) | 84 passed: 50 routes render without errors; 9 user flows; axe WCAG 2.2 AA scan of 8 pages in light and dark themes with no serious or critical violations; 8 mobile-viewport layout checks and the mobile navigation drawer |
| `pnpm typecheck`, `uv run ruff check .` | clean |
| `next build` with the API unreachable | succeeds |
| `atlas seed` | 0 warnings (no dangling references) |
| GitHub Actions CI on a clean Ubuntu runner | All jobs pass (API on SQLite and PostgreSQL 17, web, end-to-end with Chromium). The first run exposed a fresh-clone build failure, since fixed |
| Manual browser review | Desktop, light and dark themes, most modules |
| Chart palette validator (dataviz) | Passes for both themes; light theme has a contrast warning for four hues, mitigated by labels and a table view on every chart |

Not verified: Docker images and `docker compose up` (no Docker daemon in the authoring environment); Firefox and Safari; screen-reader testing with real assistive technology; the generative assistant path (no API key was configured — only the retrieval path is tested); load or performance testing.

## Phase 1 — Foundation

| Item | Status |
|---|---|
| Monorepo (uv + pnpm workspaces), settings, CLI | ✅ |
| Schema: 49 tables + 4 views, Alembic migration, SQLite and PostgreSQL | ✅ |
| Publication workflow, classifications, roles | ✅ |
| Disclosure layer (geography limit, entity allow-list, minimum cell size, field deny-list) | ✅ |
| Source registry (76 sources, 10 datasets) and seed loader | ✅ |
| Design system, app shell, 7 groups / 36 modules, breadcrumbs, command palette, light/dark, guided tour | ✅ (tour: 🟡 manual only) |
| CI workflow (GitHub Actions: lint, API tests on SQLite and PostgreSQL 17, typecheck, unit tests, build, end-to-end) | ✅ passing on pull request #1 |
| Docker Compose, Dockerfiles | 🟡 written, **not run** |

## Phase 2 — Core intelligence

| Item | Status |
|---|---|
| National overview: 18 KPIs with definition, value, unit, period, scope, source, verification date, methodology, limitations; 5 indicators shown as unavailable | ✅ |
| Industry taxonomy (55 NAICS categories) with statistics and state data; 11 ecosystem categories with NAICS crosswalk | ✅ |
| Chemical encyclopedia: 54 chemicals, 21 families, identifiers; PubChem properties and 3D/2D structures for 49 | ✅ (3D viewer 🟡 manual) |
| Fertilizer module (FAOSTAT 1961–2024 by nutrient) and five other segment pages | ✅ |
| Facility types (14, generic), organisations (69), raw materials (16) | ✅ |
| Statistics / trade / economy explorers, CSV export with provenance | ✅ |
| Environmental intelligence (EPA TRI state and national aggregates, 2019–2023) | ✅ |
| Geographic atlas: state choropleth, change layer, ranking, region panel, accessible table | ✅ |
| **Trade values (Census international trade)** | ⛔ adapter written and unit-parsed, **not run**: needs `ATLAS_CENSUS_API_KEY`. Trade page currently shows FAOSTAT fertilizer trade only and says so |
| Firms, value added, capital expenditure (Economic Census / ASM tables) | ⬜ shown as "not available" |
| CDR production volumes | ⬜ only cycle-level counts of chemicals reported are loaded |
| BEA input-output tables, USGS minerals, USDA, EIA, SEC, UN Comtrade, OECD | ⬜ registered as sources where cited in content; no ingestion |
| Atlas layers: research ecosystems, transport and trade, agricultural demand, sustainability | ⬜ listed in the UI as planned |

## Phase 3 — Relationships

| Item | Status |
|---|---|
| Knowledge graph (546 nodes, 2,625 edges) with per-edge source, evidence, confidence, review date; filters, search, neighbourhoods, guided paths, list view, JSON export | ✅ |
| Supply chain: 32 categories, 63 links with evidence status, 8 resilience strategies, Sankey | ✅ |
| Cross-sector explorer for all 16 sectors | ✅ |
| Quantified flows (link widths from input-output data) | ⬜ widths are uniform and labelled as such |

## Phase 4 — Security, safety and resilience

| Item | Status |
|---|---|
| Industrial technology (29 technologies, IT/OT/safety layers), cyber threat categories (13), control library (49 controls across the six CSF 2.0 functions) | ✅ |
| Physical security, emergency preparedness, resilience guidance (38 topics) | ✅ |
| Process safety (15 topics; Swiss-cheese, bow-tie, protection-layer and hierarchy-of-controls diagrams) | ✅ |
| Incident library (12 case studies, 36 lessons with evidence status) | ✅ |
| Regulatory library (20 documents, 52 version entries, legal status + verification date; CFATS recorded as lapsed) | ✅ |
| Private maturity self-assessment (13 domains, 52 practices, radar, roadmap, print, guest and saved modes) | ✅ |
| PDF generation on the server | ⬜ reports use the browser's print-to-PDF with a print stylesheet |

Content in this phase is original educational summary text citing public sources. It has **not** been reviewed by subject-matter experts or counsel; that review is a prerequisite for relying on it.

## Phase 5 — Research, simulation and learning

| Item | Status |
|---|---|
| Simulation lab: Monte Carlo supply interruption, system-dynamics inventory, network redundancy, discrete-event recovery; seeds, uncertainty bands, playback, scenario comparison, sensitivity, CSV/JSON export | ✅ |
| Agent-based modelling, forecasting, optimisation | ⬜ listed as planned in the UI |
| Research index (106 OpenAlex records in 8 themes) | ✅; 🟡 relevance — queries are topical and citation-ranked, so some results are only loosely related |
| Learning academy: 24 courses, 57 lessons, 116 quiz questions, server-checked quizzes, browser-stored progress | ✅ |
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
| Project page on GitHub Pages (`docs/index.html`): static overview and screenshots | 🟡 static page only — the application itself needs the API and a database, so there is **no hosted live demo** |
| Open Graph metadata | 🟡 title and description only; no generated preview images |
| Password reset, e-mail verification, MFA | ⬜ |
| Shared rate-limit store, background job runner | ⬜ |
| OpenAPI → TypeScript generation | ⛔ `openapi.json` is exported, but `openapi-typescript` does not run under TypeScript 7; hand-written types in `packages/types` are used |

## Acceptance criteria

Grouped and paraphrased from the 22 criteria in the project brief; check the brief for exact wording.

| # | Criterion | Status |
|---|---|---|
| 1 | Runs locally from documented commands | ✅ |
| 2 | Real frontend connected to a real API and database | ✅ |
| 3 | Navigation covers all modules; no dead links or buttons | ✅ (unit test checks every nav entry has a route; e2e renders each) |
| 4 | KPIs show source, period and limitations | ✅ |
| 5 | No fabricated statistics; missing data shown as missing | ✅ |
| 6 | Taxonomy, encyclopedia, atlas, graph, supply chain work on real or clearly synthetic data | ✅ |
| 7 | Security and safety content is defensive and educational | ✅ by design and screening tests; expert review pending |
| 8 | Private assessment is private | ✅ (isolation test across users, search, graph, exports, assistant, audit log) |
| 9 | Simulations are synthetic, seeded and labelled | ✅ |
| 10 | Assistant optional, cited, guarded | ✅ retrieval path; 🟡 generative path |
| 11 | Disclosure controls enforced on the server | ✅ |
| 12 | Publication workflow enforced | ✅ |
| 13 | Accessibility (WCAG 2.2 AA) | 🟡 automated axe scan clean on 8 representative pages in both themes, keyboard-operable controls, table alternatives for charts and map; no manual assistive-technology audit |
| 14 | Responsive | 🟡 no horizontal overflow on 8 pages at phone width and the drawer works (automated); not reviewed visually on devices |
| 15 | Tests exist and pass | ✅ 164 automated tests |
| 16 | Documentation set present | ✅ |
| 17 | Docker / CI | ✅ CI passing; 🟡 Docker written, not run |
| 18 | Extensible to other sectors | 🟡 architecture supports it; only the chemical sector exists |

## Known limitations

- Statistical coverage is narrow: eight datasets. Shipments exist only for 2017 and 2022 from a published article; there is no annual production series.
- CBP state data covers 2017, 2022 and 2023 only; other years were not ingested.
- TRI aggregation uses each facility's primary NAICS code and a single small-cell rule; no complementary suppression.
- Unused schema tables: `hazard_categories`, `organization_categories`, `products`, `reports`, `bookmarks`.
- The search index is rebuilt in memory at start-up and after a review decision in that process only.
- The data snapshots are dated 2026-12-14; nothing refreshes them automatically.
- Regulatory statuses were verified on 2026-12-14 and will go stale; each page shows its verification date.

## Next steps, in priority order

1. Run `docker compose up --build` on a machine with Docker; fix whatever it reveals.
2. Obtain a Census API key, run `atlas ingest trade`, review and publish; then ingest Economic Census / ASM tables for value added, capital expenditure and firms.
3. Subject-matter and legal review of safety, security and regulatory content.
4. Exercise and evaluate the generative assistant path with an API key, including adversarial prompts.
5. Manual accessibility audit (screen reader, zoom, high contrast) and device testing.
6. BEA input-output data to quantify supply-chain links; additional atlas layers.
7. Password reset and e-mail verification; shared rate-limit store; nonce-based CSP.
