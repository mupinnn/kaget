import { createFileRoute } from "@tanstack/react-router";

/** Only adds the id to the URL. The list route shows it, beside the list where there is room. */
export const Route = createFileRoute("/app/budgets/$budgetId")({});
