# Lens: guardrails

- **Weakened checks.** Does the change remove, skip, narrow or loosen a lint rule, compiler option, test, hook, CI step, permission or database constraint? That is a blocker even when the commit message explains it, unless the ticket or its agreed design note asks for it.
- **Quiet escapes in ordinary code.** Look for `eslint-disable`, `@ts-expect-error`, `any`, `.skip`, `.only`, `.todo`, and deleted tests or assertions.
- **Rules without a check.** Each rule the change adds or touches uses the strongest layer that can express it: types and package structure, then lint, then tests or database constraints. A rule with no check is named as a gap where the rule is written.
- **Checks that don't fire.** Break the rule in a copy and confirm the check fails. A check we wrote ourselves has a test that proves it fires.
- **Drift.** Claude hooks and CI run the same commands with the same config. Two checks that catch the same thing should be one.
