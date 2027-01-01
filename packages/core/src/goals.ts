import {
  activeWallets,
  type Expense,
  type Goal,
  type GoalMove,
  goalStatus,
  type Ledger,
  type Split,
  type Transfer,
} from "./ledger";
import type { DateKey } from "./month";
import { saveRecord } from "./records";
import { Refusal } from "./rules";
import { newId, nextOrder } from "./setup";

export type GoalInput = { name: string; target: number; targetDate?: DateKey };

/** `id` comes from the caller, which opens the new goal afterwards. */
export function addGoal(ledger: Ledger, id: string, input: GoalInput): Ledger {
  const goal: Goal = { ...input, id, name: input.name.trim(), order: nextOrder(ledger.goals) };
  return { ...ledger, goals: [...ledger.goals, goal] };
}

const updateGoal = (ledger: Ledger, id: string, update: (goal: Goal) => Goal): Ledger => ({
  ...ledger,
  goals: ledger.goals.map((goal) => (goal.id === id ? update(goal) : goal)),
});

export function editGoal(
  ledger: Ledger,
  id: string,
  input: GoalInput & { stopMonthly?: boolean },
): Ledger {
  const { stopMonthly, ...fields } = input;
  return updateGoal(ledger, id, (goal) => ({
    ...goal,
    ...fields,
    name: input.name.trim(),
    monthly: stopMonthly ? undefined : goal.monthly,
    // A new target is a new decision about what to do once it's reached.
    keep: input.target === goal.target ? goal.keep : undefined,
  }));
}

/** Ends a goal and frees what it holds. Used for deleting it and for releasing a reached one. */
export function archiveGoal(ledger: Ledger, id: string, today: DateKey): Ledger {
  return updateGoal(ledger, id, (goal) => ({ ...goal, archivedAt: today }));
}

/** Locks free money for a goal. `repeat` also does this at the start of every month. */
export function addToGoal(
  ledger: Ledger,
  id: string,
  amounts: Split,
  { repeat, date }: { repeat: boolean; date: DateKey },
): Ledger {
  const used = Object.entries(amounts).filter(([, amount]) => amount > 0);
  const moves: GoalMove[] = used.map(([walletId, amount]) => ({
    id: newId(),
    goalId: id,
    walletId,
    amount,
    date,
  }));
  const next = { ...ledger, goalMoves: [...ledger.goalMoves, ...moves] };
  return repeat
    ? updateGoal(next, id, (goal) => ({ ...goal, monthly: Object.fromEntries(used) }))
    : next;
}

export type Take = { walletId: string; amount: number };

/**
 * Which wallets a withdrawal comes from. Money already in the receiving wallet goes first, so the
 * user has less to move in real life.
 */
export function withdrawPlan(ledger: Ledger, goal: Goal, amount: number, to: string): Take[] {
  const held = goalStatus(ledger, goal).wallets;
  const others = activeWallets(ledger).filter((wallet) => wallet.id !== to);
  let rest = amount;
  return [to, ...others.map((wallet) => wallet.id)]
    .map((walletId) => {
      const take = Math.min(rest, held.get(walletId) ?? 0);
      rest -= take;
      return { walletId, amount: take };
    })
    .filter((take) => take.amount > 0);
}

/**
 * Unlocks goal money into one wallet. What other wallets held is recorded as a transfer: the one
 * case where a transfer moves money that wasn't free.
 */
export function withdraw(
  ledger: Ledger,
  id: string,
  { amount, to, date }: { amount: number; to: string; date: DateKey },
): Ledger {
  const goal = ledger.goals.find((row) => row.id === id);
  if (!goal || amount <= 0 || amount > goalStatus(ledger, goal).held) {
    throw new Refusal({ code: "invalid", message: "This goal doesn’t hold that much." });
  }

  const transfers: Transfer[] = [];
  const moves = withdrawPlan(ledger, goal, amount, to).map((take): GoalMove => {
    const move = { id: newId(), goalId: id, walletId: take.walletId, amount: -take.amount, date };
    if (take.walletId === to) return move;
    const transfer: Transfer = {
      id: newId(),
      type: "transfer",
      date,
      createdAt: Date.now(),
      walletId: take.walletId,
      toWalletId: to,
      amount: take.amount,
      fee: 0,
      note: "",
      goalId: id,
    };
    transfers.push(transfer);
    return { ...move, recordId: transfer.id };
  });

  return {
    ...ledger,
    records: [...ledger.records, ...transfers],
    goalMoves: [...ledger.goalMoves, ...moves],
  };
}

/** The user reached the target but isn't done saving, so stop asking what to do. */
export const keepGoal = (ledger: Ledger, id: string): Ledger =>
  updateGoal(ledger, id, (goal) => ({ ...goal, keep: true }));

/**
 * Records the purchase a goal was for, and ends the goal. Money held in other wallets is transferred
 * to the paying one first. What the purchase doesn't need becomes free where it is, and what the
 * goal can't pay comes from free money.
 */
export function buyGoal(
  ledger: Ledger,
  id: string,
  input: { walletId: string; amount: number; date: DateKey; note: string },
): Ledger {
  const goal = ledger.goals.find((row) => row.id === id);
  if (!goal) throw new Refusal({ code: "invalid", message: "This goal no longer exists." });

  const { walletId, date } = input;
  const paid = Math.min(input.amount, goalStatus(ledger, goal).held);
  const records: Transfer[] = [];
  const moves: GoalMove[] = [];
  const move = (wallet: string, amount: number, recordId: string) =>
    moves.push({ id: newId(), goalId: id, walletId: wallet, amount, date, recordId });

  for (const take of withdrawPlan(ledger, goal, paid, walletId)) {
    if (take.walletId === walletId) continue;
    const transfer: Transfer = {
      id: newId(),
      type: "transfer",
      date,
      createdAt: Date.now(),
      walletId: take.walletId,
      toWalletId: walletId,
      amount: take.amount,
      fee: 0,
      note: "",
      goalId: id,
    };
    records.push(transfer);
    // Still goal money, now in the paying wallet.
    move(take.walletId, -take.amount, transfer.id);
    move(walletId, take.amount, transfer.id);
  }

  const expense: Expense = {
    id: newId(),
    type: "expense",
    date,
    createdAt: Date.now(),
    walletId,
    amount: input.amount,
    note: input.note.trim() || goal.name,
    goalId: id,
  };
  if (paid > 0) move(walletId, -paid, expense.id);

  // The goal ends first, so its money is there for the expense.
  const ended = archiveGoal({ ...ledger, records: [...ledger.records, ...records] }, id, date);
  const saved = saveRecord(ended, expense);
  return { ...saved, goalMoves: [...saved.goalMoves, ...moves] };
}
