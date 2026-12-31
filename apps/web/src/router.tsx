import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter, type RouterHistory } from "@tanstack/react-router";
import { createQueryClient } from "./data/queries";
import { routeTree } from "./routeTree.gen";

export function createAppRouter(options: { history?: RouterHistory } = {}) {
  const queryClient = createQueryClient();

  return createRouter({
    ...options,
    routeTree,
    context: { queryClient },
    defaultPreload: "intent",
    // Let TanStack Query decide when preloaded data is stale.
    defaultPreloadStaleTime: 0,
    Wrap: ({ children }) => (
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    ),
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof createAppRouter>;
  }
}
