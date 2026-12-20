// Run by .github/workflows/guardrail-flag.yml. Uses only Node's built-ins, so the job installs nothing.
import { updateFlag, type GitHub } from "./flag.ts";

const { GH_TOKEN, REPO, PR } = process.env;
if (!GH_TOKEN || !REPO || !PR) throw new Error("GH_TOKEN, REPO and PR must be set");

const github: GitHub = async (method, path, body) => {
  const response = await fetch(`https://api.github.com/repos/${REPO}${path}`, {
    method,
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${GH_TOKEN}`,
      "x-github-api-version": "2022-11-28",
    },
    ...(body && { body: JSON.stringify(body) }),
  });
  if (!response.ok) throw new Error(`${method} ${path} failed: ${String(response.status)}`);
  return response.json();
};

// No file names here: they come from the PR, and a log line can be a workflow command.
console.log(
  (await updateFlag(github, PR))
    ? "::warning title=Guardrail change::This PR changes guardrail files. They are listed in a comment on the PR."
    : "No guardrail files changed.",
);
