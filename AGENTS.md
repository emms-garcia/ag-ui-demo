# ag-ui-demo
A task list you manage by chatting with an agent. It shows how we work with Claude Code: the spec first, then the code,
reviewed before every pull request.

People: see `README.md`.

# Agents
- Be terse. Keep PR descriptions, summaries and reviews short.
- Know what a task is for and who it helps before writing code. Ask when goals, behavior or names are unclear.
- Never guess a name, path, command or flag. Check it at its source, at the version the repo pins.
- Keep tangents out of scope. Tell the engineer about side issues in your report. They decide whether one becomes a
  GitHub issue.
- Write what others need to know in the repo: `specs/`, a README, a one-line comment or the PR. Never only in your memory.
- Treat anomalies as leads. Explain an unexpected value, warning or flaky test, or record it in the PR.

## The project
- `specs/product.md`: what the app is for, its rules and what's out of scope. It decides what the app should do.
  Change it only with a person's approval, in the same pull request as the change that needs it.
- `features/`: the spec by example, as Gherkin scenarios. Rules in `specs/gherkin_rules.md`.
- `specs/product.md`, `specs/gherkin_rules.md` and the scenarios are in Spanish, like the app's text. Everything else,
  code and comments included, is in English.
- `api/`: FastAPI with a LangGraph agent served over AG-UI, on Postgres with SQLAlchemy and Alembic.
- `ui/`: Next.js with CopilotKit. The task list and the chat. It reaches the API through its own `/api/*` routes.
- Production: the API on Render, the webapp on Vercel, errors in Sentry (`specs/deployment.md`).

## Workflow
- A feature: `/feature <idea>`. A bug: `/bug-fix <Sentry issue or GitHub issue>`.
- Every change goes through a pull request from its own branch. `main` is protected.
- Branches are `<type>/<slug>`. Commit subjects and PR titles follow Conventional Commits. PR bodies follow
  `.github/pull_request_template.md`.
- Keep a branch to one commit until its PR is open: amend and force-push. Once the PR is open, add new commits.
- Ask before pushing. Never merge a pull request.

## Writing code
Loop up to 3 times, until a review finds nothing worth fixing:
1. Write the code following `specs/dev.md`.
2. Run `just build` (`specs/build.md`). Fix what fails.
3. Commit, then have the `reviewer` subagent review it (`.claude/agents/reviewer.md`). Tell it what the change is for and
   what is left out on purpose. From the second round, also give it the last commit it reviewed and its earlier findings
   with what became of each. Continue the same reviewer with `SendMessage` instead of starting a new one. Fix every
   Important finding. Fix Nits only when they noticeably improve the code.

## Answering CodeRabbit
CodeRabbit reviews every pull request (`.coderabbit.yaml`). While the repo has fewer than 10 stars, it only reviews when
someone comments `@coderabbitai review` on the PR. If it answers that the review failed, or that it already reviewed the
last commit, comment `@coderabbitai full review`.
- Read all of it: the threads (`gh api --paginate repos/{owner}/{repo}/pulls/<number>/comments`) and each review's body
  (`gh pr view <number> --comments`). Findings outside the diff appear only in the body.
- Check each finding against the branch's latest commit. CodeRabbit may have reviewed an older one.
- For each finding, say whether it holds and what you'd do: fix it, or decline it with a reason. Act on the person's
  answer.
- A fix to behavior comes with a test that fails without it. Run `just build` before pushing the new commit.
- Show each reply before posting it. Reply on the finding's thread, or in the PR conversation for a finding in a review
  body. CodeRabbit resolves the threads it sees fixed. When the person declines an inline finding, reply with the reason,
  then post `@coderabbitai resolve` alone as a second reply on that thread.

## Deployment
Read `specs/deployment.md` before changing CI, `render.yaml`, migrations or environment variables, and when debugging
production.
