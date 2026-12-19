// After Claude edits a file, lint it. Exit code 2 sends the output back to Claude.
import { spawnSync } from "node:child_process";
import { relative } from "node:path";
import { text } from "node:stream/consumers";

function editedFile(input: unknown) {
  if (typeof input !== "object" || input === null || !("tool_input" in input)) return undefined;
  const { tool_input: tool } = input;
  if (typeof tool !== "object" || tool === null || !("file_path" in tool)) return undefined;
  return typeof tool.file_path === "string" ? relative(process.cwd(), tool.file_path) : undefined;
}

const file = editedFile(JSON.parse(await text(process.stdin)));

// A path starting with ".." is outside the repo, so its rules don't apply.
if (file !== undefined && !file.startsWith("..") && /\.[cm]?[jt]sx?$/.test(file)) {
  const eslint = ["node_modules/eslint/bin/eslint.js", "--max-warnings", "0", "--no-warn-ignored"];
  const result = spawnSync(process.execPath, [...eslint, file], { encoding: "utf8" });
  if (result.status !== 0) {
    console.error(result.stdout + result.stderr);
    process.exitCode = 2;
  }
}
