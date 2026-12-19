import { schemaVersion } from "@book-of-days/db";

// Placeholder that proves web and worker can reach db through core.
export function appInfo() {
  return { name: "Book of Days", schemaVersion };
}
