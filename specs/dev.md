# Writing code

## General
- Follow the existing code. Find a sibling that does the same kind of thing and copy its shape.
- No module docstrings. Docstrings are one imperative line. Comments are one line that explains why, never what.
- Module-level constants go after the imports, before functions and classes.
- Keep feature-specific constants in the module that uses them.
- Small changes, one feature or fix each.

## API (`api/`)
- Python 3.13, typed throughout. `ruff` and `pyright` must pass.
- `app/routers/` holds the HTTP endpoints. `app/agent/` holds the LangGraph graph and its tools. `app/database.py` holds the
  SQLAlchemy models.
- Every schema change gets an Alembic migration: `just migration "<what it does>"`. The model and the migration must
  agree on types, nullability and defaults. The ORM trusts the model and Postgres trusts the migration.
- Tasks belong to a user. Every query filters by `current_user_id()`.
- Agent tools return a short sentence for the model. A task that doesn't exist is an answer, not an exception.

## Webapp (`ui/`)
- Next.js App Router with TypeScript and Tailwind. CopilotKit v2 (`@copilotkit/react-core/v2`).
- The task list renders the agent's shared state (`useAgent`). It reaches the API through `/api/tasks`, which
  `next.config.ts` forwards.

## Tests
- Behavior starts as a scenario in `features/` (`specs/gherkin_rules.md`).
- API scenarios: step definitions in `api/tests/test_<feature>.py` with pytest-bdd. They run the real graph and database.
  The model is `ScriptedChatModel` from `api/tests/fakes.py`, so tests never call Groq.
- `@webapp` scenarios: `ui/features/<feature>.test.tsx` with vitest-cucumber, on the fake agent in `ui/test/fake-agent.ts`.
  Check what the screen shows, not which mocks were called.
- Unit tests cover the edge cases scenarios don't: `api/tests/test_*.py` and `ui/**/*.test.tsx`.
- In parametrized pytest tests, put each id next to its value with `pytest.param(..., id=...)`.
- No blank lines between the statements of a test.
- Every new test must fail when the code it checks is wrong. Break the code once to see it fail.
- Coverage stays at 100% of lines and branches (`specs/build.md`). Cover new code with a scenario or a unit test, not
  with an exclusion.
