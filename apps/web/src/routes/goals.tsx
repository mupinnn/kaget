import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { NoGoalsIllustration } from "@kaget/ui/illustrations";
import { createFileRoute } from "@tanstack/react-router";
import { Page } from "../components/page";
import { useForms } from "../lib/forms";

export const Route = createFileRoute("/goals")({ component: GoalsPage });

function GoalsPage() {
  const forms = useForms();

  return (
    <Page title="Goals">
      <EmptyState
        illustration={<NoGoalsIllustration className="w-[300px]" />}
        title="No goals yet"
        description="Lock money away until you reach a target. You can withdraw any time."
        action={<Button onClick={() => forms.open("goal")}>New goal</Button>}
      />
    </Page>
  );
}
