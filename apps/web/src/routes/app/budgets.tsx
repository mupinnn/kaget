import { createFileRoute, useParams } from "@tanstack/react-router";
import { BudgetsPage } from "../../features/budgets/budgets-page";

export const Route = createFileRoute("/app/budgets")({
  component: () => <BudgetsPage budgetId={useParams({ strict: false }).budgetId} />,
});
