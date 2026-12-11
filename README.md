# ag-ui-demo

A task list you manage by chatting with an agent: LangGraph behind AG-UI, with a CopilotKit webapp.

## How we work here
Engineers drive Claude Code with two commands. Run `claude` in the repo and type one:

- `/feature <idea>`: Claude asks about the behavior and writes it as scenarios in `features/`, tagged `@wip`. It waits
  for your approval, builds them, has a reviewer subagent check the change, and opens a pull request.
- `/bug-fix <Sentry issue or GitHub issue>`: Claude reads the error from Sentry, reproduces it as a failing scenario, fixes
  it, has it reviewed, and opens a pull request.

The spec comes first in both. You own what the app should do. `specs/product.md` says what it's for and what's out of
scope, and `features/` gives examples. Claude proposes changes to them and writes the code.
The rules for branches, commits and pull requests are in `AGENTS.md`, Workflow, for Claude and for anyone committing by
hand.

Before the first run you need `gh auth login`, Docker running, `uv`, Node 26 and `just`. The first time `/bug-fix` reads
Sentry, Claude Code asks you to sign in to it.

To run the app locally, put `GROQ_API_KEY=...` in `.env`, then run `just api` and `just ui` and open
http://localhost:3000. `just` lists the other recipes.
