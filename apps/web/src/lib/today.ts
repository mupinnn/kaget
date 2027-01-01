import { type DateKey, daysLeft, type MonthKey, monthOf, toDateKey } from "@kaget/core/month";
import { useSyncExternalStore } from "react";
import { useLedger } from "../data/queries";

function subscribe(onChange: () => void) {
  // Phones keep apps open for days, so look again when the user comes back and every minute.
  const timer = setInterval(onChange, 60_000);
  document.addEventListener("visibilitychange", onChange);
  return () => {
    clearInterval(timer);
    document.removeEventListener("visibilitychange", onChange);
  };
}

export function useToday(): DateKey {
  return useSyncExternalStore(subscribe, () => toDateKey(new Date()));
}

/** The current budget month and how many days it has left, today included. */
export function useMonth(): { month: MonthKey; daysLeft: number; today: DateKey } {
  const today = useToday();
  const starts = useLedger().settings?.monthStarts ?? [];
  return { today, month: monthOf(today, starts), daysLeft: daysLeft(today, starts) };
}
