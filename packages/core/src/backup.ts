import type { Ledger } from "./ledger";
import { currencies } from "./money";
import { assertSound, Refusal } from "./rules";

/** Raise it when the stored data changes shape, and teach `readBackup` to convert older files. */
const VERSION = 1;

export type Backup = {
  app: "kaget";
  version: typeof VERSION;
  /** ISO time. */
  madeAt: string;
  ledger: Ledger;
};

export function makeBackup(ledger: Ledger, now: Date): string {
  const backup: Backup = { app: "kaget", version: VERSION, madeAt: now.toISOString(), ledger };
  return JSON.stringify(backup, null, 2);
}

type Check = (value: unknown) => boolean;

const text: Check = (value) => typeof value === "string";
const flag: Check = (value) => typeof value === "boolean";
const whole: Check = (value) => Number.isSafeInteger(value);
const natural: Check = (value) => whole(value) && Number(value) >= 0;
const matching =
  (pattern: RegExp): Check =>
  (value) =>
    typeof value === "string" && pattern.test(value);
const month = matching(/^\d{4}-(0[1-9]|1[0-2])$/);
const date: Check = (value) =>
  matching(/^\d{4}-\d{2}-\d{2}$/)(value) &&
  new Date(`${value}T00:00:00Z`).toJSON()?.slice(0, 10) === value;
const oneOf =
  (...values: unknown[]): Check =>
  (value) =>
    values.includes(value);
const optional =
  (check: Check): Check =>
  (value) =>
    value === undefined || check(value);
const list =
  (check: Check): Check =>
  (value) =>
    Array.isArray(value) && value.every(check);
const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);
const shape =
  (checks: Record<string, Check>): Check =>
  (value) =>
    isObject(value) && Object.entries(checks).every(([key, check]) => check(value[key]));
const split: Check = (value) => isObject(value) && Object.values(value).every(natural);

const recordBase = { id: text, date, createdAt: whole, walletId: text, note: text };
const records = {
  expense: shape({
    ...recordBase,
    amount: natural,
    budgetId: optional(text),
    items: optional(
      list(shape({ id: text, name: text, amount: natural, budgetId: optional(text) })),
    ),
    place: optional(text),
    goalId: optional(text),
  }),
  income: shape({ ...recordBase, amount: natural, source: text }),
  transfer: shape({
    ...recordBase,
    amount: natural,
    toWalletId: text,
    fee: natural,
    goalId: optional(text),
  }),
  adjustment: shape({ ...recordBase, amount: whole }),
};

const ledgerShape = shape({
  settings: shape({
    id: oneOf("settings"),
    name: text,
    currency: oneOf(...Object.keys(currencies)),
    monthStarts: list(shape({ month, day: oneOf(1, 25) })),
    incomeSources: list(text),
    leftover: oneOf("return", "roll"),
    theme: oneOf("system", "light", "dark"),
    hideAmounts: flag,
    remindMonthStart: flag,
    remindDaily: flag,
  }),
  wallets: list(
    shape({
      id: text,
      name: text,
      type: oneOf("bank", "cash", "ewallet"),
      opening: natural,
      order: whole,
      deletedAt: optional(date),
    }),
  ),
  budgets: list(
    shape({
      id: text,
      name: text,
      amount: natural,
      repeats: flag,
      leftover: oneOf("return", "roll"),
      split: optional(split),
      month,
      order: whole,
      deletedAt: optional(date),
    }),
  ),
  fundings: list(
    shape({
      id: text,
      budgetId: text,
      month,
      walletId: text,
      amount: whole,
      kind: oneOf("fund", "return", "roll", "cover"),
      recordId: optional(text),
    }),
  ),
  goals: list(
    shape({
      id: text,
      name: text,
      target: natural,
      targetDate: optional(date),
      monthly: optional(split),
      keep: optional(flag),
      order: whole,
      archivedAt: optional(date),
    }),
  ),
  goalMoves: list(
    shape({
      id: text,
      goalId: text,
      walletId: text,
      amount: whole,
      date,
      recordId: optional(text),
    }),
  ),
  records: list((value) => {
    if (!isObject(value)) return false;
    const type = value.type as keyof typeof records;
    return Object.hasOwn(records, type) && records[type](value);
  }),
  months: list(shape({ month, skipped: list(text) })),
});

/** Every row has its own id, and everything it points to is there. */
function isConnected(ledger: Ledger): boolean {
  const lists = [
    ledger.wallets,
    ledger.budgets,
    ledger.fundings,
    ledger.goals,
    ledger.goalMoves,
    ledger.records,
  ];
  if (lists.some((rows) => new Set(rows.map((row) => row.id)).size < rows.length)) return false;
  if (new Set(ledger.months.map((state) => state.month)).size < ledger.months.length) return false;

  const ids = (rows: { id: string }[]) => new Set(rows.map((row) => row.id));
  const wallets = ids(ledger.wallets);
  const budgets = ids(ledger.budgets);
  const goals = ids(ledger.goals);
  const recordIds = ids(ledger.records);
  const known = (set: Set<string>, id?: string) => id === undefined || set.has(id);

  return (
    ledger.fundings.every(
      (row) =>
        budgets.has(row.budgetId) && wallets.has(row.walletId) && known(recordIds, row.recordId),
    ) &&
    ledger.goalMoves.every(
      (move) =>
        goals.has(move.goalId) && wallets.has(move.walletId) && known(recordIds, move.recordId),
    ) &&
    ledger.budgets.every((row) => Object.keys(row.split ?? {}).every((id) => wallets.has(id))) &&
    ledger.goals.every((row) => Object.keys(row.monthly ?? {}).every((id) => wallets.has(id))) &&
    ledger.records.every((record) => {
      if (!wallets.has(record.walletId)) return false;
      if (record.type === "transfer") return wallets.has(record.toWalletId);
      if (record.type !== "expense") return true;
      const total = record.items?.reduce((sum, item) => sum + item.amount, 0) ?? record.amount;
      return (
        total === record.amount &&
        [record, ...(record.items ?? [])].every((line) => known(budgets, line.budgetId))
      );
    })
  );
}

const invalid = (message: string) => new Refusal({ code: "invalid", message });

/** Reads a backup file. Throws a `Refusal` that says what is wrong with it. */
export function readBackup(content: string): Backup {
  let data: unknown;
  try {
    data = JSON.parse(content);
  } catch {
    data = undefined;
  }
  if (!isObject(data) || data.app !== "kaget") throw invalid("This is not a KaGet backup.");
  if (whole(data.version) && Number(data.version) > VERSION) {
    throw invalid("This backup was made by a newer version of KaGet. Update the app first.");
  }

  const damaged = invalid("This backup is damaged. Try another one.");
  const time = typeof data.madeAt === "string" ? Date.parse(data.madeAt) : Number.NaN;
  if (data.version !== VERSION || Number.isNaN(time) || !ledgerShape(data.ledger)) throw damaged;
  const backup = data as Backup;
  if (!isConnected(backup.ledger)) throw damaged;
  try {
    assertSound(backup.ledger);
  } catch {
    throw damaged;
  }
  return backup;
}

/** Replaces everything. Reminders stay as they are, because they belong to this device. */
export function restoreBackup(current: Ledger, { ledger }: Backup): Ledger {
  if (!ledger.settings) return current;
  return {
    ...ledger,
    settings: {
      ...ledger.settings,
      remindMonthStart: current.settings?.remindMonthStart ?? false,
      remindDaily: current.settings?.remindDaily ?? false,
    },
  };
}
