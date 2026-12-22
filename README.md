# Food and Agriculture Intelligence Atlas

**Understanding, Visualizing and Protecting America's Food and Agriculture Critical Infrastructure** · Applied Insight · Sector 10 of the 16 U.S. critical infrastructure sectors

A working web application for learning about the U.S. Food and Agriculture Sector: what it grows, raises, processes and sells, where production and processing are concentrated (at state level), how a commodity travels from farm to table, where each dollar spent on food actually goes, how the sector connects to the other fifteen, and how organisations keep it safe, secure and resilient. It is built for students, farmers and agronomists, food-industry staff, defenders, researchers and policymakers.

It is deliberately **not** a farm or facility directory and not a reconnaissance tool: there are no farm or plant locations, field boundaries, herd or flock sizes, inventories, network details or security assessments of real organisations anywhere in it. See [DISCLOSURE_POLICY.md](DISCLOSURE_POLICY.md).

![National overview: KPI cards with period, scope, source and verification date](docs/screenshots/overview.png)

## Screenshots

All screenshots are of the running application with the data committed in this repository. Regenerate them with `node scripts/capture-screenshots.mjs` while the app is running.

| | |
|---|---|
| **Farm-to-table journey** — every stage from seed to table, each figure a dated observation from a named source.<br>![Bread: from wheat field to loaf](docs/screenshots/journey.png) | **Food Dollar Explorer** — where each dollar of food spending goes, by industry group and primary factor.<br>![Food dollar explorer](docs/screenshots/food-dollar.png) |
| **Geographic atlas** — state-level choropleth, ranking and accessible table. No farm or facility locations.<br>![Geographic atlas](docs/screenshots/atlas.png) | **Commodity profile** — production, receipts, trade and state concentration for one crop or animal product.<br>![Commodity profile for corn](docs/screenshots/commodity.png) |
| **Knowledge graph** — guided paths through categories; every relationship carries its source.<br>![Knowledge graph](docs/screenshots/graph.png) | **Supply chain** — industry categories only, each link labelled with its evidence status.<br>![Supply chain Sankey diagram](docs/screenshots/supply-chain.png) |
| **Cyber defense library** — 49 defensive controls organised by NIST CSF 2.0 function.<br>![Cyber defense control library](docs/screenshots/cyber-defense.png) | **Food safety** — HACCP, preventive controls and barrier thinking, explained visually.<br>![Food safety](docs/screenshots/food-safety.png) |
| **Simulation laboratory** — seeded synthetic models with uncertainty bands and sensitivity analysis.<br>![Simulation laboratory](docs/screenshots/simulation.png) | **Maturity self-assessment** — private, 14 domains, radar profile and improvement roadmap.<br>![Security maturity self-assessment](docs/screenshots/assessment.png) |
| **Regulatory library** — each entry carries a legal status and the date it was verified.<br>![Regulatory library](docs/screenshots/regulations.png) | **Learning academy** — 24 courses with quizzes and progress tracking.<br>![Learning academy](docs/screenshots/academy.png) |

Light and dark themes are both supported ([overview in the light theme](docs/screenshots/overview-light.png)).

## What is in it

37 modules in seven groups:

| Area | Modules |
|---|---|
| Explore | National overview (KPIs with full provenance), food system ecosystem, farm-to-table journeys, state-level geographic atlas, knowledge graph, cross-sector dependencies |
| Farms and industry | Crops and livestock (32 commodity profiles), agricultural inputs, NAICS 111/112/115/311/312 taxonomy, food wholesale and distribution, grocery retail, further segments, generic facility types, organisations |
| Intelligence | Supply chain (category level), Food Dollar Explorer, agricultural economics, production statistics, trade, food security and nutrition assistance, environment and resource use |
| Security and safety | Agricultural and food technology (IT/OT), cyber threat categories, 49 defensive controls by NIST CSF 2.0 function, physical security and food defense, food safety, incident case studies, regulations (with current legal status), emergency preparedness, resilience |
| Research and simulation | Five synthetic simulation models with sensitivity analysis, research index (OpenAlex), emerging technologies |
| Learn | 24 courses with quizzes and progress tracking, reports and shareable collections, a cited assistant |
| Data and administration | Source registry, datasets, pipeline, review queue, roles, audit log |

Content seeded today: 32 agricultural commodities, 8 farm-to-table journeys, 18 agricultural inputs, 28 industries, 12 segments, 13 ecosystem categories, 34 technologies, 14 threat categories, 49 security controls, 19 food-safety topics, 31 guidance topics, 33 regulatory documents, 14 incident case studies, 37 organisations, 18 facility types, 24 courses with 120 quiz questions, 121 research publications — a knowledge graph of 563 nodes and 3,401 edges, and 97,600 statistical observations across 11 loaded datasets.

