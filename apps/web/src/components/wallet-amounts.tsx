import { activeWallets, type Split, sum } from "@kaget/core/ledger";
import { currencies, moneyToText, parseMoney } from "@kaget/core/money";
import { AmountStepper } from "@kaget/ui/amount-stepper";
import { List } from "@kaget/ui/list-row";
import { useState } from "react";
import { useLedger } from "../data/queries";
import { currencyFieldProps, useMoney } from "../lib/money";
import { Section } from "./section";

export type AmountLimits = {
  /** What can't be taken back. */
  min?: number;
  max: number;
};

/** The amounts typed for each wallet, kept within what the wallet allows. */
export function useWalletAmounts(initial: Split, limits: (walletId: string) => AmountLimits) {
  const wallets = activeWallets(useLedger());
  const { currency } = useMoney();
  const [texts, setTexts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      Object.entries(initial).map(([id, amount]) => [id, moneyToText(amount, currency)]),
    ),
  );
  const amounts: Split = Object.fromEntries(
    wallets.map(({ id }) => {
      const { min = 0, max } = limits(id);
      return [id, Math.max(min, Math.min(max, parseMoney(texts[id] ?? "", currency)))];
    }),
  );

  return {
    amounts,
    total: sum(Object.values(amounts)),
    /** For `WalletAmounts`. */
    field: {
      wallets,
      amounts,
      limits,
      texts,
      onChange: (id: string, text: string) => setTexts((current) => ({ ...current, [id]: text })),
    },
  };
}

export type WalletAmountsProps = ReturnType<typeof useWalletAmounts>["field"] & {
  /** Free money left in a wallet with these amounts. */
  freeAfter: (walletId: string) => number;
};

/** "Take from": how much each wallet gives to a budget or goal. */
export function WalletAmounts({ wallets, limits, texts, onChange, freeAfter }: WalletAmountsProps) {
  const { currency, formatOpen } = useMoney();
  const { step } = currencies[currency];
  const toNumber = (amount: number) => Number(moneyToText(amount, currency));

  return (
    <Section
      title="Take from"
      action={
        <span className="text-label font-normal text-muted">Steps of {formatOpen(step)}</span>
      }
    >
      <List className="max-md:flex max-md:flex-col max-md:gap-12 max-md:divide-y-0 max-md:bg-transparent max-md:p-0 md:px-0">
        {wallets.map((wallet) => {
          const { min = 0, max } = limits(wallet.id);
          return (
            <AmountStepper
              key={wallet.id}
              className="max-md:rounded-card max-md:bg-surface max-md:px-14 max-md:py-12"
              placeholder={formatOpen(0)}
              label={wallet.name}
              hint={`${formatOpen(freeAfter(wallet.id))} free`}
              {...currencyFieldProps(currency)}
              step={toNumber(step)}
              min={toNumber(min)}
              max={toNumber(max)}
              value={texts[wallet.id] ?? ""}
              onValueChange={(details) => onChange(wallet.id, details.value)}
            />
          );
        })}
      </List>
    </Section>
  );
}
