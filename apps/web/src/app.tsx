import { Splash } from "@kaget/ui/splash";
import { RouterProvider } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import type { createAppRouter } from "./router";

/** Every page. The app opens under a splash that leaves once its first screen is ready. */
export function App({ router }: { router: ReturnType<typeof createAppRouter> }) {
  const [ready, setReady] = useState(false);
  // The landing page shows right away.
  const [splash] = useState(() => router.history.location.pathname.startsWith("/app"));

  useEffect(() => router.subscribe("onResolved", () => setReady(true)), [router]);

  return (
    <>
      <RouterProvider router={router} />
      {splash && <Splash ready={ready} />}
    </>
  );
}
