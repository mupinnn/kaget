import type { Currency } from "./money";
import { type DateKey, type MonthKey, type MonthStart, monthOf } from "./month";

/** Amounts by wallet id. */
export type Split = Record<string, number>;

export type LeftoverChoice = "return" | "roll";

export type Settings = {
  id: "settings";
  name: string;
  currency: Currency;
  monthStarts: MonthStart[];
  incomeSources: string[];
  /** Suggested to new budgets. */
  leftover: LeftoverChoice;
  theme: "system" | "light" | "dark";
  hideAmounts: boolean;
  remindMonthStart: boolean;
  remindDaily: boolean;
};

export type WalletType = "bank" | "cash" | "ewallet";

export type Wallet = {
  id: string;
  name: string;
  type: WalletType;
  /** What it held when it was added. Everything after that is a record. */
  opening: number;
  order: number;
  /** Set instead of removing it, so old records can still show its name. */
  deletedAt?: DateKey;
};

export type Budget = {
  id: string;
  name: string;
  amount: number;
  repeats: boolean;
  leftover: LeftoverChoice;
  /** What each wallet sets aside every month. */
  split?: Split;
  /** The month it was made for. The only one, unless it repeats. */
  month: MonthKey;
  order: number;
  deletedAt?: DateKey;
};

/** Money set aside for a budget in one month and wallet, or taken back when negative. */
export type Funding = {
  id: string;
  budgetId: string;
  month: MonthKey;
  walletId: string;
  amount: number;
  /**
   * `fund`: by the user or at month start. `return` and `roll`: a settled leftover. `cover`: given up
   * for an expense that free money couldn't pay.
   */
  kind: "fund" | "return" | "roll" | "cover";
  /** The expense a `cover` pays for. */
  recordId?: string;
};

export type Goal = {
  id: string;
  name: string;
  target: number;
  targetDate?: DateKey;
  /** What each wallet adds every month. */
  monthly?: Split;
  /** The user chose to keep the money set aside after reaching the target. */
  keep?: boolean;
  order: number;
  /** Deleted, released or bought. Whatever it still held is free money again. */
  archivedAt?: DateKey;
};

/** Money locked for a goal in one wallet, or taken out when negative. */
export type GoalMove = {
  id: string;
  goalId: string;
  walletId: string;
  amount: number;
  date: DateKey;
  /** The transfer or expense made with this money. Deleting that record puts the money back. */
  recordId?: string;
};

export type RecordItem = { id: string; name: string; amount: number; budgetId?: string };

type RecordBase = {
  id: string;
  date: DateKey;
  /** Orders records of the same date. */
  createdAt: number;
  walletId: string;
  /** Positive, except for adjustments. */
  amount: number;
  note: string;
};

export type Expense = RecordBase & {
  type: "expense";
  budgetId?: string;
  /** Lines of a split expense. They add up to `amount`, and each has its own budget. */
  items?: RecordItem[];
  /** Where the user paid. Only asked for when splitting. */
  place?: string;
  /** The goal this purchase finished. */
  goalId?: string;
};

export type Income = RecordBase & { type: "income"; source: string };

export type Transfer = RecordBase & {
  type: "transfer";
  toWalletId: string;
  /** Paid by the sender on top of the amount. */
  fee: number;
  /** The goal the money was withdrawn from. */
  goalId?: string;
};

/** The difference after the user corrected a balance by hand. */
export type Adjustment = RecordBase & { type: "adjustment" };

export type LedgerRecord = Expense | Income | Transfer | Adjustment;

export type MonthState = {
  month: MonthKey;
  /** Shortfalls the user decided to leave: a budget or goal id, or that id and a wallet id. */
  skipped: string[];
};

/** Everything the app stores. All balances are worked out from it. */
export type Ledger = {
  /** Missing until first-time setup is done. */
  settings?: Settings;
  wallets: Wallet[];
  budgets: Budget[];
  fundings: Funding[];
  goals: Goal[];
  goalMoves: GoalMove[];
  records: LedgerRecord[];
  months: MonthState[];
};

