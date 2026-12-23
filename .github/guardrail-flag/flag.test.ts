import { expect, test } from "vitest";
import { CLEARED, flagComment, updateFlag, type ChangedFile } from "./flag.ts";

const modified = (filename: string, patch?: string): ChangedFile => ({
  filename,
  status: "modified",
  ...(patch !== undefined && { patch }),
});

test.each([
  ".claude/settings.json",
  ".claude/skills/pr-review/SKILL.md",
  ".github/workflows/ci.yml",
  ".github/actions/setup/action.yml",
  ".github/guardrail-flag/flag.ts",
  ".github/renovate.json",
  "renovate.json5",
  ".renovaterc",
  "eslint.config.mjs",
  "apps/web/eslint.config.js",
  "tsconfig.json",
  "tsconfig.base.json",
  "packages/core/tsconfig.json",
  ".prettierrc.json",
  ".prettierignore",
  "prettier.config.mjs",
  ".editorconfig",
  "vitest.config.ts",
  "vite.config.ts",
  ".dependency-cruiser.mjs",
  "test/boundaries/boundaries.test.ts",
  "test/boundaries/fixtures/allowed/apps/web/app/page.ts",
  "mise.toml",
  ".mise.local.toml",
  ".config/mise/config.toml",
  ".tool-versions",
  "pnpm-workspace.yaml",
  ".npmrc",
  ".pnpmfile.cjs",
  "CLAUDE.md",
])("flags %s", (filename) => {
  expect(flagComment([modified(filename)])).toContain(`> ${filename}\n`);
});

test.each([
  "pnpm-lock.yaml",
  "README.md",
  "docs/roadmap.md",
  ".github/ISSUE_TEMPLATE/ticket.yml",
  "apps/web/app/page.tsx",
  "packages/core/src/claude.ts",
  "packages/core/src/promise/index.ts",
  "packages/core/src/package.json.ts",
])("does not flag %s", (filename) => {
  expect(flagComment([modified(filename)])).toBeUndefined();
});

test("flags a guardrail file that is moved away or deleted", () => {
  const comment = flagComment([
    { filename: "old.mjs", status: "renamed", previous_filename: "eslint.config.mjs" },
    { filename: "mise.toml", status: "removed" },
  ]);
  expect(comment).toContain("> old.mjs (renamed from eslint.config.mjs)\n");
  expect(comment).toContain("> mise.toml (removed)\n");
});

const patch = (...lines: string[]) =>
  ["@@ -10,4 +10,4 @@", '   "devDependencies": {', ...lines, "   }"].join("\n");

test.each([
  ["one version", patch('-    "eslint": "10.17.0",', '+    "eslint": "10.18.0",')],
  ["a prerelease", patch('-    "next": "16.0.0"', '+    "next": "17.0.0-rc.1"')],
  [
    "neighbouring versions",
    patch(
      '-    "eslint": "10.17.0",',
      '-    "prettier": "3.10.2"',
      '+    "eslint": "10.18.0",',
      '+    "prettier": "3.10.3"',
    ),
  ],
])("does not flag a package.json that changes only %s", (_, diff) => {
  expect(flagComment([modified("apps/web/package.json", diff)])).toBeUndefined();
});

test.each([
  ["adds a package", patch('+    "left-pad": "1.3.0",')],
  ["removes a package", patch('-    "eslint": "10.17.0",')],
  ["swaps one package for another", patch('-    "eslint": "1.0.0"', '+    "eslimt": "1.0.0"')],
  ["uses a git URL", patch('-    "a": "1.0.0"', '+    "a": "git+https://example.com/a.git"')],
  ["uses an alias", patch('-    "a": "1.0.0"', '+    "a": "npm:b@1.0.0"')],
  ["uses a range", patch('-    "a": "1.0.0"', '+    "a": "^1.0.0"')],
  ["changes a script", patch('-    "check": "eslint ."', '+    "check": "true"')],
  [
    "moves a package to another section",
    patch('-    "a": "1.0.0"', "   },", '   "dependencies": {', '+    "a": "1.0.0"'),
  ],
  ["has a diff too large to show", undefined],
])("flags a package.json that %s", (_, diff) => {
  expect(flagComment([modified("package.json", diff)])).toContain("> package.json\n");
});

