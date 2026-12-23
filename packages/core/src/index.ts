import { schemaVersion } from "@book-of-days/db";

// Placeholder that proves web can reach db through core.
export function appInfo() {
  return { name: "Book of Days", schemaVersion };
}
