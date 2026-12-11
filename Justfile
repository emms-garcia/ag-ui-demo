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

# Create a migration, such as `just migration "add the important column"`
[working-directory('api')]
migration message:
    uv run alembic revision -m "{{ message }}"

# Serve the API on localhost:8010 with reload. Needs GROQ_API_KEY in .env
[working-directory('api')]
api: migrate
    uv run uvicorn app.main:app --port 8010 --reload

# Serve the webapp on localhost:3000, talking to the local API
[working-directory('ui')]
ui:
    npm run dev

# Run the API's tests, or only the given pytest arguments
[working-directory('api')]
test *args: db
    uv run pytest {{ args }}

# Check the API's linting, formatting and types, and the webapp's linting
lint:
    cd api && uv run ruff check . && uv run ruff format --check . && uv run pyright app
    cd ui && npm run lint

# Fix what ruff can fix and format the API's code
[working-directory('api')]
fix:
    uv run ruff check --fix . && uv run ruff format .

# Run the webapp's unit tests
[working-directory('ui')]
ui-test:
    npm test

# Build the webapp as it ships, which also type-checks it
[working-directory('ui')]
ui-build:
    npm run build