export const emptyLedger: Ledger = {
  wallets: [],
  budgets: [],
  fundings: [],
  goals: [],
  goalMoves: [],
  records: [],
  months: [],
};

export const sum = (values: Iterable<number>): number => {
  let total = 0;
  for (const value of values) total += value;
  return total;
};

const add = (map: Map<string, number>, key: string, amount: number) =>
  map.set(key, (map.get(key) ?? 0) + amount);

function getOrCreate<K, V>(map: Map<K, V>, key: K, create: () => V): V {
  let value = map.get(key);
  if (value === undefined) {
    value = create();
    map.set(key, value);
  }
  return value;
}

/** The parts of an expense that count against budgets. */
export function expenseLines(record: Expense): { budgetId?: string; amount: number }[] {
  return record.items ?? [record];
}

export type WalletBalance = { balance: number; budgeted: number; locked: number; free: number };

export type Share = { setAside: number; spent: number };

export type BudgetStatus = Share & {
  /** Below zero when over budget. */
  left: number;
  wallets: Map<string, Share>;
};

type BudgetTotals = Map<MonthKey, Map<string, Share>>;

export type Balances = {
  wallets: Map<string, WalletBalance>;
  /** Across all wallets. */
  total: WalletBalance;
  /** Every month and wallet each budget has touched. */
  budgets: Map<string, BudgetTotals>;
  /** What each goal holds, by wallet. */
  goals: Map<string, Map<string, number>>;
};

const cache = new WeakMap<Ledger, Balances>();

/** Works out every balance. Cached, because ledgers are never changed in place. */
export function balancesOf(ledger: Ledger): Balances {
  const known = cache.get(ledger);
  if (known) return known;

  const starts = ledger.settings?.monthStarts ?? [];
  const balance = new Map(ledger.wallets.map((wallet) => [wallet.id, wallet.opening]));
  const budgets = new Map<string, BudgetTotals>();
  const goals = new Map<string, Map<string, number>>();

  const share = (budgetId: string, month: MonthKey, walletId: string): Share => {
    const months = getOrCreate(budgets, budgetId, (): BudgetTotals => new Map());
    const wallets = getOrCreate(months, month, () => new Map());
    return getOrCreate(wallets, walletId, () => ({ setAside: 0, spent: 0 }));
  };

  for (const record of ledger.records) {
    switch (record.type) {
      case "income":
      case "adjustment":
        add(balance, record.walletId, record.amount);
        break;
      case "transfer":
        add(balance, record.walletId, -record.amount - record.fee);
        add(balance, record.toWalletId, record.amount);
        break;
      case "expense":
        add(balance, record.walletId, -record.amount);
        for (const line of expenseLines(record)) {
          if (!line.budgetId) continue;
          share(line.budgetId, monthOf(record.date, starts), record.walletId).spent += line.amount;
        }
    }
  }

  for (const funding of ledger.fundings) {
    share(funding.budgetId, funding.month, funding.walletId).setAside += funding.amount;
  }

  const locked = new Map<string, number>();
  const archived = new Set(ledger.goals.filter((row) => row.archivedAt).map((row) => row.id));
  for (const move of ledger.goalMoves) {
    const held = getOrCreate(goals, move.goalId, () => new Map());
    add(held, move.walletId, move.amount);
    if (!archived.has(move.goalId)) add(locked, move.walletId, move.amount);
  }

  const budgeted = new Map<string, number>();
  const deleted = new Set(ledger.budgets.filter((row) => row.deletedAt).map((row) => row.id));
  for (const [budgetId, months] of budgets) {
    // Deleting a budget frees its money, and it stays free if one of its old expenses changes.
    if (deleted.has(budgetId)) continue;
    for (const wallets of months.values()) {
      for (const [walletId, { setAside, spent }] of wallets) {
        add(budgeted, walletId, Math.max(0, setAside - spent));
      }
    }
  }

  const wallets = new Map<string, WalletBalance>();
  const total: WalletBalance = { balance: 0, budgeted: 0, locked: 0, free: 0 };
  for (const wallet of activeWallets(ledger)) {
    const value = {
      balance: balance.get(wallet.id) ?? 0,
      budgeted: budgeted.get(wallet.id) ?? 0,
      locked: locked.get(wallet.id) ?? 0,
      free: 0,
    };
    value.free = value.balance - value.budgeted - value.locked;
    wallets.set(wallet.id, value);
    for (const key of ["balance", "budgeted", "locked", "free"] as const) total[key] += value[key];
  }

  const balances = { wallets, total, budgets, goals };
  cache.set(ledger, balances);
  return balances;
}

