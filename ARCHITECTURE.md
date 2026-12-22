# Architecture

## Shape of the system

```
Browser ──► Next.js (apps/web, port 3000) ──/api/* rewrite──► FastAPI (apps/api, port 8000) ──► PostgreSQL or SQLite
              server components fetch the API;                 routers: public / interactive / private
              client components call /api through the rewrite  services: ingestion, analytics, knowledge-graph, simulation, research
```

The browser only ever talks to the web origin; Next.js proxies `/api/*` to the API. That keeps cookies first-party, lets the Content-Security-Policy stay at `connect-src 'self'`, and means there is one public hostname.

## Backend

| Package | Responsibility |
|---|---|
| `packages/sector-core` | Settings (`ATLAS_*` env), SQLAlchemy models (51 tables, 5 views), engine/session, **publication workflow** (`publication.py`), **disclosure rules** (`disclosure.py`), sector registry (`sectors.py`) |
| `services/ingestion` | One adapter per source (`cbp`, `bls`, three `faostat` adapters, four `ers` adapters, `fns`, `openalex`, `nass`). Each has a pure `parse_*` function and a `fetch()` that returns a `Snapshot`. `core.py` validates records and loads a snapshot as an immutable dataset version |
| `services/analytics` | Observation queries with provenance (`observations.py`), assessment scoring (`assessment.py`) |
| `services/knowledge-graph` | Builds graph nodes and edges from published content at seed time; every edge carries source, evidence, confidence and review date |
| `services/simulation` | Five seeded models (Monte Carlo, system dynamics, network, discrete-event and a stochastic animal-disease model on fictional farms) plus one-at-a-time sensitivity over defensive levers |
| `services/research` | In-process TF-IDF search index over published content; the assistant (request screening → retrieval → extractive answer, or a generated answer when an API key is configured) |
| `apps/api` | FastAPI app, routers, auth/session/CSRF/rate-limit dependencies, the `atlas` CLI, the idempotent seed loader |

### Data model in one paragraph

Reference content (industries, agricultural commodities, farm-to-table journeys, inputs, controls, regulations, courses, …) lives in typed tables that share a `PublishMixin` (`status`, `classification`, `last_verified`, `source_refs`). All statistics live in **one fact table**, `statistical_observations`: metric × entity × region × period → value, with unit, suppression status, quality flag, coverage note, and foreign keys to the **dataset version** and **source** it came from. Loading new data creates a new `dataset_versions` row; nothing is updated in place, and public queries serve the latest *published* version of each dataset. Five SQL views (`economic_indicators`, `production_statistics`, `trade_statistics`, `environmental_statistics`, `food_security_statistics`) expose a flat, public-only picture. See `DATA_DICTIONARY.md`.

### Why one fact table

It makes provenance uniform (every number answers "what, where, when, from whom, which version, with what caveats" the same way), makes "missing" a first-class state (NULL value + suppression status), and lets a new dataset appear across the dashboard, atlas, explorers and CSV export without new endpoints.

### Public / private separation

- Public routers apply `public_filter(Model)` (`status == 'published'` and a public classification) to every query and run responses through `scrub()`, which strips a deny-list of field names (coordinates, addresses, and similar) as defence in depth.
- Private data (`user_profiles`, `user_sessions`, `private_assessments`, `assessment_responses`, `saved_views`) is only reachable through `routers/private.py`, always filtered by the session's user id. The search index, knowledge graph, exports and assistant are built exclusively from published public tables and cannot reach private tables.
- Shared collections store *paths*, validated against an allow-list of public routes on write and again on read.

### Ingestion pipeline

Source discovery (registry YAML) → ingestion (rate-limited download with retries and checksums) → validation (known metric, permitted region and entity type, unit, sign, duplicates, missing-vs-suppressed) → normalisation → aggregation (any source published below state level is summed to state and nation in memory and the finer rows discarded) → disclosure review (small cells suppressed) → storage as a new version (`validated`) → review queue → publication by an administrator. Snapshots committed in `data/seeds/snapshots/` are loaded as published by `atlas seed`, so a fresh clone works offline.

## Frontend

