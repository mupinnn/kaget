import { Refusal } from "@kaget/core/rules";
import { useLedger } from "../data/queries";
import { useMoney } from "./money";

/** Says why a change was not saved and what to do about it. */
export function useExplain(): (error: Error | null) => string | undefined {
  const { wallets } = useLedger();
  const { formatOpen } = useMoney();
  const walletName = (id: string) => wallets.find((wallet) => wallet.id === id)?.name ?? "a wallet";

  return (error) => {
    if (!error) return undefined;
    if (!(error instanceof Refusal)) return "That could not be saved. Try again.";
    const { reason } = error;
    switch (reason.code) {
      case "reserved":
        return `Budgets and goals need ${formatOpen(reason.short)} of this money in ${walletName(reason.walletId)}. Release that much first.`;
      case "deleted-wallet":
        return `${walletName(reason.walletId)} was deleted, so its records can’t change.`;
      case "in-use":
        return `${walletName(reason.walletId)} still holds budget or goal money. Move or release it first.`;
      case "currency-locked":
        return "The currency is locked once you have records.";
      case "invalid":
        return reason.message;
    }
  };
}
