import { appInfo } from "@book-of-days/core";

export default function HomePage() {
  return (
    <main>
      <h1>{appInfo().name}</h1>
    </main>
  );
}
