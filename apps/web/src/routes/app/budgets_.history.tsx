import { createFileRoute } from "@tanstack/react-router";
import { HistoryPage } from "../../features/budgets/history-page";

export const Route = createFileRoute("/app/budgets_/history")({ component: HistoryPage });
