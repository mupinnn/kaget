import type { Ledger } from "./ledger";
import { type DateKey, monthName, monthOf, toDateKey } from "./month";
import { leftovers, needsMonthStart, shortfalls } from "./month-start";

export type ReminderKind = "month" | "daily";

export type Reminder = {
  kind: ReminderKind;
  /** The month or date it is about. Each is shown once. */
  about: string;
  title: string;
  body: string;
  /** What a click opens. */
  url: string;
};

/**
 * What to remind the user of now. The browser decides when to ask, about twice a day at most, so a
 * morning asks about yesterday and the rest of the day about today.
 */
export function dueReminders(
  ledger: Ledger,
  now: Date,
  shown: Partial<Record<ReminderKind, string>>,
): Reminder[] {
  const { settings } = ledger;
  if (!settings) return [];
  const due: Reminder[] = [];
  const today = toDateKey(now);

  if (settings.remindMonthStart) {
    const month = monthOf(today, settings.monthStarts);
    const waiting = needsMonthStart(ledger, month) && ledger.budgets.some((row) => !row.deletedAt);
    if (waiting || leftovers(ledger, month).length > 0 || shortfalls(ledger, month).length > 0) {
      due.push({
        kind: "month",
        about: month,
        title: `${monthName(month)} has started`,
        body: "See your new budgets and choose what to do with what is left.",
        url: "/app/budgets",
      });
    }
  }

  if (settings.remindDaily) {
    const morning = now.getHours() < 12;
    const date: DateKey = morning
      ? toDateKey(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1))
      : today;
    if (!ledger.records.some((record) => record.date >= date)) {
      due.push({
        kind: "daily",
        about: date,
        title: morning ? "Anything to record from yesterday?" : "Anything to record today?",
        body: "Add what you spent while you still remember it.",
        url: "/app/dashboard?form=record&type=expense",
      });
    }
  }

  return due.filter((reminder) => shown[reminder.kind] !== reminder.about);
}
