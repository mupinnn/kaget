import { createFileRoute, useNavigate, useRouter } from "@tanstack/react-router";
import { Page } from "../components/page";

export const Route = createFileRoute("/settings")({ component: SettingsPage });

function SettingsPage() {
  const router = useRouter();
  const navigate = useNavigate();
  const back = () => (router.history.canGoBack() ? router.history.back() : navigate({ to: "/" }));

  return (
    <Page title="Settings" onBack={back} settings={false}>
      {null}
    </Page>
  );
}
