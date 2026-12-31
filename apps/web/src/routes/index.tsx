import { Button } from "@kaget/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const [count, setCount] = useState(0);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6">
      <h1 className="text-4xl font-semibold tracking-tight">KaGet</h1>
      <Button onClick={() => setCount((c) => c + 1)}>Clicked {count} times</Button>
    </main>
  );
}
