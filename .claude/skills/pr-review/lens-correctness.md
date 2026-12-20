# Lens: correctness

Report a bug only if you can trace an input or state to a wrong result.

- **Entries.** A lost recording or entry, a duplicate from a retry, a missing transaction, a race between the web app and the worker, or a job that isn't safe to run twice.
- **TypeScript.** A promise nobody awaits, an error swallowed or turned into a success, outside data given a type without being parsed, and dates that land on the wrong day because of time zones.
- **React and Next.js.** Stale state or closures, effects with missing cleanup, hydration mismatches, private data cached across users, and pages that don't refresh after a write.
