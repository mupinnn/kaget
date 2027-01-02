import {
  activeGoals,
  type Budget,
  budgetsIn,
  type Funding,
  type GoalMove,
  goalStatus,
  type Ledger,
  type LeftoverChoice,
  reservedIn,
  type Split,
  sum,
  walletBalance,
} from "./ledger";
import { type DateKey, type MonthKey, monthOf } from "./month";
import { newId } from "./setup";

/** What a repeating budget or goal still misses from one of its wallets this month. */
export type Shortfall = {
  /** Unique for this item and wallet. */
  key: string;
  kind: "budget" | "goal";
  id: string;
  name: string;
  walletId: string;
  /** What this wallet should set aside every month, and did so far. */
  wanted: number;
  done: number;
  short: number;
};

export const shortfallKey = (id: string, walletId: string) => `${id}:${walletId}`;

/**
 * Gaps between the usual monthly split and what this month got, in the order they are filled:
 * budgets, then goals. Money the user added from another wallet closes them too.
 */
export function shortfalls(ledger: Ledger, month: MonthKey): Shortfall[] {
  const skipped = new Set(ledger.months.find((state) => state.month === month)?.skipped);
  const starts = ledger.settings?.monthStarts ?? [];

  const gaps = (
    kind: Shortfall["kind"],
    item: { id: string; name: string },
    split: Split,
    doneIn: (walletId: string) => number,
    missing: number,
  ): Shortfall[] => {
    if (skipped.has(item.id)) return [];
    let rest = missing;
    return Object.entries(split)
      .map(([walletId, wanted]) => {
        const done = Math.max(0, doneIn(walletId));
        const short = Math.min(Math.max(0, wanted - done), Math.max(0, rest));
        rest -= short;
        const key = shortfallKey(item.id, walletId);
        return { key, kind, id: item.id, name: item.name, walletId, wanted, done, short };
      })
      .filter((gap) => gap.short > 0 && !skipped.has(gap.key));
  };

  const budgets = budgetsIn(ledger, month).flatMap((budget) => {
    if (!budget.repeats || !budget.split) return [];
    // A rolled-over leftover comes on top of the usual amount.
    const rows = ledger.fundings.filter(
      (row) => row.budgetId === budget.id && row.month === month && row.kind === "fund",
    );
    const missing = sum(Object.values(budget.split)) - sum(rows.map((row) => row.amount));
    const done = (id: string) =>
      sum(rows.filter((row) => row.walletId === id).map((row) => row.amount));
    return gaps("budget", budget, budget.split, done, missing);
  });

  const goals = activeGoals(ledger).flatMap((goal) => {
    if (!goal.monthly) return [];
    const rows = ledger.goalMoves.filter(
      (move) =>
        move.goalId === goal.id &&
        move.amount > 0 &&
        !move.recordId &&
        monthOf(move.date, starts) === month,
    );
    const missing = sum(Object.values(goal.monthly)) - sum(rows.map((row) => row.amount));
    const done = (id: string) =>
      sum(rows.filter((row) => row.walletId === id).map((row) => row.amount));
    // Top-ups stop at the target.
    const room = goalStatus(ledger, goal).remaining;
    return gaps("goal", goal, goal.monthly, done, Math.min(missing, room));
  });

  return [...budgets, ...goals];
}

export type Fill = { gap: Shortfall; walletId: string; amount: number };

/** How far free money goes, gap by gap. `from` names another wallet to take a gap's money from. */
export function planFill(
  ledger: Ledger,
  gaps: Shortfall[],
  from: (gap: Shortfall) => string = (gap) => gap.walletId,
): Fill[] {
  const free = new Map<string, number>();
  return gaps
    .map((gap) => {
      const walletId = from(gap);
      const left = free.get(walletId) ?? Math.max(0, walletBalance(ledger, walletId).free);
      const amount = Math.min(gap.short, left);
      free.set(walletId, left - amount);
      return { gap, walletId, amount };
    })
    .filter((fill) => fill.amount > 0);
}

