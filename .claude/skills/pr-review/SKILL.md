---
name: pr-review
description: Reviews the branch before its PR opens. Six fresh reviewers, one per lens, look at the whole branch, committed or not. A fresh judge settles their findings, the owner picks what gets fixed, and a second fresh set checks the fixes. Use before opening any PR in this repo, or when the owner asks for a review of the branch.
---

# PR review

Run this before committing the last of the work and before the PR opens. It never commits, opens a PR or merges.

The change under review is the working tree against the point where the branch left `main`, committed or not: `git diff --merge-base main`, plus the untracked files from `git ls-files --others --exclude-standard`.

Don't edit files while a review runs. The reviewers read the live working tree.

## Steps

1. **Know the ticket number,** from the session or the branch name. If neither gives it, ask the owner.
2. **Start the reviewers,** all in one message, each a new `general-purpose` agent. Never use `fork`, which carries over the writer's reasoning. Send exactly the reviewer prompt below. Don't add a summary of the change, reasons or reassurance.
   - Normally six, one per lens: `lens-correctness.md`, `lens-security.md`, `lens-rules.md`, `lens-tests.md`, `lens-guardrails.md` and `lens-simplicity.md`.
   - Docs only (nothing but Markdown, and none of it `CLAUDE.md` or under `.claude/`): one, with all six lens files.
3. **Start the judge,** another new agent, with the reports pasted in word for word.
4. **Take the judge's decisions to the owner.** Fix only what the owner approves, with the judge's fix or a simpler one. If a fix turns out large, or would weaken a check, stop and ask.
5. **Check pass,** only if something was fixed: repeat steps 2 and 3 with new agents and `Pass: check`, on the whole branch. Fix nothing it finds. Take the judge's decisions to the owner, and don't start another pass unless the owner asks.
6. **Write the report** for the PR description.

### Reviewer prompt

```
You are a reviewer for the repo in the current folder. The branch under review is checked out.
Read and follow .claude/skills/pr-review/reviewer.md and <lens file or files, with full paths>.
Ticket: #<number>. Base: main. Pass: <review or check>.
Earlier decisions: <"none" in the review pass, otherwise the judge's and owner's decisions>
```

### Judge prompt

```
You are the judge for a review of the repo in the current folder. The branch under review is checked out.
Read and follow .claude/skills/pr-review/judge.md.
Ticket: #<number>. Base: main. Pass: <review or check>.
Earlier decisions: <"none" in the review pass, otherwise the judge's and owner's decisions>

Reports, word for word:
<each report>
```

## Report

The PR is public. Describe a privacy finding without repeating the private detail.

```
## Review

- Fixed: <finding> → <fix>
- Left for later: <finding>, and the owner's decision
- Rejected: <finding>, and why
- Check pass: <findings and the owner's decisions, "no findings", or "not run, nothing was fixed">
- Changed after the last pass, not reviewed: <edits, or "none">
- Not verified: <list>
```
