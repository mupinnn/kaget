import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { NoBudgetsIllustration } from "@kaget/ui/illustrations";
import { createFileRoute } from "@tanstack/react-router";
import { Page } from "../components/page";
import { useForms } from "../lib/forms";

export const Route = createFileRoute("/budgets")({ component: BudgetsPage });

function BudgetsPage() {
  const forms = useForms();

  return (
    <Page title="Budgets">
      <EmptyState
        illustration={<NoBudgetsIllustration className="w-[300px]" />}
        title="No budgets yet"
        description="Set money aside for food, bills or fun, from one wallet or several."
        action={<Button onClick={() => forms.open("budget")}>New budget</Button>}
      />
    </Page>
  );
}