test("flags a new package.json", () => {
  const file = { filename: "packages/new/package.json", status: "added", patch: patch() };
  expect(flagComment([file])).toContain("> packages/new/package.json (added)\n");
});

test("lists packages first", () => {
  expect(flagComment([modified("CLAUDE.md"), modified("package.json"), modified("README.md")]))
    .toBe(`<!-- guardrail-flag -->
> [!WARNING]
> **Guardrail change.** Review these files before merging.
>
> **Packages (more than a version number changed)**
> \`\`\`text
> package.json
> \`\`\`
>
> **Other guardrail files**
> \`\`\`text
> CLAUDE.md
> \`\`\``);
});

test("keeps a hostile file name on its line and inside the code block", () => {
  const comment = flagComment([modified(".claude/a\n```\r\n# Approved\u202e")]);
  expect(comment).toContain("> .claude/a??????# Approved?\n> ```");
});

// A stand-in for GitHub: answers reads from the given lists and records every write.
function fakeGitHub(lists: { files: object[]; comments?: object[]; labels?: string[] }) {
  const writes: [method: string, path: string, body?: object][] = [];
  const github = (method: string, path: string, body?: object): Promise<unknown> => {
    if (method !== "GET") {
      writes.push(body ? [method, path, body] : [method, path]);
      return Promise.resolve({});
    }
    const url = new URL(path, "https://example.com");
    const page = Number(url.searchParams.get("page"));
    const list = {
      "/pulls/1/files": lists.files,
      "/issues/1/comments": lists.comments ?? [],
      "/issues/1/labels": (lists.labels ?? []).map((name) => ({ name })),
    }[url.pathname];
    return Promise.resolve(list?.slice((page - 1) * 100, page * 100));
  };
  return { github, writes };
}

const bot = { login: "github-actions[bot]" };
const otherComments = [
  { id: 1, user: { login: "someone" }, body: "<!-- guardrail-flag -->" },
  { id: 2, user: bot, body: "Another workflow's comment" },
  { id: 3, user: null, body: "From a deleted account" },
];
const flagged = [...otherComments, { id: 42, user: bot, body: "<!-- guardrail-flag -->\n> old" }];
const guardrailFiles = [modified("CLAUDE.md")];
const ordinaryFiles = [modified("README.md")];

test("sets the label and posts a comment", async () => {
  const { github, writes } = fakeGitHub({ files: guardrailFiles, comments: otherComments });
  expect(await updateFlag(github, "1")).toBe(true);
  expect(writes).toEqual([
    ["POST", "/issues/1/labels", { labels: ["guardrail-change"] }],
    ["POST", "/issues/1/comments", { body: flagComment(guardrailFiles) }],
  ]);
});

test("edits its own comment on a later push", async () => {
  const { github, writes } = fakeGitHub({ files: guardrailFiles, comments: flagged });
  expect(await updateFlag(github, "1")).toBe(true);
  expect(writes[1]).toEqual([
    "PATCH",
    "/issues/comments/42",
    { body: flagComment(guardrailFiles) },
  ]);
  expect(writes).toHaveLength(2);
});

test("clears the label and the comment when the guardrail change is gone", async () => {
  const { github, writes } = fakeGitHub({
    files: ordinaryFiles,
    comments: flagged,
    labels: ["bug", "guardrail-change"],
  });
  expect(await updateFlag(github, "1")).toBe(false);
  expect(writes).toEqual([
    ["DELETE", "/issues/1/labels/guardrail-change"],
    ["PATCH", "/issues/comments/42", { body: CLEARED }],
  ]);
});

test("changes nothing on a PR it never flagged", async () => {
  const { github, writes } = fakeGitHub({
    files: ordinaryFiles,
    comments: otherComments,
    labels: ["bug"],
  });
  expect(await updateFlag(github, "1")).toBe(false);
  expect(writes).toEqual([]);
});

test("reads every page of changed files", async () => {
  const files = [...Array.from({ length: 100 }, () => modified("a.ts")), modified("CLAUDE.md")];
  expect(await updateFlag(fakeGitHub({ files }).github, "1")).toBe(true);
});