- **Next.js App Router**, React server components for data pages, client components for explorers. All pages render on request (`dynamic = "force-dynamic"`) with a 30-second fetch cache, so the build needs no API and no statistic is baked into a build.
- `packages/ui` — primitives (cards, badges, callouts, tables, provenance card, states). `packages/visualizations` — `EChart` (theme-aware, table view, CSV/SVG/PNG export), `ChoroplethMap` (MapLibre with a bundled state geometry: no tile server, no external requests), `GraphView` (Cytoscape), `MoleculeViewer` (3Dmol, retained for other sectors). `packages/types` — API contracts.
- `src/lib/nav.ts` is the single source of truth for the 7 groups and 37 modules (sidebar, breadcrumbs, browse pages, command palette, tests).
- Shareable state lives in the URL (`useUrlState`); guest bookmarks, course progress and guest assessments live in `localStorage` and never leave the browser.
- Generic content modules are built from two components: `Library` (searchable, faceted list) and `ContentDetailPage` (sections, sources, related records from the knowledge graph).

## Extending to another sector

Sector identity is data, not code: `sector_core/sectors.py` holds the registry of 16 sectors and a `SectorConfig` for the primary one, and `ATLAS_SECTOR` selects it. Content, metrics, datasets and sources are all seed files. Two sectors are registered: Chemical (sector 1) and Food and Agriculture (sector 10, the one this repository seeds and serves). Another sector needs its own seed directory, adapters for its sources and (where needed) module pages; the schema, workflow, disclosure layer, graph builder, search, assistant, simulations framework and UI kit are sector-neutral.

`data/seeds/sector.yaml`, read by `sector_core/profile.py`, carries what differs between sectors without code: the KPI list and their groups, the coverage tiles, the "not available" notes, the industry taxonomy configuration, atlas defaults, guided graph paths, assistant examples and the namespace used by the integration contracts.

### Integration contracts for the unified platform

`GET /api/v1/sector/manifest` describes the sector (number, slug, classification roots, modules, datasets, metrics) and links the four contracts below, each read-only and published-data only:

| Endpoint | For | Shape |
|---|---|---|
| `/api/v1/integrations/network-dynamics` | Network Dynamics Engine | graph nodes and edges, keys namespaced `food-and-agriculture/<type>:<slug>`, each edge with evidence status, confidence and sources |
| `/api/v1/integrations/market-analytics` | MarketAnalytics360 | every published observation with metric, entity, region, period, unit, value, suppression status and version, plus CSV links |
| `/api/v1/integrations/regulatory` | Regulatory Intelligence Knowledge Graph | regulatory documents with legal status, verification date, authority, citations and relationships |
| `/api/v1/integrations/cyber-defense` | Autonomous Cyber Defense | threat categories, defensive controls mapped to NIST CSF 2.0 functions, and incident lessons |

Keys shared between sectors (`sector:`, `source:`, `dataset:`) stay un-namespaced so two sectors resolve to the same node when merged.

## Technology choices and deviations from the brief

Used as recommended: Next.js, React, TypeScript, Tailwind, Lucide, ECharts, Cytoscape, MapLibre, FastAPI, Pydantic, SQLAlchemy, Alembic, PostgreSQL, Docker Compose, GitHub Actions, Pytest, Vitest, Playwright.

Deliberately not used (yet), and why:

| Recommended | Decision |
|---|---|
| shadcn/ui, TanStack Table, React Flow, D3 | A small in-house kit (`packages/ui`) and ECharts cover the current needs with fewer dependencies. The Sankey and flow views use ECharts; the sortable table is ~100 lines |
| Redis, Celery/queue | Ingestion is a CLI command; the rate limiter is in-process. Needed only when the API runs as several processes |
| pgvector / embeddings | Search and retrieval use an in-process TF-IDF index, which works with no API key and no extension. Adequate for the ~800 content records loaded here |
| Neo4j | The graph (563 nodes, 3,401 edges) is stored relationally and served by Cytoscape |
| PostGIS, DuckDB, Polars | State-level choropleths need no spatial database; data volumes are small |
| Object storage | Snapshots are JSON files in the repository |

These are recorded as pending options in `IMPLEMENTATION_PLAN.md`, not as completed work.
