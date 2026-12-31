import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/setup")({ component: SetupPage });

function SetupPage() {
  return (
    <main className="px-20 py-22">
      <h1 className="font-display text-screen-title">Where is your money right now?</h1>
    </main>
  );
}
