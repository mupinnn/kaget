import { leftovers } from "@kaget/core/month-start";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";
import { useMonth } from "../../lib/today";
import { LeftoversStep } from "./leftovers-step";

/** What a new month needs the user to decide. */
export function MonthStartPage() {
  const ledger = useLedger();
  const { month } = useMonth();
  const navigate = useNavigate();
  const back = () => navigate({ to: "/budgets" });

  const rows = leftovers(ledger, month);
  if (rows.length > 0) return <LeftoversStep rows={rows} onBack={back} />;
  return <Navigate to="/budgets" replace />;
}
