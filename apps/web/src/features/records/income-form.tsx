import { walletName } from "@kaget/core/describe";
import type { Income } from "@kaget/core/ledger";
import { saveRecord } from "@kaget/core/records";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { useState } from "react";
import { FieldCard, Form } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { AddIncomeSource } from "./add-income-source";
import {
  AmountInput,
  NoteField,
  RecordDate,
  type RecordDraft,
  RecordKeypad,
  useWalletOptions,
} from "./record-draft";

export type RecordTypeFormProps<T> = {
  draft: RecordDraft;
  /** The record being edited. */
  record?: T;
  /** Told where money arrived, if it did. */
  onSaved: (received?: Received) => void;
};

export type Received = { what: "Income" | "Transfer"; walletId: string; amount: number };

export function IncomeForm({ draft, record, onSaved }: RecordTypeFormProps<Income>) {
  const ledger = useLedger();
  const save = useChange();
  const wallets = useWalletOptions();
  const sources = ledger.settings?.incomeSources ?? [];
  const [walletId, setWalletId] = useState(record?.walletId ?? wallets[0]?.value ?? "");
  const [source, setSource] = useState(record?.source ?? sources[0] ?? "Other");

  return (
    <Form
      variant="dark"
      keypad={<RecordKeypad draft={draft} />}
      submit={record ? "Save changes" : "Save income"}
      disabled={draft.amount <= 0 || !walletId}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate(
          (current) => saveRecord(current, { ...draft.base(), type: "income", walletId, source }),
          { onSuccess: () => onSaved({ what: "Income", walletId, amount: draft.amount }) },
        )
      }
    >
      <AmountInput
        draft={draft}
        hint={walletId && `Adds to free money in ${walletName(ledger, walletId)}`}
      />
      <FieldCard>
        <ChoiceChips
          label="Into wallet"
          options={wallets}
          value={walletId}
          onValueChange={(details) => setWalletId(details.value)}
        />
      </FieldCard>
      <FieldCard>
        <ChoiceChips
          label="Source"
          // The source of an old record may be gone from the list.
          options={[...new Set([...sources, source])].map((name) => ({ value: name, label: name }))}
          value={source}
          onValueChange={(details) => setSource(details.value)}
        />
      </FieldCard>
      <AddIncomeSource onAdded={setSource} />
      <NoteField draft={draft} />
      <RecordDate draft={draft} />
    </Form>
  );
}
