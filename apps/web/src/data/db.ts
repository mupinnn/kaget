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
import { Dexie, type EntityTable } from "dexie";

/**
 * The user's data. It lives only in this browser. To change what is stored, add a `version(2)` with
 * an upgrade and keep version 1, so existing data moves along.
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
