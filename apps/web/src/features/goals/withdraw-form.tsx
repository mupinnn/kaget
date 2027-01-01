import { walletName } from "@kaget/core/describe";
import { withdraw, withdrawPlan } from "@kaget/core/goals";
import { activeWallets, type Goal, goalStatus, walletBalance } from "@kaget/core/ledger";
import { currencies, moneyToText, parseMoney } from "@kaget/core/money";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { Notice } from "@kaget/ui/notice";
import { useState } from "react";
import { Facts } from "../../components/facts";
import { Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { joinNames } from "../../lib/text";
import { useToday } from "../../lib/today";

export function WithdrawForm() {
  const { search, close } = useForms();
  const goal = useLedger().goals.find((row) => row.id === search.id && !row.archivedAt);
  return goal ? (
    <Withdraw goal={goal} onDone={close} onCancel={close} />
  ) : (
    <p>This goal no longer exists.</p>
  );
}

export type WithdrawProps = {
  goal: Goal;
  /** What an expense is missing. Everything if left out. */
  needed?: number;
  /** The wallet that needs it. */
  to?: string;
  onDone: () => void;
  onCancel: () => void;
};

export function Withdraw({ goal, needed, to: wantedWallet, onDone, onCancel }: WithdrawProps) {
  const ledger = useLedger();
  const today = useToday();
  const { currency, formatOpen } = useMoney();
  const save = useChange();
  const { held, wallets: heldIn } = goalStatus(ledger, goal);
  const wallets = activeWallets(ledger);

  const start = needed && Math.min(needed, held);
  const [choice, setChoice] = useState(start ? "custom" : "all");
  const [text, setText] = useState(start ? moneyToText(start, currency) : "");
  const [to, setTo] = useState(wantedWallet ?? [...heldIn.keys()][0] ?? wallets[0]?.id ?? "");

  const { step } = currencies[currency];
  const quick = [step * 10, step * 25].filter((amount) => amount < held);
  const custom = choice === "custom";
  const amount = custom ? parseMoney(text, currency) : choice === "all" ? held : Number(choice);
  const valid = amount > 0 && amount <= held;

  const plan = valid ? withdrawPlan(ledger, goal, amount, to) : [];
  const taken = (id: string) => plan.find((take) => take.walletId === id)?.amount ?? 0;
  const moves = plan.filter((take) => take.walletId !== to);
  const target = walletName(ledger, to);

  return (
    <Form
      variant="outline"
      sideBySide
      submit={valid ? `Withdraw ${formatOpen(amount)}` : "Withdraw"}
      disabled={!valid}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate((current) => withdraw(current, goal.id, { amount, to, date: today }), {
          onSuccess: onDone,
        })
      }
      before={
        <Button variant="dark" onClick={onCancel}>
          Keep saving
        </Button>
      }
    >
      <ChoiceChips
        raised
        label={`Amount, up to ${formatOpen(held)}`}
        options={[
          ...quick.map((value) => ({ value: String(value), label: formatOpen(value) })),
          { value: "all", label: "All" },
          { value: "custom", label: "Custom" },
        ]}
        value={choice}
        onValueChange={(details) => setChoice(details.value)}
      />
      {custom && (
        <MoneyField
          label="Custom amount"
          value={text}
          className="max-md:h-button max-md:rounded-field max-md:bg-surface"
          onChange={setText}
          error={amount > held && `Only ${formatOpen(held)} is in this goal`}
        />
      )}
      <ChoiceChips
        raised
        label="Send to"
        options={wallets.map(({ id, name }) => ({ value: id, label: name }))}
        value={to}
        onValueChange={(details) => setTo(details.value)}
      />
      <Facts
        rows={[
          ...[...heldIn.keys()].map((id): [string, string] => [
            `Goal money in ${walletName(ledger, id)}`,
            formatOpen(-taken(id)),
          ]),
          [
            `Free in ${target} after`,
            formatOpen(walletBalance(ledger, to).free + (valid ? amount : 0)),
          ],
          [
            "Goal progress after",
            `${formatOpen(held - (valid ? amount : 0))} of ${formatOpen(goal.target)}`,
          ],
        ]}
      />
      {!valid ? (
        <p className="text-caption text-muted">Enter an amount to see where it goes.</p>
      ) : moves.length > 0 ? (
        <Notice>
          Move{" "}
          {joinNames(
            moves.map(
              (take) => `${formatOpen(take.amount)} from ${walletName(ledger, take.walletId)}`,
            ),
          )}{" "}
          to {target} in real life. We record it as a transfer.
        </Notice>
      ) : (
        <p className="text-caption text-muted">
          No transfer needed. This money is already in {target}.
        </p>
      )}
    </Form>
  );
}
