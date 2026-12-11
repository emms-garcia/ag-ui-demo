# Build

`just` is the only entry point, locally and in CI. `just` alone lists the recipes.

- `just build`: everything CI runs. `lint`, `test`, `ui-test` and `ui-build`.
- `just lint`: `ruff check`, `ruff format --check` and `pyright` on the API, and ESLint on the webapp. Warnings fail it
  too (`pyright --warnings`, `eslint --max-warnings 0`).
- `just test [args]`: the API's tests with the coverage gate. Pytest arguments such as `-k complete` run only those tests,
  without the gate.
- `just ui-test`: the webapp's tests with Vitest and its coverage gate.
- `just ui-build`: the webapp's production build, which also type-checks it.
- `just api` and `just ui`: serve the API on :8010 and the webapp on :3000.
- `just migrate` and `just migration "<message>"`: apply or create Alembic migrations.

## How the gates work
- `just test` starts Postgres in Docker (`compose.yaml`, port 5433) and uses the `tasks_test` database. Each run migrates
  down to nothing and back up, so a migration that doesn't reverse fails the build.
- CI (`.github/workflows/ci.yml`) runs `just build` on every pull request and on `main`. The `build` check must pass
  before a pull request can merge.
- Coverage must be 100% of lines and branches, in the API (pytest-cov, `[tool.coverage]` in `api/pyproject.toml`) and in
  the webapp (Vitest's `coverage.thresholds` in `ui/vitest.config.mts`). Most of the code is written by agents, so
  untested code must fail the build rather than wait for a reviewer to notice.
- Code left out of coverage says why in a one-line comment: `# pragma: no cover` in the API, `coverage.exclude` in the
  webapp. Today that's the Sentry setup and the Next.js files that only compose or configure.
- A new gate must fail on a deliberate mistake. Check that once when adding or changing one.

## Versions
- Python in `api/.python-version`, dependencies locked in `api/uv.lock` (`uv sync --locked`).
- Node in `ui/package.json`'s `engines`, dependencies locked in `ui/package-lock.json` (`npm ci`).
- GitHub Actions pinned to a major version, or to a full version when the action publishes no major tags.
