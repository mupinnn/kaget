import { expect, test } from "vitest";
import {
  addMonths,
  changeStartDay,
  daysLeft,
  formatDate,
  type MonthStart,
  monthName,
  monthOf,
  toDateKey,
} from "./month";

const first: MonthStart[] = [{ month: "2026-01", day: 1 }];
const payday: MonthStart[] = [{ month: "2026-01", day: 25 }];

test("a month starting on the 1st is the calendar month", () => {
  expect(monthOf("2027-01-01", first)).toBe("2027-01");
  expect(monthOf("2027-01-31", first)).toBe("2027-01");
  expect(daysLeft("2027-01-12", first)).toBe(20);
  expect(daysLeft("2028-02-01", first)).toBe(29);
});

test("a month starting on the 25th is named after the month it mostly covers", () => {
  expect(monthOf("2027-01-24", payday)).toBe("2027-01");
  expect(monthOf("2027-01-25", payday)).toBe("2027-02");
  expect(monthOf("2027-02-24", payday)).toBe("2027-02");
  expect(monthOf("2026-12-25", payday)).toBe("2027-01");
  expect(daysLeft("2027-01-25", payday)).toBe(31);
  expect(daysLeft("2027-02-24", payday)).toBe(1);
});

test("a new start day leaves the current month's dates before it alone", () => {
  const starts = changeStartDay(first, "2027-01", 25);
  expect(monthOf("2027-01-01", starts)).toBe("2027-01");
  expect(monthOf("2027-01-24", starts)).toBe("2027-01");
  expect(monthOf("2027-01-25", starts)).toBe("2027-02");

  const back = changeStartDay(payday, "2027-01", 1);
  expect(monthOf("2027-01-31", back)).toBe("2027-01");
  expect(monthOf("2027-02-01", back)).toBe("2027-02");
  // Changing your mind in the same month leaves no trace.
  expect(changeStartDay(starts, "2027-01", 1)).toEqual(first);
});

test("adds months over a year end", () => {
  expect(addMonths("2026-12", 1)).toBe("2027-01");
  expect(addMonths("2027-01", -1)).toBe("2026-12");
});

test("writes dates and names", () => {
  expect(toDateKey(new Date(2027, 0, 5, 23, 59))).toBe("2027-01-05");
  expect(monthName("2027-01")).toBe("January");
  expect(monthName("2027-01", { year: true })).toBe("January 2027");
  expect(formatDate("2027-01-12", "2027-01-20")).toBe("Jan 12");
  expect(formatDate("2026-12-01", "2027-01-20")).toBe("Dec 1, 2026");
});
