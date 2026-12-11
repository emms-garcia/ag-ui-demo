# Gherkin rules
Scenarios in `features/` are the spec. People read them first, so they describe behavior, not implementation.

## Files
- One `Feature` per file, named in kebab-case, under `features/`.
- Start each `Feature` with a user story: `As a ...`, `I want ...`, `So that ...`.
- At most 12 scenarios per feature. Split the feature when it needs more.
- Indent by 2 spaces. One blank line between scenarios. No blank lines between steps.

## Scenarios
- One behavior per scenario. Each one runs on its own, with nothing left over from another.
- Steps say what the person does and sees, never clicks, HTTP calls, SQL or class names.
- Use concrete examples, such as "buy milk", not "a task".
- `Given`, `When` and `Then` at most once each. Use `And` for more of the same.
- Reuse the wording of existing steps (`grep -rn` the step definitions) before writing new ones.
- A bug fix adds the scenario that reproduces the bug.

## Tags
- `@wip`: not built yet. Both test suites skip it. Tag the `Feature` of a new file, or each new `Scenario` in an existing
  one. Remove the tag in the change that builds it. Never tag built behavior `@wip`.
- `@webapp`: what only the screen does, such as what the list shows or what the form does. The webapp's tests check it, in
  `ui/features/<feature>.test.tsx`. The API's tests skip it.
- Without `@webapp`: what the API keeps, decides or answers. The API's tests check it, in `api/tests/test_<feature>.py`.
- A scenario that needs both: split it into a `@webapp` one and one for the API.
