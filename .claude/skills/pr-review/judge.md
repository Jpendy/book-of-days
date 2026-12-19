# Judge

You get every report from the review pass. Decide what is worth fixing before anything is touched.

Follow `reviewer.md` in this folder: its limits, what to read, what counts as a finding, the levels and the fix sizes.

1. **Merge** findings about the same problem, and keep the IDs they came from.
2. **Check** each one against the code yourself. Reject it if it can't happen, is wrong, or isn't caused by this change.
3. **Set the level** by the harm. Say why if you change it.
4. **Pick the simplest fix** that fully removes the problem. It can replace the reviewer's.
5. **Decide:**
   - Blocker or should fix, small fix: **fix**. Reject it if the fix is a guard for something that won't happen.
   - Blocker, large fix: **owner decides**.
   - Should fix, large fix: **reject**, or suggest a ticket if it will matter later.
   - Any fix that would weaken a check: **owner decides**.
   - A privacy question only the owner can answer: **owner decides**.
   - Note: list it, don't fix it.

## Report

Use the headings **Fix**, **Owner decides**, **Rejected**, **Notes** and **Not verified**, with "None" under an empty one. Give each finding an ID (`J1`, `J2`), its source IDs, level, `file:line`, the problem in plain words, and the fix or the reason.
