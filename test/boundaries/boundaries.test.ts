// Proves each package boundary rule in .dependency-cruiser.mjs fails when broken, and stays quiet when kept.
import { join } from "node:path";

import { cruise, type ICruiseResult } from "dependency-cruiser";
import { expect, test } from "vitest";

import config from "../../.dependency-cruiser.mjs";

const root = join(import.meta.dirname, "../..");

/** Runs the real config with paths relative to `baseDir`, so a fixture tree looks like the repo. */
async function run(baseDir: string): Promise<ICruiseResult> {
  const { output } = await cruise(["."], {
    ...config.options,
    ruleSet: { forbidden: config.forbidden ?? [] },
    validate: true,
    baseDir,
  });
  if (typeof output === "string") throw new Error("expected a cruise result, got a report");
  return output;
}

function fixture(name: string) {
  return run(join(import.meta.dirname, "fixtures", name));
}

function brokenRules(result: ICruiseResult) {
  return [...new Set(result.summary.violations.map((violation) => violation.rule.name))].sort();
}

// Fixtures can't link packages by name (node_modules isn't committed), so a fixture that imports
// across packages also breaks cross-package-by-name. Each expected list is exact, so no other rule fires.
const byName = "cross-package-by-name";

test.each([
  ["db-only-from-core", [byName, "db-only-from-core"]],
  ["web-only-core-main", [byName, "web-only-core-main"]],
  ["worker-only-core-jobs", [byName, "worker-only-core-jobs"]],
  [byName, [byName]],
  ["core-main-not-jobs", ["core-main-not-jobs"]],
  ["core-jobs-not-main", ["core-jobs-not-main"]],
  ["no-unresolvable", ["no-unresolvable"]],
])("the %s fixture breaks exactly %j", async (name, rules) => {
  expect(brokenRules(await fixture(name))).toEqual([...rules].sort());
});

test(`${byName} fires from an app, from a package and from outside the packages`, async () => {
  const result = await fixture(byName);
  // Rule names alone would hide a branch of the rule that stopped firing.
  const sources = result.summary.violations.map((violation) => violation.from).sort();
  expect(sources).toEqual([
    "apps/web/app/page.ts",
    "packages/core/src/uses-db.ts",
    "scripts/tool.ts",
  ]);
});

test("allowed imports break no rule", async () => {
  const result = await fixture("allowed");
  expect(brokenRules(result)).toEqual([]);
  // Guards against a fixture tree the cruise didn't read.
  expect(result.summary.totalCruised).toBe(5);
});

test("the real repo resolves name imports to package entry files", async () => {
  const result = await run(root);
  const edges = result.modules.flatMap((module) =>
    module.dependencies.map((dependency) => `${module.source} -> ${dependency.resolved}`),
  );
  // Without these, the rules could pass because they never see an import between packages.
  expect(edges).toEqual(
    expect.arrayContaining([
      "apps/web/app/page.tsx -> packages/core/src/index.ts",
      "apps/worker/src/main.ts -> packages/core/src/jobs.ts",
      "packages/core/src/index.ts -> packages/db/src/index.ts",
    ]),
  );
});
