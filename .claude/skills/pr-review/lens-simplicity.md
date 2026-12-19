# Lens: simplicity

Only remove or simplify here. Never propose a new guard, option or abstraction.

- Could it be done with fewer files, lines or ideas, with the same behavior?
- Is there dead code, an unused option, a comment that repeats the code, or something built for later?
- Is the same logic or value kept in two places? Small look-alikes are fine.
- Does it add a second way to do something the repo already does?
- In React: state that could be computed while rendering, an effect that should be an event handler, `"use client"` higher up the tree than needed, or memoizing with no measured reason.

Show the simpler version. "This could be simpler" is not a finding.
