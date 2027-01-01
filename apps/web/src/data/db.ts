import type {
  Budget,
  Funding,
  Goal,
  GoalMove,
  Ledger,
  LedgerRecord,
  MonthState,
  Settings,
  Wallet,
} from "@kaget/core/ledger";
import type { ReminderKind } from "@kaget/core/reminders";
import { Dexie, type EntityTable } from "dexie";

/** The last reminder of each kind, so it is shown once. Not part of the ledger or of backups. */
export type ShownReminder = { kind: ReminderKind; about: string };

/**
 * The user's data. It lives only in this browser. To change what is stored, add a new version with
 * an upgrade and keep the earlier ones, so existing data moves along.
 */
export const db = new Dexie("kaget") as Dexie & {
  settings: EntityTable<Settings, "id">;
  wallets: EntityTable<Wallet, "id">;
  budgets: EntityTable<Budget, "id">;
  fundings: EntityTable<Funding, "id">;
  goals: EntityTable<Goal, "id">;
  goalMoves: EntityTable<GoalMove, "id">;
  records: EntityTable<LedgerRecord, "id">;
  months: EntityTable<MonthState, "month">;
  shownReminders: EntityTable<ShownReminder, "kind">;
};

db.version(1).stores({
  settings: "id",
  wallets: "id",
  budgets: "id",
  fundings: "id",
  goals: "id",
  goalMoves: "id",
  records: "id",
  months: "month",
});

db.version(2).stores({ shownReminders: "kind" });

/** Loads everything at once. Most screens need balances that span all tables. */
export function readLedger(): Promise<Ledger> {
  return db.transaction("r", db.tables, async () => {
    const [settings, wallets, budgets, fundings, goals, goalMoves, records, months] =
      await Promise.all([
        db.settings.get("settings"),
        // Rows are stored by id, which is random. Every list shows these in the user's order.
        db.wallets.toCollection().sortBy("order"),
        db.budgets.toCollection().sortBy("order"),
        db.fundings.toArray(),
        db.goals.toCollection().sortBy("order"),
        db.goalMoves.toArray(),
        db.records.toArray(),
        db.months.toArray(),
      ]);
    return { settings, wallets, budgets, fundings, goals, goalMoves, records, months };
  });
}
