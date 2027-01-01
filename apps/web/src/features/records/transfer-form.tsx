import { walletName } from "@kaget/core/describe";
import { type Transfer, walletBalance } from "@kaget/core/ledger";
import { moneyToText, parseMoney } from "@kaget/core/money";
import { removeRecord, saveRecord } from "@kaget/core/records";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { useMemo, useState } from "react";
import { FieldCard, Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";
import type { RecordTypeFormProps } from "./income-form";
import { AmountInput, NoteField, RecordDate, RecordKeypad, useWalletOptions } from "./record-draft";

export function TransferForm({ draft, record, onSaved }: RecordTypeFormProps<Transfer>) {
  const ledger = useLedger();
  const save = useChange();
  const { currency, formatOpen } = useMoney();
  const wallets = useWalletOptions();
  const [from, setFrom] = useState(record?.walletId ?? wallets[0]?.value ?? "");
  const [to, setTo] = useState(record?.toWalletId ?? wallets[1]?.value ?? "");
  const [feeText, setFeeText] = useState(record?.fee ? moneyToText(record.fee, currency) : "");

  // An edited transfer gives its own money back first.
  const without = useMemo(
    () => (record ? removeRecord(ledger, record.id) : ledger),
    [ledger, record],
  );
  const fee = parseMoney(feeText, currency);
  const free = walletBalance(without, from).free;
  const leaves = draft.amount + fee;
  const error =
    wallets.length < 2
      ? "Add another wallet to transfer to"
      : from === to
        ? "Pick two different wallets"
        : draft.amount > 0 &&
          leaves > free &&
          `Only ${formatOpen(free)} is free. The rest is reserved or locked`;

  return (
    <Form
      variant="dark"
      keypad={<RecordKeypad draft={draft} />}
      submit={record ? "Save changes" : "Save transfer"}
      disabled={draft.amount <= 0 || Boolean(error)}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate(
          (current) =>
            saveRecord(current, {
              ...draft.base(),
              type: "transfer",
              walletId: from,
              toWalletId: to,
              fee,
            }),
          { onSuccess: () => onSaved({ what: "Transfer", walletId: to, amount: draft.amount }) },
        )
      }
    >
      <AmountInput
        draft={draft}
        error={error}
        hint={`${formatOpen(leaves)} leaves ${walletName(ledger, from)} · ${formatOpen(draft.amount)} arrives`}
      />
      <FieldCard>
        <ChoiceChips
          label="From"
          options={wallets}
          value={from}
          onValueChange={(details) => setFrom(details.value)}
        />
      </FieldCard>
      <FieldCard>
        <ChoiceChips
          label="To"
          options={wallets}
          value={to}
          onValueChange={(details) => setTo(details.value)}
        />
      </FieldCard>
      <FieldCard className="max-md:py-6 max-md:pr-8">
        <MoneyField
          inline
          label="Transfer fee"
          className="max-md:w-[120px] max-md:text-right"
          value={feeText}
          onChange={setFeeText}
        />
      </FieldCard>
      <NoteField draft={draft} />
      <RecordDate draft={draft} />
    </Form>
  );
}
