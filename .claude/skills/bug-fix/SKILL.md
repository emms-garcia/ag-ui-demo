---
name: bug-fix
description: Fix a production bug from a Sentry issue or a GitHub issue. Reproduce it as a failing scenario first, then fix it, have it reviewed, and open a pull request.
argument-hint: "[Sentry issue ID or URL, or GitHub issue number]"
disable-model-invocation: true
---

# Fix a bug, failing test first

Bug: $ARGUMENTS

## 1. Gather the evidence
- A Sentry issue ID or URL: read it with the Sentry MCP server. Find the organization and project with its tools, and ask
  the engineer when there are several. Get the latest event's stack trace with its local variables, the error message,
  and the tags `release` and `environment`. Read the breadcrumbs when the trace isn't enough.
- A GitHub issue number: `gh issue view <number> --comments`. Read any Sentry issue it links.
- Check whether `main` changed the failing code since the event's release:
  `git fetch origin && git log <release>..origin/main -- <file>`.
- Summarize in a few lines: what failed, at which `file:line`, with which data, since which release.

## 2. Find the root cause
- Read the code at the failing line, then work back to why the data looks like that. A null is a symptom. Find what
  wrote it, and whether other code paths do the same.
- Check the expected behavior against `specs/product.md` and `features/`. When fixing it would change what the product
  promises, it's a feature, not a bug: say so and stop.
- Explain the root cause in two or three sentences and propose the fix, including what happens to data production already
  has. **Wait for the engineer to agree before writing code.**

## 3. Reproduce it (red)
- `git fetch origin` and branch from `origin/main` as `fix/<kebab-case-name>`.
- Add a scenario that reproduces the bug to the feature it belongs to, with the same shape of data as production. Reuse
  existing steps where you can. No `@wip`: it describes behavior that should already work.
- Run it and show it failing with the same error as in Sentry. If it passes, the reproduction is wrong. Go back to step 2.

## 4. Fix it (green)
- Fix the root cause, not the symptom. When production already has broken rows, the migration fixes them too.
- Follow `AGENTS.md`, Writing code: write, `just build`, review, up to 3 rounds.

## 5. Open the pull request
- Squash the branch into one commit with a `fix(<scope>): ...` subject.
- Ask before pushing. Then open the PR with `gh`, its body from `.github/pull_request_template.md`. The Description names
  the Sentry issue and the root cause. Testing shows the scenario failing before the fix and passing after it. Add
  `Fixes #<number>` for a GitHub issue.
- Leave the Sentry issue as it is. The engineer resolves it once the fix is deployed.
- Comment `@coderabbitai review` on the PR to start CodeRabbit's review. When it arrives, answer it (`AGENTS.md`,
  Answering CodeRabbit).
