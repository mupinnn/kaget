import { needsMonthStart, startMonth } from "@kaget/core/month-start";
import { useEffect } from "react";
import { useChange, useLedger } from "../../data/queries";
import { useMonth } from "../../lib/today";

/** Sets money aside when a new month starts, also while the app stays open. */
export function MonthStarter() {
  const ledger = useLedger();
  const { month, today } = useMonth();
  const { mutate } = useChange();
  const due = needsMonthStart(ledger, month);

  useEffect(() => {
    // Checked again while saving, so two tabs can't both do it.
    if (due) mutate((current) => startMonth(current, month, today));
  }, [due, month, today, mutate]);

  return null;
}
