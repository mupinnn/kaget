import { Button } from "@kaget/ui/button";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  const [count, setCount] = useState(0);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-20 px-20">
      <h1 className="font-display text-screen-title">KaGet</h1>
      <Button onClick={() => setCount((c) => c + 1)}>Clicked {count} times</Button>
    </main>
  );
}
