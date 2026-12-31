import type { Ledger } from "@kaget/core/ledger";
import { assertSound } from "@kaget/core/rules";
import type { Table } from "dexie";
import { db, readLedger } from "./db";

/** Takes the stored ledger and returns the new one. Throws a `Refusal` when it isn't allowed. */
export type Change = (ledger: Ledger) => Ledger;

/** Saves the rows that differ. A row that didn't change is the same object in both lists. */
async function saveRows<Row extends object>(
  table: Table,
  keyOf: (row: Row) => string,
  before: Row[],
  after: Row[],
) {
  if (before === after) return;
  const known = new Set(before);
  const kept = new Set(after.map(keyOf));
  await table.bulkDelete(before.map(keyOf).filter((key) => !kept.has(key)));
  await table.bulkPut(after.filter((row) => !known.has(row)));
}

/**
 * Applies a change to the stored data. Reading, checking and saving share one transaction, so two
 * tabs can't both spend the same money, and a refused change saves nothing.
 */
export async function change(apply: Change): Promise<void> {
  await db.transaction("rw", db.tables, async () => {
    const before = await readLedger();
    const after = apply(before);
    if (after === before) return;
    assertSound(after);

    const id = (row: { id: string }) => row.id;
    if (after.settings !== before.settings) {
      if (after.settings) await db.settings.put(after.settings);
      else await db.settings.clear();
    }
    await saveRows(db.wallets, id, before.wallets, after.wallets);
    await saveRows(db.budgets, id, before.budgets, after.budgets);
    await saveRows(db.fundings, id, before.fundings, after.fundings);
    await saveRows(db.goals, id, before.goals, after.goals);
    await saveRows(db.goalMoves, id, before.goalMoves, after.goalMoves);
    await saveRows(db.records, id, before.records, after.records);
    await saveRows(db.months, (row) => row.month, before.months, after.months);
  });
}
