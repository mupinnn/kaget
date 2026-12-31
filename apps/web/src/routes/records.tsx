import { Button } from "@kaget/ui/button";
import { EmptyState } from "@kaget/ui/empty-state";
import { NoRecordsIllustration } from "@kaget/ui/illustrations";
import { createFileRoute } from "@tanstack/react-router";
import { Page } from "../components/page";
import { useForms } from "../lib/forms";

export const Route = createFileRoute("/records")({ component: RecordsPage });

function RecordsPage() {
  const forms = useForms();

  return (
    <Page title="Records">
      <EmptyState
        illustration={<NoRecordsIllustration className="w-[300px]" />}
        title="Nothing recorded yet"
        description="Your expenses, income and transfers will show here."
        action={<Button onClick={() => forms.open("record")}>Record something</Button>}
      />
    </Page>
  );
}
