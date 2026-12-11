# Build

`just` is the only entry point, locally and in CI. `just` alone lists the recipes.

- `just build`: everything CI runs. `lint`, `test`, `ui-test` and `ui-build`.
- `just lint`: `ruff check`, `ruff format --check` and `pyright` on the API, and ESLint on the webapp.
- `just test [args]`: the API's tests, with optional pytest arguments such as `-k complete`.
- `just ui-test`: the webapp's tests with Vitest.
- `just ui-build`: the webapp's production build, which also type-checks it.
- `just api` and `just ui`: serve the API on :8010 and the webapp on :3000.
- `just migrate` and `just migration "<message>"`: apply or create Alembic migrations.

## How the gates work
- `just test` starts Postgres in Docker (`compose.yaml`, port 5433) and uses the `tasks_test` database. Each run migrates
  down to nothing and back up, so a migration that doesn't reverse fails the build.
- CI (`.github/workflows/ci.yml`) runs `just build` on every pull request and on `main`. The `build` check must pass
  before a pull request can merge.
- A new gate must fail on a deliberate mistake. Check that once when adding or changing one.

## Versions
- Python in `api/.python-version`, dependencies locked in `api/uv.lock` (`uv sync --locked`).
- Node in `ui/package.json`'s `engines`, dependencies locked in `ui/package-lock.json` (`npm ci`).
- GitHub Actions pinned to a major version, or to a full version when the action publishes no major tags.
