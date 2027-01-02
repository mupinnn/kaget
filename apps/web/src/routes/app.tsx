import { LoadError } from "@kaget/ui/load-error";
import { Toaster } from "@kaget/ui/toast";
import {
  createFileRoute,
  type ErrorComponentProps,
  Outlet,
  redirect,
  useRouter,
} from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import { NotFound } from "../components/not-found";
import { ledgerQuery, useLedger } from "../data/queries";
import { MonthStarter } from "../features/month-start/month-starter";
import { FormHost } from "../features/shell/form-host";
import { DesktopNav, MobileNav } from "../features/shell/nav";
import { validateFormSearch } from "../lib/forms";
import { landingTheme } from "../lib/landing-theme";

/** Everything that needs the user's data. The landing page doesn't read it. */
export const Route = createFileRoute("/app")({
  validateSearch: validateFormSearch,
  beforeLoad: async ({ context, location }) => {
    const { settings } = await context.queryClient.ensureQueryData(ledgerQuery);
    const settingUp = location.pathname === "/app/setup";
    if (!settings && !settingUp) throw redirect({ to: "/app/setup", replace: true });
    if (settings && settingUp) throw redirect({ to: "/app/dashboard", replace: true });
  },
  component: () => (
    <>
      <AppLayout />
      <Toaster />
    </>
  ),
  errorComponent: AppError,
  notFoundComponent: () => <NotFound />,
});

function AppLayout() {
  const { settings } = useLedger();
  const theme = settings?.theme ?? landingTheme() ?? "system";

  // Before painting, and in step with the theme of the landing page.
  useLayoutEffect(() => {
    const { dataset } = document.documentElement;
    if (theme === "system") return;
    dataset.theme = theme;
    return () => {
      delete dataset.theme;
    };
  }, [theme]);

  if (!settings) return <Outlet />;
  return (
    <div className="flex min-h-dvh max-md:flex-col">
      <DesktopNav />
      <Outlet />
      <MobileNav />
      <FormHost />
      <MonthStarter />
    </div>
  );
}

function AppError({ reset }: ErrorComponentProps) {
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
