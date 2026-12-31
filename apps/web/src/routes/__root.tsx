import { LoadError } from "@kaget/ui/load-error";
import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import {
  createRootRouteWithContext,
  type ErrorComponentProps,
  Outlet,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/react-router-devtools";
import { useEffect } from "react";
import { Page } from "../components/page";
import { ledgerQuery, useLedger } from "../data/queries";
import { MonthStarter } from "../features/month-start/month-starter";
import { FormHost } from "../features/shell/form-host";
import { DesktopNav, MobileNav } from "../features/shell/nav";
import { validateFormSearch } from "../lib/forms";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  validateSearch: validateFormSearch,
  beforeLoad: async ({ context, location }) => {
    const { settings } = await context.queryClient.ensureQueryData(ledgerQuery);
    const settingUp = location.pathname === "/setup";
    if (!settings && !settingUp) throw redirect({ to: "/setup", replace: true });
    if (settings && settingUp) throw redirect({ to: "/", replace: true });
  },
  component: RootLayout,
  errorComponent: RootError,
  notFoundComponent: () => (
    <Page title="Page not found">
      <p className="text-muted">This page doesn’t exist, or what it showed was deleted.</p>
    </Page>
  ),
});

function RootLayout() {
  const { settings } = useLedger();
  const theme = settings?.theme ?? "system";

  useEffect(() => {
    if (theme === "system") delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
  }, [theme]);

  return (
    <>
      {settings ? (
        <div className="flex min-h-dvh max-md:flex-col">
          <DesktopNav />
          <Outlet />
          <MobileNav />
          <FormHost />
          <MonthStarter />
        </div>
      ) : (
        <Outlet />
      )}
      {import.meta.env.DEV && (
        <>
          <TanStackRouterDevtools position="top-right" />
          <ReactQueryDevtools buttonPosition="top-left" />
        </>
      )}
    </>
  );
}

function RootError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <main className="mx-auto max-w-[480px] px-20 py-22">
      <LoadError
        onRetry={() => {
          reset();
          router.invalidate();
        }}
      >
        KaGet could not open your data.
      </LoadError>
    </main>
  );
}
