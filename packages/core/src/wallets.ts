import type { Ledger, Split, Wallet, WalletType } from "./ledger";
import { walletBalance } from "./ledger";
import type { DateKey } from "./month";
import { Refusal } from "./rules";
import { newId, nextOrder } from "./setup";

export const walletTypes: Record<WalletType, string> = {
  bank: "Bank",
  cash: "Cash",
  ewallet: "E-wallet",
};

export function addWallet(
  ledger: Ledger,
  input: { name: string; type: WalletType; opening: number },
): Ledger {
  const wallet: Wallet = {
    id: newId(),
    name: input.name.trim(),
    type: input.type,
    opening: input.opening,
    order: nextOrder(ledger.wallets),
  };
  return { ...ledger, wallets: [...ledger.wallets, wallet] };
}

/** Saves a corrected balance as an adjustment record, so the history still adds up. */
export function editWallet(
  ledger: Ledger,
  id: string,
  input: { name: string; type: WalletType; balance: number },
  today: DateKey,
): Ledger {
  const difference = input.balance - walletBalance(ledger, id).balance;
  return {
    ...ledger,
    wallets: ledger.wallets.map((wallet) =>
      wallet.id === id ? { ...wallet, name: input.name.trim(), type: input.type } : wallet,
    ),
    records:
      difference === 0
        ? ledger.records
        : [
            ...ledger.records,
            {
              id: newId(),
              type: "adjustment",
              date: today,
              createdAt: Date.now(),
              walletId: id,
              amount: difference,
              note: "",
            },
          ],
  };
}

function without(split: Split | undefined, walletId: string): Split | undefined {
  if (!split || !(walletId in split)) return split;
  const { [walletId]: _, ...rest } = split;
  return Object.keys(rest).length > 0 ? rest : undefined;
}

/** Hides a wallet. Its free money leaves the total, and old records keep its name. */
export function deleteWallet(ledger: Ledger, id: string, today: DateKey): Ledger {
  const { budgeted, locked } = walletBalance(ledger, id);
  if (budgeted > 0 || locked > 0) throw new Refusal({ code: "in-use", walletId: id });

  return {
    ...ledger,
    wallets: ledger.wallets.map((wallet) =>
      wallet.id === id ? { ...wallet, deletedAt: today } : wallet,
    ),
    // It can't fund anything next month either.
    budgets: ledger.budgets.map((budget) =>
      budget.split && id in budget.split ? { ...budget, split: without(budget.split, id) } : budget,
    ),
    goals: ledger.goals.map((goal) =>
      goal.monthly && id in goal.monthly ? { ...goal, monthly: without(goal.monthly, id) } : goal,
    ),
  };
}