export function applyFill(ledger: Ledger, fills: Fill[], month: MonthKey, date: DateKey): Ledger {
  if (fills.length === 0) return ledger;
  const fundings: Funding[] = [];
  const goalMoves: GoalMove[] = [];
  for (const { gap, walletId, amount } of fills) {
    if (gap.kind === "budget") {
      fundings.push({ id: newId(), budgetId: gap.id, month, walletId, amount, kind: "fund" });
    } else {
      goalMoves.push({ id: newId(), goalId: gap.id, walletId, amount, date });
    }
  }
  return {
    ...ledger,
    fundings: [...ledger.fundings, ...fundings],
    goalMoves: [...ledger.goalMoves, ...goalMoves],
  };
}

export function needsMonthStart(ledger: Ledger, month: MonthKey): boolean {
  // A clock set back must not fill an old month.
  return Boolean(ledger.settings) && ledger.months.every((state) => state.month < month);
}

/** Sets money aside for a new month, as far as free money goes. Does nothing the second time. */
export function startMonth(ledger: Ledger, month: MonthKey, date: DateKey): Ledger {
  if (!needsMonthStart(ledger, month)) return ledger;
  const started = { ...ledger, months: [...ledger.months, { month, skipped: [] }] };
  return applyFill(started, planFill(started, shortfalls(started, month)), month, date);
}

/** Money a budget didn't spend in earlier months. */
export type Leftover = {
  budget: Budget;
  total: number;
  parts: { month: MonthKey; walletId: string; amount: number }[];
};

export function leftovers(ledger: Ledger, month: MonthKey): Leftover[] {
  return ledger.budgets
    .filter((budget) => !budget.deletedAt)
    .sort((a, b) => a.order - b.order)
    .map((budget) => {
      const parts = ledger.wallets.flatMap(({ id: walletId }) =>
        reservedIn(ledger, budget.id, walletId)
          .filter((part) => part.month < month)
          .map((part) => ({ ...part, walletId })),
      );
      return { budget, parts, total: sum(parts.map((part) => part.amount)) };
    })
    .filter(({ total }) => total > 0);
}

/**
 * Returns each leftover to free money or adds it to this month, then fills this month's gaps with
 * what came free. Budgets without a choice stay as they are. A one-time budget can only return it.
 */
export function settleLeftovers(
  ledger: Ledger,
  month: MonthKey,
  choices: Record<string, LeftoverChoice>,
  date: DateKey,
): Ledger {
  const rows = leftovers(ledger, month).flatMap(({ budget, parts }) => {
    const choice = choices[budget.id];
    if (!choice) return [];
    const kind = budget.repeats ? choice : "return";
    return parts.flatMap((part): Funding[] => {
      const row = { budgetId: budget.id, walletId: part.walletId, kind };
      const out = { ...row, id: newId(), month: part.month, amount: -part.amount };
      return kind === "roll" ? [out, { ...row, id: newId(), month, amount: part.amount }] : [out];
    });
  });
  const settled = { ...ledger, fundings: [...ledger.fundings, ...rows] };
  return applyFill(settled, planFill(settled, shortfalls(settled, month)), month, date);
}

/** Leave it short for this month, ask again later, or use another wallet. */
export type ShortfallChoice = "skip" | "later" | { walletId: string };

export function resolveShortfalls(
  ledger: Ledger,
  month: MonthKey,
  choices: Record<string, ShortfallChoice>,
  date: DateKey,
): Ledger {
  const other = (gap: Shortfall) => {
    const choice = choices[gap.key];
    return typeof choice === "object" ? choice.walletId : undefined;
  };
  const gaps = shortfalls(ledger, month);
  const fills = planFill(
    ledger,
    gaps.filter((gap) => other(gap)),
    (gap) => other(gap) ?? gap.walletId,
  );
  const skipped = gaps.filter((gap) => choices[gap.key] === "skip").map((gap) => gap.key);
  return {
    ...applyFill(ledger, fills, month, date),
    months: ledger.months.map((state) =>
      state.month === month ? { ...state, skipped: [...state.skipped, ...skipped] } : state,
    ),
  };
}
