# Changelog

## 0.2.0 — 2026-12-20 (unreleased)

Food and Agriculture (critical infrastructure sector 10) implemented on the Chemical Atlas architecture, and the platform prepared for a unified 16-sector deployment.

### Added
- `SectorConfig` for Food and Agriculture (NAICS roots 111, 112, 115, 311, 312) and `data/seeds/sector.yaml`, which carries the KPI list, coverage tiles, taxonomy configuration, atlas defaults, guided graph paths and assistant examples as data rather than code.
- New tables `commodities` and `food_journeys`, a `food_security_statistics` view, an `allows_negative` flag on metrics (net farm income and food-dollar taxes can legitimately be negative), and migration `0002_food_agriculture`.
- Ingestion adapters for USDA ERS (farm income, food dollar, food security, food expenditure), USDA FNS (SNAP), FAOSTAT (production, trade, fertilizers), Census County Business Patterns for food industries, BLS food price and employment series, OpenAlex, and USDA NASS Quick Stats (written and unit-tested; not run, because it needs a free API key).
- 97,600 observations across 11 loaded datasets of 12 registered, 39 metrics and 158 registry sources.
- Seed content: 32 agricultural commodities, 8 farm-to-table journeys, 18 agricultural inputs, 28 industries, 12 segments, 13 ecosystem categories, 34 technologies, 14 threat categories, 49 security controls, 19 food-safety topics, 31 guidance topics, 33 regulatory documents, 14 incident case studies, 37 organisations, 18 facility types, 24 courses with 120 quiz questions; knowledge graph of 563 nodes and 3,401 edges with zero dangling references.
- New modules: crops, livestock, agricultural inputs, farm-to-table journeys (stage timeline with live observations), the Food Dollar Explorer, food security, food safety, food wholesale and distribution, grocery retail — 37 modules in total.
- A fifth simulation: a stochastic animal-disease outbreak on fictional farms, with defensive levers only (biosecurity, detection time, movement control, vaccination).
- Integration contracts for the unified platform: `/api/v1/sector/manifest` and `/api/v1/integrations/{network-dynamics,market-analytics,regulatory,cyber-defense}`, with namespaced graph keys and shared `sector:`/`source:`/`dataset:` keys left un-namespaced on purpose.

### Changed
- The disclosure deny-list now also strips `operator_name`, `herd_size`, `flock_size`, `field_boundaries`, `field_id`, `parcel_id` and `registration_number`.
- The assistant declines intent to contaminate food or to spread animal or plant disease, while still answering the defensive form of the same question.
- The knowledge-graph legend groups agricultural commodities and inputs together and places journeys with learning content.
- The CISA sector description is quoted from the live page and carries its verification date (1.9 million farms, over 700,000 restaurants, more than 220,000 registered facilities, 5.6 % of GDP, 10.4 % of employment; verified 20 December 2026).
- The regulatory module's status callout covers the FSMA traceability compliance date, CIRCIA rulemaking and Farm Bill authorisations instead of the chemical sector's CFATS lapse.

### Fixed
- Integration and manifest contract URLs pointed at `/api/...` instead of the mounted `/api/v1/...`.
- The geographic atlas could place values from different years side by side in one composition; it now shows a single year and marks the rest as unavailable.
- Unpublishing a record did not remove it from the search index until an audit event occurred; the index cache stamp now includes published counts per content type, so it leaves search immediately.
- A journey stage's definition panel sat directly inside a `<dl>`, which failed the axe `definition-list` rule.

### Not done
Listed in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). The largest gap is the USDA NASS Census of Agriculture, which needs a free API key; its indicators are shown as *not available* rather than estimated.

## 0.1.0 — 2026-12-15 (unreleased)

First working version (Chemical sector).

### Added
- FastAPI backend with a 49-table schema, Alembic migration, SQLite and PostgreSQL support, and the `atlas` CLI (migrate, seed, ingest, review, set-role, serve).
- Publication workflow, data classifications, role-based access and a server-side disclosure layer.
- Ingestion adapters for Census County Business Patterns, BLS, FAOSTAT, EPA TRI, PubChem, OpenAlex and Census international trade (the last not yet run), with validation, versioned snapshots and a review queue.
- Seed content: 55 industries, 54 chemicals, 49 security controls, 29 technologies, 13 threat categories, 15 process-safety topics, 38 guidance topics, 12 incident case studies, 20 regulatory documents, 69 organisations, 24 courses; knowledge graph of 546 nodes and 2,625 edges.
- Next.js application with 36 modules: dashboard, taxonomy, encyclopedia with 3D structures, state atlas, knowledge graph, supply chain, cross-sector explorer, statistics explorers, security and safety libraries, simulation laboratory, research index, academy, reports and sharing, assistant, private self-assessment, data registry, administration.
- Accounts with sessions, CSRF protection, rate limiting, audit log and account deletion.
- Test suites: 68 API tests, 12 unit tests, 84 end-to-end, accessibility and mobile tests.
- Documentation set, CI workflow (passing on GitHub Actions) and a Docker Compose stack (not yet run).
- README screenshots (`scripts/capture-screenshots.mjs`) and a static project page for GitHub Pages (`docs/index.html`).

### Fixed during verification
- Region code columns were too narrow for census-region codes on PostgreSQL.
- Charts could take their first paint with light-theme colours in dark mode.
- The assistant's request screen missed some instruction-override phrasings.
- Small touch targets in related-link lists; horizontal overflow on the overview page at phone width.
- Uvicorn's access log recorded query strings; it is now disabled in favour of the path-only structured log.
- Deleting an account now also deletes that user's published collections.
- A fresh clone could not build the web app because `apps/web/public/` did not exist (found by the first CI run).
- Radar chart axis labels were clipped in narrow cards; long names now wrap.
