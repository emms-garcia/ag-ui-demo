# ag-ui-demo

A task list you manage by chatting with an agent: LangGraph behind AG-UI, with a CopilotKit webapp.

## Contributing

Use `<type>/<slug>` branches, such as `feat/<slug>` or `fix/<slug>`, Conventional Commit subjects and PR titles,
and the [pull request template](.github/pull_request_template.md).

## How we work here
Engineers drive Claude Code with two commands. Run `claude` in the repo and type one:

- `/feature <idea>`: Claude asks about the behavior and writes it as scenarios in `features/`, tagged `@wip`. It waits
  for your approval, builds them, has a reviewer subagent check the change, and opens a pull request.
- `/bug-fix <Sentry issue or GitHub issue>`: Claude reads the error from Sentry, reproduces it as a failing scenario, fixes
  it, has it reviewed, and opens a pull request.

The spec comes first in both. You own what the app should do, in `features/` and `specs/`. Claude writes the code.

Before the first run you need `gh auth login`, Docker running, `uv`, Node 26 and `just`. The first time `/bug-fix` reads
Sentry, Claude Code asks you to sign in to it.

To run the app locally, put `GROQ_API_KEY=...` in `.env`, then run `just api` and `just ui` and open
http://localhost:3000. `just` lists the other recipes.
