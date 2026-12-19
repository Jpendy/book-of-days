import { expect, test } from "vitest";

import { appInfo } from "./index.ts";

test("appInfo names the app", () => {
  expect(appInfo()).toEqual({ name: "Book of Days", schemaVersion: 0 });
});
