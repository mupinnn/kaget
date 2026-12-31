import type { Goal, GoalMove, Ledger, Split } from "./ledger";
import type { DateKey } from "./month";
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
