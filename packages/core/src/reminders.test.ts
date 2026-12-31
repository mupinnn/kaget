import { expect, test } from "vitest";
import { startMonth } from "./month-start";
import { dueReminders } from "./reminders";
import { sampleLedger } from "./sample";
import { updateSettings } from "./settings";

const at = (text: string) => new Date(`${text}:00`);
const about = (...args: Parameters<typeof dueReminders>) =>
  dueReminders(...args).map((reminder) => `${reminder.kind} ${reminder.about}`);

test("reminds only of what is turned on", () => {
  expect(about(sampleLedger(), at("2027-02-03T19:00"), {})).toEqual([]);
});

test("asks once a day when nothing was recorded", () => {
  // The last sample record is from January 12.
  const ledger = updateSettings(sampleLedger(), { remindDaily: true });
  expect(about(ledger, at("2027-01-12T19:00"), {})).toEqual([]);
  expect(about(ledger, at("2027-01-13T08:00"), {})).toEqual([]);
  expect(about(ledger, at("2027-01-13T19:00"), {})).toEqual(["daily 2027-01-13"]);
  expect(about(ledger, at("2027-01-14T08:00"), {})).toEqual(["daily 2027-01-13"]);
  expect(about(ledger, at("2027-01-14T08:00"), { daily: "2027-01-13" })).toEqual([]);
});

test("reminds once of a new month, whether or not the app was opened", () => {
  const ledger = updateSettings(sampleLedger(), { remindMonthStart: true });
  expect(about(ledger, at("2027-01-12T19:00"), {})).toEqual([]);
  expect(about(ledger, at("2027-02-01T08:00"), {})).toEqual(["month 2027-02"]);
  const started = startMonth(ledger, "2027-02", "2027-02-01");
  expect(about(started, at("2027-02-01T08:00"), {})).toEqual(["month 2027-02"]);
  expect(about(started, at("2027-02-02T08:00"), { month: "2027-02" })).toEqual([]);
});
