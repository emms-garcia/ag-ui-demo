---
name: feature
description: Shape a feature with the engineer as Gherkin scenarios, then build it, have it reviewed, and open a pull request.
argument-hint: "[idea]"
disable-model-invocation: true
---

# Build a feature, spec first

Idea: $ARGUMENTS

## 1. Prepare
- Before anything else, restate the idea in one sentence: what changes and who it helps. Then say in one line what
  comes next.
- `git fetch origin` and branch from `origin/main` as `feat/<kebab-case-name>`.
- Read `specs/product.md`, `specs/gherkin_rules.md`, the `features/` files the idea touches, and the code behind them.

## 2. Shape the behavior with the engineer
- Check it against `specs/product.md` and say the result in one line, even when it fits. When it conflicts with a rule
  or with what's out of scope, say which, and ask whether the product should change. If it shouldn't, stop here.
- Ask questions until the behavior is clear, a few at a time. When there's a choice, give the options and recommend one.
- Raise the edge cases the code makes visible: existing data, both ways to change tasks (the list and the agent), and
  what the agent should say.
- Then outline: the user story, each scenario in one line, which ones are `@webapp`, and what changes in the database,
  the API, the agent and the webapp.

## 3. Write the scenarios and stop
- Write them in the feature file they belong to, or a new one, tagged `@wip` (`specs/gherkin_rules.md`).
- When the product changes, edit `specs/product.md` to match.
- Show the feature file as written, not a summary, and any `specs/product.md` edit. **Stop and wait for the engineer's
  approval.** Edit until they approve.
- Commit them on their own: `test(<scope>): specify <feature>`.

## 4. Build
- Follow `AGENTS.md`, Writing code: write, `just build`, review, up to 3 rounds.
- Build each scenario and remove its `@wip`. Step definitions go in `api/tests/test_<feature>.py`, and `@webapp` ones in
  `ui/features/<feature>.test.tsx`.
- A schema change gets a migration (`just migration`).

## 5. Open the pull request
- Squash the branch into one commit with a Conventional Commit subject, such as `feat(tasks): ...`.
- Ask before pushing. Then open the PR with `gh`, its body from `.github/pull_request_template.md`. Start the Description
  with the scenarios, one line each.
- Report the PR link and what the reviewer found in each round. If the change touches the API, say the Vercel preview
  only shows it once the PR is merged (`specs/deployment.md`). If it changes the webapp, say what to try in the preview
  and what should happen. The tests don't apply styles or layout, so the preview is where those problems show.
- Comment `@coderabbitai review` on the PR to start CodeRabbit's review. When it arrives, answer it (`AGENTS.md`,
  Answering CodeRabbit).
