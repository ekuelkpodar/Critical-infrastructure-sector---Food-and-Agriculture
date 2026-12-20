# Chemical Intelligence Atlas

**Understanding, Visualizing and Protecting America's Chemical Critical Infrastructure** · Applied Insight · Sector 01 of the 16 U.S. critical infrastructure sectors

A working web application for learning about the U.S. Chemical Sector: what it makes, where the industry is concentrated (at state level), how it connects to other sectors, and how organisations keep it safe, secure and resilient. It is built for students, engineers, defenders, researchers and policymakers.

It is deliberately **not** a facility directory or a reconnaissance tool: there are no facility locations, inventories, network details or security assessments of real organisations anywhere in it. See [DISCLOSURE_POLICY.md](DISCLOSURE_POLICY.md).

**[Project page with a full screenshot tour →](https://ekuelkpodar.github.io/Critical-infrastructure-sector---Chemical/)**

![National overview: KPI cards with period, scope, source and verification date](docs/screenshots/overview.png)

## Screenshots

All screenshots are of the running application with the data committed in this repository. Regenerate them with `node scripts/capture-screenshots.mjs` while the app is running.

| | |
|---|---|
| **Geographic atlas** — state-level choropleth, ranking and accessible table. No facility locations.<br>![Geographic atlas](docs/screenshots/atlas.png) | **Chemical encyclopedia** — identifiers, uses, general hazard communication and a 3D structure from PubChem.<br>![Chemical profile for ammonia](docs/screenshots/chemical.png) |
| **Knowledge graph** — guided paths through categories; every relationship carries its source.<br>![Knowledge graph](docs/screenshots/graph.png) | **Supply chain** — industry categories only, each link labelled with its evidence status.<br>![Supply chain Sankey diagram](docs/screenshots/supply-chain.png) |
| **Cyber defense library** — 49 defensive controls organised by NIST CSF 2.0 function.<br>![Cyber defense control library](docs/screenshots/cyber-defense.png) | **Process safety** — barrier thinking, bow-tie and layers of protection, explained visually.<br>![Process safety](docs/screenshots/process-safety.png) |
| **Simulation laboratory** — seeded synthetic models with uncertainty bands and sensitivity analysis.<br>![Simulation laboratory](docs/screenshots/simulation.png) | **Maturity self-assessment** — private, 13 domains, radar profile and improvement roadmap.<br>![Security maturity self-assessment](docs/screenshots/assessment.png) |
| **Regulatory library** — each entry carries a legal status and the date it was verified.<br>![Regulatory library](docs/screenshots/regulations.png) | **Learning academy** — 24 courses with quizzes and progress tracking.<br>![Learning academy](docs/screenshots/academy.png) |

Light and dark themes are both supported ([overview in the light theme](docs/screenshots/overview-light.png)).

## What is in it

| Area | Modules |
|---|---|
| Explore | National overview (KPIs with full provenance), industry ecosystem, state-level geographic atlas, knowledge graph, cross-sector dependencies |
| Industry | NAICS 325 taxonomy, chemical encyclopedia (54 chemicals, 3D structures), fertilizer, five further segments, generic facility types, organisations |
| Intelligence | Supply chain (category level), raw materials, production statistics, trade, economy, environment (EPA TRI aggregates) |
| Security and safety | Industrial technology (IT/OT), cyber threat categories, 49 defensive controls by NIST CSF 2.0 function, physical security, process safety, incident case studies, regulations (with current legal status), emergency preparedness, resilience, a private maturity self-assessment |
| Research and simulation | Four synthetic simulation models with sensitivity analysis, research index (OpenAlex), emerging technologies |
| Learn | 24 courses with quizzes and progress tracking, reports and shareable collections, a cited assistant |
| Data and administration | Source registry, datasets, pipeline, review queue, roles, audit log |

Real data loaded today: Census County Business Patterns, Economic Census highlights, BLS price and employment series, FAOSTAT fertilizers, EPA TRI (aggregated), EPA CDR cycle counts, PubChem properties and structures, OpenAlex publications. What is **not** loaded is listed honestly in [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) and shown in the app as "not available" rather than estimated.

## Quick start

Requirements: [uv](https://docs.astral.sh/uv/) (it installs Python 3.11 for you), Node 22 and pnpm.

```bash
pnpm setup        # uv sync, pnpm install, create the database, load seeds and data snapshots
pnpm dev:api      # terminal 1 - API on http://127.0.0.1:8000  (docs at /api/docs)
pnpm dev:web      # terminal 2 - web app on http://localhost:3000
```

No configuration is needed: the default database is a SQLite file at `data/atlas.db` and all data comes from snapshots committed under `data/seeds/`. To use PostgreSQL, an AI model for the assistant, or a Census API key, copy `.env.example` to `.env`.

```bash
ATLAS_DATABASE_URL=postgresql://localhost/atlas uv run atlas migrate && uv run atlas seed
docker compose up --build      # PostgreSQL + API + web (see infrastructure/README.md for its status)
```

To get an administrator account, set `ATLAS_BOOTSTRAP_ADMIN_EMAIL` before registering with that address, or run `uv run atlas set-role <email> administrator`.

## Tests

```bash
pnpm test:api     # 68 pytest tests: rules, parsers, API, auth, privacy isolation (SQLite; set ATLAS_TEST_DATABASE_URL for PostgreSQL)
pnpm test:web     # 12 Vitest unit tests
pnpm test:e2e     # 84 Playwright tests: every route, key flows, axe accessibility (light and dark), mobile
pnpm typecheck && uv run ruff check .
```

## Repository layout

```
apps/api            FastAPI application, CLI (`atlas`), seed loader
apps/web            Next.js application (App Router)
packages/sector-core   settings, database models, publication workflow, disclosure rules, sector registry
packages/ui, types, visualizations   shared React primitives, TypeScript contracts, chart/map/graph/molecule components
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

Educational and research use. Not legal, safety, security or compliance advice. Statistics are dated observations from the cited sources with the limitations stated beside them; verify against the source before relying on a figure. The maturity self-assessment is a platform-specific educational tool, not a NIST certification or a regulatory determination.
