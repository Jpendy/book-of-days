// Type-only, so the check must count imports that vanish when TypeScript is stripped.
import type { Db } from "../../../packages/db/src/index.ts";

export const version: Db["version"] = 0;
