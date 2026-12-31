import { Splash } from "@kaget/ui/splash";
import { RouterProvider } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { createAppRouter } from "./router";

/** The app, under a splash that leaves once the first screen is ready. */
export function App({ router }: { router: ReturnType<typeof createAppRouter> }) {
  const [ready, setReady] = useState(false);

  useEffect(() => router.subscribe("onResolved", () => setReady(true)), [router]);

  return (
    <>
      <RouterProvider router={router} />
      <Splash ready={ready} />
    </>
  );
}
