# Lenses: guardrails, simplicity, tests

## Guardrails

- **Weakened checks.** Does the change remove, skip, narrow or loosen a lint rule, compiler option, test, hook, CI step, permission or database constraint? That is a blocker even when the commit message explains it, unless the ticket or its agreed design note asks for it.
- **Quiet escapes in ordinary code.** Look for `eslint-disable`, `@ts-expect-error`, `any`, `.skip`, `.only`, `.todo`, and deleted tests or assertions.
- **Rules without a check.** Each rule the change adds or touches uses the strongest layer that can express it: types and package structure, then lint, then tests or database constraints. A rule with no check is named as a gap where the rule is written.
- **Checks that don't fire.** Break the rule in a copy and confirm the check fails. A check we wrote ourselves has a test that proves it fires.
- **Drift.** Claude hooks and CI run the same commands with the same config. Two checks that catch the same thing should be one.

## Simplicity

Only remove or simplify here. Never propose a new guard, option or abstraction.

- Could it be done with fewer files, lines or ideas, with the same behavior?
- Is there dead code, an unused option, a comment that repeats the code, or something built for later?
- Is the same logic or value kept in two places? Small look-alikes are fine.
- Does it add a second way to do something the repo already does?
- In React: state that could be computed while rendering, an effect that should be an event handler, `"use client"` higher up the tree than needed, or memoizing with no measured reason.

Show the simpler version. "This could be simpler" is not a finding.

## Tests

- **Gaps.** Name a line you could break with every check still passing. Report it if the break would hurt someone.
- **Fake tests.** Would the test fail if the code were wrong? Watch for mocks that return what the test then asserts, and assertions on values the test set up.
- **Right level.** Logic gets a unit test. Anything that depends on the database uses a real one, never a mock.
- **Too many.** A test that fails only when another one does, tests a library, or breaks on a harmless refactor should be deleted.