Real data loaded today: USDA ERS Farm Income and Wealth Statistics, ERS Food Dollar Series, ERS Food Security (with USDA/Census CPS), ERS Food Expenditure Series, USDA FNS SNAP participation, FAOSTAT production, trade and fertilizers, Census County Business Patterns (food industries), BLS price and employment series, and OpenAlex publications. What is **not** loaded — above all the USDA NASS Census of Agriculture, which needs a free API key — is listed honestly in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and shown in the app as "not available" rather than estimated.

## Quick start

Requirements: [uv](https://docs.astral.sh/uv/) (it installs Python 3.11 for you), Node 22 and pnpm.

```bash
pnpm setup        # uv sync, pnpm install, create the database, load seeds and data snapshots
pnpm dev:api      # terminal 1 - API on http://127.0.0.1:8000  (docs at /api/docs)
pnpm dev:web      # terminal 2 - web app on http://localhost:3000
```

No configuration is needed: the default database is a SQLite file at `data/atlas.db` and all data comes from snapshots committed under `data/seeds/`. To use PostgreSQL, an AI model for the assistant, or a USDA NASS key, copy `.env.example` to `.env`.

```bash
ATLAS_DATABASE_URL=postgresql://localhost/atlas uv run atlas migrate && uv run atlas seed
docker compose up --build      # PostgreSQL + API + web (see infrastructure/README.md for its status)
```

To get an administrator account, set `ATLAS_BOOTSTRAP_ADMIN_EMAIL` before registering with that address, or run `uv run atlas set-role <email> administrator`.

## Tests

```bash
pnpm test:api     # 98 pytest tests: rules, parsers, API, auth, privacy isolation (SQLite; set ATLAS_TEST_DATABASE_URL for PostgreSQL)
pnpm test:web     # 12 Vitest unit tests
pnpm test:e2e     # 92 Playwright tests: every route, key flows, axe accessibility (light and dark), mobile
pnpm typecheck && uv run ruff check .
```

## Unified-platform compatibility

The Atlas is built as sector 10 of a future 16-sector Critical Infrastructure Intelligence platform. Four contracts keep it ready for that:

- `GET /api/v1/sector/manifest` — sector number, slug, classification roots, module list, dataset and metric registry, and the URL of each integration contract below.
- `GET /api/v1/integrations/network-dynamics` — nodes and edges of the supply-chain and cross-sector graph with namespaced keys (`food-and-agriculture/commodity:corn`), evidence status and sources, for the Network Dynamics Engine.
- `GET /api/v1/integrations/market-analytics` — metric, entity, region, period, value and provenance for every published observation, plus CSV links, for MarketAnalytics360.
- `GET /api/v1/integrations/regulatory` — regulatory documents with status, verification date, authority and relationships, for the Regulatory Intelligence Knowledge Graph.
- `GET /api/v1/integrations/cyber-defense` — threat categories, controls mapped to NIST CSF 2.0, and incident lessons, for the Autonomous Cyber Defense platform.

Sector-shared node keys (`sector:`, `source:`, `dataset:`) are deliberately left un-namespaced so that two sectors joining the same platform resolve to the same node. `tests/api/test_public_api.py` enforces this.

## Repository layout

```
apps/api            FastAPI application, CLI (`atlas`), seed loader
apps/web            Next.js application (App Router)
packages/sector-core   settings, database models, publication workflow, disclosure rules, sector registry
packages/ui, types, visualizations   shared React primitives, TypeScript contracts, chart/map/graph components
services/ingestion  source adapters and validation      services/analytics   observation queries, assessment scoring
services/knowledge-graph  graph builder                 services/simulation  simulation models
services/research   search index and assistant
data/seeds          registry, content (YAML) and dated data snapshots      data/synthetic  fictional examples
database/migrations Alembic migrations                   database/schemas    exported PostgreSQL schema
tests/api, tests/e2e    automated tests                  infrastructure      Dockerfiles
docs                design system, screenshots and the GitHub Pages project page (docs/index.html)
```

## Documentation

[ARCHITECTURE.md](ARCHITECTURE.md) · [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) (status of everything, including what is unfinished) · [METHODOLOGY.md](METHODOLOGY.md) · [DATA_SOURCES.md](DATA_SOURCES.md) · [DATA_DICTIONARY.md](DATA_DICTIONARY.md) · [DISCLOSURE_POLICY.md](DISCLOSURE_POLICY.md) · [SECURITY.md](SECURITY.md) · [PRIVACY.md](PRIVACY.md) · [CONTRIBUTING.md](CONTRIBUTING.md) · [CHANGELOG.md](CHANGELOG.md) · [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md)

## Important notices

Educational and research use. Not legal, safety, security, food-safety or compliance advice. Statistics are dated observations from the cited sources with the limitations stated beside them; verify against the source before relying on a figure. The maturity self-assessment is a platform-specific educational tool, not a NIST certification or a regulatory determination.
