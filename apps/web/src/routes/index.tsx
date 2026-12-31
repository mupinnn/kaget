import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { FirstWalletIllustration } from "@kaget/ui/illustrations";
import { createFileRoute } from "@tanstack/react-router";
import { Page } from "../components/page";
import { useLedger } from "../data/queries";
import { useForms } from "../lib/forms";

export const Route = createFileRoute("/")({ component: HomePage });

function HomePage() {
  const { settings } = useLedger();
  const forms = useForms();

  return (
    <Page title={settings?.name ? `Hello, ${settings.name}` : "Hello"}>
      <EmptyState
        illustration={<FirstWalletIllustration className="w-[300px]" />}
        title="Add your first wallet"
        description="A bank account, cash or an e-wallet. Everything starts from here."
        action={<Button onClick={() => forms.open("wallet")}>Add wallet</Button>}
      />
    </Page>
  );
}
