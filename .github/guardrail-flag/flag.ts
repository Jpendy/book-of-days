// The guardrail-change flag: a label, plus one comment listing the guardrail files a PR changes.
// Everything read from the PR is untrusted text. It only ever goes inside the comment's code block.

const LABEL = "guardrail-change";
const MARKER = "<!-- guardrail-flag -->";

// The one list of guardrail files, apart from package.json, which has its own rule below.
// Most match in any folder, because a nested config file overrides the one above it.
const GUARDRAIL_FILES = [
  /^\.github\/(workflows|actions|guardrail-flag)\//,
  /(^|\/)\.claude\//,
  /(^|\/)CLAUDE\.md$/,
  /(^|\/)\.?renovate(rc)?(\.json[5c]?)?$/,
  /(^|\/)eslint\.config\.[^/]+$/,
  /(^|\/)tsconfig(\.[^/]+)?\.json$/,
  /(^|\/)(\.prettierrc|\.prettierignore|\.editorconfig|prettier\.config)(\.[^/]+)?$/,
  /(^|\/)(vitest|vite)\.(config|workspace)\.[^/]+$/,
  /(^|\/)\.dependency-cruiser\.[^/]+$/,
  /^test\/boundaries\//,
  /(^|\/)(\.?mise(\.[^/]+)?\.toml|\.tool-versions)$/,
  /(^|\/)\.?mise\//,
  /(^|\/)(pnpm-workspace\.yaml|\.npmrc|\.pnpmfile\.[^/]+)$/,
];
const PACKAGE_JSON = /(^|\/)package\.json$/;

export interface ChangedFile {
  filename: string;
  status: string;
  previous_filename?: string;
  patch?: string;
}

export type GitHub = (method: string, path: string, body?: object) => Promise<unknown>;

/** Sets the flag if the PR changes guardrail files, or clears it if an earlier push did. Returns whether it is set. */
export async function updateFlag(github: GitHub, pr: string): Promise<boolean> {
  const files = (await getAll(github, `/pulls/${pr}/files`)).map(parseChangedFile);
  const comment = (await getAll(github, `/issues/${pr}/comments`)).find(isFlagComment);

  const body = flagComment(files);
  if (body === undefined) {
    const labels = await getAll(github, `/issues/${pr}/labels`);
    if (labels.some(isFlagLabel)) await github("DELETE", `/issues/${pr}/labels/${LABEL}`);
    if (comment) await github("PATCH", `/issues/comments/${String(comment.id)}`, { body: CLEARED });
    return false;
  }

  await github("POST", `/issues/${pr}/labels`, { labels: [LABEL] });
  if (comment) await github("PATCH", `/issues/comments/${String(comment.id)}`, { body });
  else await github("POST", `/issues/${pr}/comments`, { body });
  return true;
}

export const CLEARED = `${MARKER}
> [!NOTE]
> **No guardrail change.** An earlier push changed guardrail files. This PR no longer does.`;

/** The comment for these changes, or undefined if none of them is a guardrail change. */
export function flagComment(files: ChangedFile[]): string | undefined {
  const packages = files.filter(changesPackages);
  const others = files.filter(
    (file) => !packages.includes(file) && matches(file, ...GUARDRAIL_FILES),
  );
  if (packages.length + others.length === 0) return undefined;

  return [
    MARKER,
    "> [!WARNING]",
    "> **Guardrail change.** Review these files before merging.",
    ...section("Packages (more than a version number changed)", packages),
    ...section("Other guardrail files", others),
  ].join("\n");
}

function section(title: string, files: ChangedFile[]): string[] {
  if (files.length === 0) return [];
  const lines = files.map((file) => `> ${describe(file)}`);
  return [">", `> **${title}**`, "> ```text", ...lines, "> ```"];
}

function describe({ filename, status, previous_filename }: ChangedFile): string {
  const note =
    previous_filename !== undefined
      ? ` (${status} from ${previous_filename})`
      : status === "modified"
        ? ""
        : ` (${status})`;
  // Only plain characters, and no backticks, so a file name can't end its line or the code block.
  return (filename + note).replace(/[^ -~]|`/g, "?");
}

// Checks the old name too, so moving a guardrail file away is flagged.
function matches(file: ChangedFile, ...patterns: RegExp[]): boolean {
  return patterns.some(
    (pattern) => pattern.test(file.filename) || pattern.test(file.previous_filename ?? ""),
  );
}

function changesPackages(file: ChangedFile): boolean {
  if (!matches(file, PACKAGE_JSON)) return false;
  // GitHub leaves out the patch when the diff is too large, so that counts as a change.
  return file.status !== "modified" || file.patch === undefined || !onlyBumpsVersions(file.patch);
}

const VERSION_LINE = /^[-+]\s*"([^"]+)": "\d+\.\d+\.\d+(-[\w.-]+)?",?$/;

/** True if every changed line swaps one plain version number for another, under the same name and in the same place. */
function onlyBumpsVersions(patch: string): boolean {
  const removed: string[] = [];
  for (const line of patch.split("\n")) {
    if (/^[-+]/.test(line)) {
      const name = VERSION_LINE.exec(line)?.[1];
      if (name === undefined) return false;
      if (line.startsWith("-")) removed.push(name);
      else if (removed.shift() !== name) return false;
    } else if (removed.length > 0) {
      return false;
    }
  }
  return removed.length === 0;
}

async function getAll(github: GitHub, path: string): Promise<unknown[]> {
  const all: unknown[] = [];
  for (let page = 1; ; page++) {
    const items = await github("GET", `${path}?per_page=100&page=${String(page)}`);
    if (!Array.isArray(items)) throw new Error(`Expected a list from ${path}`);
    const list: unknown[] = items;
    all.push(...list);
    if (list.length < 100) return all;
  }
}

function parseChangedFile(value: unknown): ChangedFile {
  if (!isChangedFile(value)) throw new Error("Unexpected changed file from GitHub");
  return value;
}

function isChangedFile(value: unknown): value is ChangedFile {
  return (
    isObject(value) &&
    typeof value["filename"] === "string" &&
    typeof value["status"] === "string" &&
    ["string", "undefined"].includes(typeof value["previous_filename"]) &&
    ["string", "undefined"].includes(typeof value["patch"])
  );
}

// Only the workflow's own comment: anyone can post one that starts with the marker.
function isFlagComment(value: unknown): value is { id: number } {
  return (
    isObject(value) &&
    typeof value["id"] === "number" &&
    isObject(value["user"]) &&
    value["user"]["login"] === "github-actions[bot]" &&
    typeof value["body"] === "string" &&
    value["body"].startsWith(MARKER)
  );
}

function isFlagLabel(value: unknown): boolean {
  return isObject(value) && value["name"] === LABEL;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}
