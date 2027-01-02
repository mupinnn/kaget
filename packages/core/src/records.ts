import { type Expense, type Funding, type Ledger, type LedgerRecord, reservedIn } from "./ledger";
import { monthOf } from "./month";
import { checkExpense, Refusal, takeFrom } from "./rules";
import { MAX_NAME_LENGTH, newId } from "./setup";

function refuseDeletedWallets(ledger: Ledger, record: LedgerRecord): void {
  const ids = record.type === "transfer" ? [record.walletId, record.toWalletId] : [record.walletId];
  for (const id of ids) {
    if (ledger.wallets.find((wallet) => wallet.id === id)?.deletedAt) {
      throw new Refusal({ code: "deleted-wallet", walletId: id });
    }
  }
}

/**
 * Removes a record with everything it did: budgets get back what they gave up for it, and a goal
 * gets back what it paid.
 */
export function removeRecord(ledger: Ledger, id: string): Ledger {
  const record = ledger.records.find((row) => row.id === id);
  if (!record) return ledger;
  refuseDeletedWallets(ledger, record);

  const goalId = record.type === "expense" ? record.goalId : undefined;
  return {
    ...ledger,
    records: ledger.records.filter((row) => row.id !== id),
    fundings: ledger.fundings.filter((row) => row.recordId !== id),
    goalMoves: ledger.goalMoves.filter((row) => row.recordId !== id),
    // The purchase ended the goal, so without it the goal is open again.
    goals: goalId
      ? ledger.goals.map((goal) => (goal.id === goalId ? { ...goal, archivedAt: undefined } : goal))
      : ledger.goals,
  };
}

/** Takes what an expense is missing from other budgets in its wallet, this month's money first. */
function coverExpense(ledger: Ledger, expense: Expense, budgetIds: string[], short: number) {
  const month = monthOf(expense.date, ledger.settings?.monthStarts ?? []);
  const options = budgetIds.flatMap((budgetId) =>
    reservedIn(ledger, budgetId, expense.walletId)
      .sort((a, b) => Number(b.month === month) - Number(a.month === month))
      .map((reserve) => ({ budgetId, month: reserve.month, available: reserve.amount })),
  );
  const { taken, short: missing } = takeFrom(options, short);
  if (missing > 0) {
    throw new Refusal({ code: "invalid", message: "Pick enough budgets to cover this expense." });
  }
  return taken
    .filter(({ amount }) => amount > 0)
    .map(
      ({ option, amount }): Funding => ({
        id: newId(),
        budgetId: option.budgetId,
        month: option.month,
        walletId: expense.walletId,
        amount: -amount,
        kind: "cover",
        recordId: expense.id,
      }),
    );
}

/**
 * Adds a record, or replaces the one with the same id as if the old version never existed.
 * `coverFrom` lists the budgets the user picked to pay for what free money can't.
 */
export function saveRecord(ledger: Ledger, record: LedgerRecord, coverFrom: string[] = []): Ledger {
  if (record.amount <= 0 && record.type !== "adjustment") {
    throw new Refusal({ code: "invalid", message: "Enter an amount above zero." });
  }
  const base = removeRecord(ledger, record.id);
  refuseDeletedWallets(base, record);
  const next = { ...base, records: [...base.records, record] };
  if (record.type !== "expense") return next;

  const check = checkExpense(base, record);
  if (check.status === "ok") return next;
  if (check.status === "blocked") {
    throw new Refusal({ code: "reserved", walletId: record.walletId, short: check.short });
  }
  return {
    ...next,
    fundings: [...next.fundings, ...coverExpense(next, record, coverFrom, check.short)],
  };
}

/** The source with this name, whatever its capitals. */
export const findIncomeSource = (ledger: Ledger, name: string): string | undefined =>
  ledger.settings?.incomeSources.find(
    (source) => source.toLowerCase() === name.trim().toLowerCase(),
  );

/** Past income gets the new name too. */
export function renameIncomeSource(ledger: Ledger, from: string, name: string): Ledger {
  const { settings } = ledger;
  const to = name.trim();
  if (!settings?.incomeSources.includes(from) || to === from) return ledger;
  if (!to) throw new Refusal({ code: "invalid", message: "Enter a name." });
  if (to.length > MAX_NAME_LENGTH) {
    throw new Refusal({ code: "invalid", message: `Use up to ${MAX_NAME_LENGTH} characters.` });
  }
  const same = findIncomeSource(ledger, to);
  if (same && same !== from) {
    throw new Refusal({ code: "invalid", message: `You already have ${same}.` });
  }
  return {
    ...ledger,
    settings: {
      ...settings,
      incomeSources: settings.incomeSources.map((source) => (source === from ? to : source)),
    },
    records: ledger.records.map((record) =>
      record.type === "income" && record.source === from ? { ...record, source: to } : record,
    ),
  };
}

/** Takes a source out of the choices. Past income keeps its name. */
export function deleteIncomeSource(ledger: Ledger, name: string): Ledger {
  const { settings } = ledger;
  if (!settings?.incomeSources.includes(name)) return ledger;
  if (settings.incomeSources.length === 1) {
    throw new Refusal({ code: "invalid", message: "Keep at least one income source." });
  }
  return {
    ...ledger,
    settings: {
      ...settings,
      incomeSources: settings.incomeSources.filter((source) => source !== name),
    },
  };
}

export function addIncomeSource(ledger: Ledger, name: string): Ledger {
  const { settings } = ledger;
  const source = name.trim();
  if (!settings || !source || findIncomeSource(ledger, source)) return ledger;
  return {
    ...ledger,
    settings: { ...settings, incomeSources: [...settings.incomeSources, source] },
  };
}
