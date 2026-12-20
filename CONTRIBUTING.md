# Contributing

Read `CLAUDE.md` (the non-negotiable rules), `DISCLOSURE_POLICY.md` and `METHODOLOGY.md` first.

## Setup and checks

```bash
pnpm setup && pnpm dev:api & pnpm dev:web
pnpm typecheck && uv run ruff check . && pnpm test:api && pnpm test:web && pnpm test:e2e
```

All five must pass before a change is merged. Add tests with behaviour changes; anything touching data access needs a test showing that unpublished or private data stays out of public output.

## Adding or correcting content

Edit the YAML in `data/seeds/content/`, cite sources by their registry slug (`data/seeds/sources.yaml`), set `last_verified`, then run `uv run atlas seed` — it must report zero warnings. Write original summaries; do not paste copyrighted text or reproduce standards. Do not add anything about a specific real facility, or operational detail that would help someone cause harm.

## Adding a dataset

1. Register the source and dataset in `data/seeds/sources.yaml`, and any new metric with its definition, unit and limitations.
2. Write an adapter in `services/ingestion/atlas_ingestion/` with a pure `parse_*` function (unit-tested with a small fixture) and a `fetch()` returning a `Snapshot`. Aggregate anything finer than state level before records are created.
3. `uv run atlas ingest <name>` → inspect the quality report → approve in the review queue → commit the snapshot → `uv run python scripts/generate_data_docs.py`.

## Schema changes

Change the models, then `uv run alembic revision --autogenerate -m "..."`, review the migration, and run the API tests against PostgreSQL as well as SQLite.

## Frontend

Follow `docs/DESIGN_SYSTEM.md`. Use the shared components, keep state that defines a view in the URL, give every chart a title, source line and table view, and make sure every control does something.

## Commits and reviews

Small, focused changes with a clear description of what and why. Update `IMPLEMENTATION_PLAN.md` and `CHANGELOG.md` when status or behaviour changes. Never commit `.env`, credentials, raw downloads (`data/raw/`) or the local database.
