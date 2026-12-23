// The package boundaries from ADR 2, checked on the real import graph, relative paths included.
// test/boundaries/ proves each rule fails when broken.

/** @type {import("dependency-cruiser").IConfiguration} */
export default {
  forbidden: [
    {
      name: "db-only-from-core",
      comment:
        "Only core imports db, so every read and write goes through core's access checks (ADR 2).",
      severity: "error",
      from: { pathNot: "^packages/(core|db)/" },
      to: { path: "^packages/db/" },
    },
    {
      name: "web-only-core-main",
      comment: "web imports only core's main entry point (ADR 2).",
      severity: "error",
      from: { path: "^apps/web/" },
      to: { path: "^packages/core/", pathNot: "^packages/core/src/index\\.ts$" },
    },
    {
      name: "worker-only-core-jobs",
      comment: "worker imports only core/jobs, its own entry point (ADR 2).",
      severity: "error",
      from: { path: "^apps/worker/" },
      to: { path: "^packages/core/", pathNot: "^packages/core/src/jobs\\.ts$" },
    },
    {
      name: "cross-package-by-name",
      comment:
        "Code outside a package imports it by name, never by a file path, so only the entry points its package.json exports are reachable (ADR 2).",
      severity: "error",
      // $1 is the importing file's package, or its top folder or file name outside the workspace.
      // A name import resolves only to an exported file, and anything else fails no-unresolvable.
      from: { path: "^((?:apps|packages)/[^/]+|[^/]+)" },
      to: { path: "^(apps|packages)/[^/]+/", pathNot: "^$1/", dependencyTypes: ["local"] },
    },
    {
      name: "core-main-not-jobs",
      comment:
        "core's main entry can't reach core/jobs, so web can't get the worker's functions through it (ADR 2).",
      severity: "error",
      from: { path: "^packages/core/src/index\\.ts$" },
      to: { path: "^packages/core/src/jobs\\.ts$", reachable: true },
    },
    {
      name: "core-jobs-not-main",
      comment:
        "core/jobs can't reach core's main entry, so the worker can't get web's functions through it (ADR 2).",
      severity: "error",
      from: { path: "^packages/core/src/jobs\\.ts$" },
      to: { path: "^packages/core/src/index\\.ts$", reachable: true },
    },
    {
      name: "no-unresolvable",
      comment: "An import that can't be resolved can't be checked, so it fails.",
      severity: "error",
      from: {},
      to: { couldNotResolve: true },
    },
  ],
  options: {
    exclude: {
      path: [
        "(^|/)node_modules/",
        "^apps/web/\\.next/",
        "(^|/)coverage/",
        "^test/boundaries/fixtures/",
      ],
    },
    tsPreCompilationDeps: true,
    // dependency-cruiser ignores `exports` by default, and the packages have no `main`, so no name import would resolve.
    enhancedResolveOptions: {
      exportsFields: ["exports"],
      conditionNames: ["import", "types", "default"],
    },
  },
};
