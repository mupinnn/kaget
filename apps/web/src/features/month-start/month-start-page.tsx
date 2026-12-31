import { leftovers, shortfalls } from "@kaget/core/month-start";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";
import { useMonth } from "../../lib/today";
import { LeftoversStep } from "./leftovers-step";
import { ShortfallsStep } from "./shortfalls-step";

/** Leftovers first, because the money they free may close the gaps. */
export function MonthStartPage() {
  const ledger = useLedger();
  const { month } = useMonth();
  const navigate = useNavigate();
  const back = () => navigate({ to: "/budgets" });

  const rows = leftovers(ledger, month);
  if (rows.length > 0) return <LeftoversStep rows={rows} onBack={back} />;
  const gaps = shortfalls(ledger, month);
  if (gaps.length > 0) return <ShortfallsStep gaps={gaps} onBack={back} onDone={back} />;
  return <Navigate to="/budgets" replace />;
}