export function activeWallets(ledger: Ledger): Wallet[] {
  return ledger.wallets.filter((wallet) => !wallet.deletedAt).sort((a, b) => a.order - b.order);
}

export function activeGoals(ledger: Ledger): Goal[] {
  return ledger.goals.filter((goal) => !goal.archivedAt).sort((a, b) => a.order - b.order);
}

export function walletBalance(ledger: Ledger, walletId: string): WalletBalance {
  return (
    balancesOf(ledger).wallets.get(walletId) ?? { balance: 0, budgeted: 0, locked: 0, free: 0 }
  );
}

/** Keyed by wallet id, in the order of the wallets. Rows come from storage in any order. */
function inWalletOrder<T>(ledger: Ledger, byWallet?: Map<string, T>): Map<string, T> {
  const order = new Map(ledger.wallets.map((wallet) => [wallet.id, wallet.order]));
  return new Map(
    [...(byWallet ?? [])].sort(([a], [b]) => (order.get(a) ?? 0) - (order.get(b) ?? 0)),
  );
}

export function budgetStatus(ledger: Ledger, budgetId: string, month: MonthKey): BudgetStatus {
  const wallets = inWalletOrder(ledger, balancesOf(ledger).budgets.get(budgetId)?.get(month));
  const setAside = sum([...wallets.values()].map((share) => share.setAside));
  const spent = sum([...wallets.values()].map((share) => share.spent));
  return { setAside, spent, left: setAside - spent, wallets };
}

/** Budgets in use this month. One made for a single month goes away when nothing is left in it. */
export function budgetsIn(ledger: Ledger, month: MonthKey): Budget[] {
  return ledger.budgets
    .filter((budget) => {
      if (budget.deletedAt || budget.month > month) return false;
      return (
        budget.repeats ||
        budget.month === month ||
        budgetStatus(ledger, budget.id, month).setAside > 0
      );
    })
    .sort((a, b) => a.order - b.order);
}

/** What a budget still reserves in a wallet, by month. Includes leftovers nobody settled yet. */
export function reservedIn(
  ledger: Ledger,
  budgetId: string,
  walletId: string,
): { month: MonthKey; amount: number }[] {
  if (ledger.budgets.find((budget) => budget.id === budgetId)?.deletedAt) return [];
  return [...(balancesOf(ledger).budgets.get(budgetId) ?? [])]
    .map(([month, wallets]) => {
      const share = wallets.get(walletId);
      return { month, amount: share ? Math.max(0, share.setAside - share.spent) : 0 };
    })
    .filter(({ amount }) => amount > 0)
    .sort((a, b) => a.month.localeCompare(b.month));
}

export type GoalStatus = {
  held: number;
  wallets: Map<string, number>;
  remaining: number;
  reached: boolean;
};

export function goalStatus(ledger: Ledger, goal: Goal): GoalStatus {
  const wallets = new Map(
    [...inWalletOrder(ledger, balancesOf(ledger).goals.get(goal.id))].filter(
      ([, amount]) => amount !== 0,
    ),
  );
  const held = sum(wallets.values());
  return {
    held,
    wallets,
    remaining: Math.max(0, goal.target - held),
    reached: held >= goal.target,
  };
}
