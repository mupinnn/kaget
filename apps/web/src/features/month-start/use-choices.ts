import { leftovers, shortfalls } from "@kaget/core/month-start";
import { useLedger } from "../../data/queries";
import { useMonth } from "../../lib/today";

/** What the new month asks the user to decide. Both lists are usually empty. */
export function useChoices() {
  const ledger = useLedger();
  const { month } = useMonth();
  return { rows: leftovers(ledger, month), gaps: shortfalls(ledger, month) };
}
