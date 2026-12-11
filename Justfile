# See specs/build.md

# List the recipes
default:
    @just --list

# Everything CI runs: lint, the API's and the webapp's tests, and the webapp's build
build: lint test ui-test ui-build

# Start the local Postgres
db:
    docker compose up -d --wait

# Apply the pending migrations to the local database
[working-directory('api')]
migrate: db
    uv run alembic upgrade head

# Create a migration with the given message
[working-directory('api')]
migration message:
    uv run alembic revision -m "{{ message }}"

# Serve the API on localhost:8010 with reload. Needs GROQ_API_KEY in .env
[working-directory('api')]
api: migrate
    uv run uvicorn app.main:app --port 8010 --reload

# Serve the webapp on localhost:3000 against the local API
[working-directory('ui')]
ui:
    npm run dev

# Run the API's tests with the coverage gate, or only the given pytest arguments without it
[working-directory('api')]
test *args: db
    uv run pytest {{ if args == "" { "--cov" } else { args } }}

# Check the API's linting, formatting and types, and the webapp's linting
lint:
    cd api && uv run ruff check . && uv run ruff format --check . && uv run pyright --warnings app
    cd ui && npm run lint

# Fix what ruff can fix and format the API's code
[working-directory('api')]
fix:
    uv run ruff check --fix . && uv run ruff format .

# Run the webapp's tests with the coverage gate
[working-directory('ui')]
ui-test:
    npm test

# Build and type-check the webapp as it ships
[working-directory('ui')]
ui-build:
    npm run build
