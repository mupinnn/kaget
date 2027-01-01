/**
 * A budget month starts on the 1st or the 25th and is named after the month it mostly covers: with a
 * start on the 25th, 25 January to 24 February is February.
 *
 * Dates are local `YYYY-MM-DD` strings and months are `YYYY-MM`, so both sort as text and no
 * timezone can shift them.
 */

export type DateKey = string;
export type MonthKey = string;
export type StartDay = 1 | 25;

/** The start day from this month on. The first entry also covers everything before it. */
export type MonthStart = { month: MonthKey; day: StartDay };

const pad = (value: number) => String(value).padStart(2, "0");

export function toDateKey(date: Date): DateKey {
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/** Noon UTC, for calendar math that daylight saving can't disturb. */
function toUtc(date: DateKey): Date {
  return new Date(`${date}T12:00:00Z`);
}

export function addMonths(month: MonthKey, count: number): MonthKey {
  const date = toUtc(`${month}-01`);
  date.setUTCMonth(date.getUTCMonth() + count);
  return date.toISOString().slice(0, 7);
}

function daysBetween(from: DateKey, to: DateKey): number {
  return Math.round((toUtc(to).getTime() - toUtc(from).getTime()) / 86_400_000);
}

export function startDayOf(month: MonthKey, starts: MonthStart[]): StartDay {
  return starts.findLast((start) => start.month <= month)?.day ?? starts[0]?.day ?? 1;
}

export function firstDateOf(month: MonthKey, starts: MonthStart[]): DateKey {
  return startDayOf(month, starts) === 25 ? `${addMonths(month, -1)}-25` : `${month}-01`;
}

export function monthOf(date: DateKey, starts: MonthStart[]): MonthKey {
  const month = date.slice(0, 7);
  const next = addMonths(month, 1);
  if (date >= firstDateOf(next, starts)) return next;
  return date >= firstDateOf(month, starts) ? month : addMonths(month, -1);
}

/** Days until the next month starts, counting `date` itself. */
export function daysLeft(date: DateKey, starts: MonthStart[]): number {
  return daysBetween(date, firstDateOf(addMonths(monthOf(date, starts), 1), starts));
}

/** Changes the start day from the month after `current`. Earlier months keep their dates. */
export function changeStartDay(
  starts: MonthStart[],
  current: MonthKey,
  day: StartDay,
): MonthStart[] {
  const kept = starts.filter((start) => start.month <= current);
  return startDayOf(current, kept) === day
    ? kept
    : [...kept, { month: addMonths(current, 1), day }];
}

/** "January", or "January 2027" with the year. */
export function monthName(month: MonthKey, { year = false } = {}): string {
  return toUtc(`${month}-01`).toLocaleDateString("en-US", {
    month: "long",
    year: year ? "numeric" : undefined,
    timeZone: "UTC",
  });
}

/** "Jan 12", with the year when it isn't this year. */
export function formatDate(date: DateKey, today: DateKey): string {
  return toUtc(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: date.slice(0, 4) === today.slice(0, 4) ? undefined : "numeric",
    timeZone: "UTC",
  });
}
