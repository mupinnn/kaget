import { Navigate, useNavigate } from "@tanstack/react-router";
import { LeftoversStep } from "./leftovers-step";
import { ShortfallsStep } from "./shortfalls-step";
import { useChoices } from "./use-choices";

/** Leftovers first, because the money they free may close the gaps. */
export function MonthStartPage() {
  const { rows, gaps } = useChoices();
  const navigate = useNavigate();
  const back = () => navigate({ to: "/app/budgets" });

  if (rows.length > 0) return <LeftoversStep rows={rows} onBack={back} />;
  if (gaps.length > 0) return <ShortfallsStep gaps={gaps} onBack={back} onDone={back} />;
  return <Navigate to="/app/budgets" replace />;
}
