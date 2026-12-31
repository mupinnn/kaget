import { walletName } from "@kaget/core/describe";
import type { Income } from "@kaget/core/ledger";
import { addIncomeSource, saveRecord } from "@kaget/core/records";
import { MAX_NAME_LENGTH } from "@kaget/core/setup";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { TextField } from "@kaget/ui/text-field";
import { useState } from "react";
import { Form } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import {
  AmountInput,
  FieldCard,
  NoteAndDate,
  type RecordDraft,
  useWalletOptions,
} from "./record-draft";

export type RecordTypeFormProps<T> = {
  draft: RecordDraft;
  /** The record being edited. */
  record?: T;
  /** Told which wallet got money, if any. */
  onSaved: (receivedIn?: string) => void;
};

export function IncomeForm({ draft, record, onSaved }: RecordTypeFormProps<Income>) {
  const ledger = useLedger();
  const save = useChange();
  const wallets = useWalletOptions();
  const sources = ledger.settings?.incomeSources ?? [];
  const [walletId, setWalletId] = useState(record?.walletId ?? wallets[0]?.value ?? "");
  const [source, setSource] = useState(record?.source ?? sources[0] ?? "Other");

  return (
    <Form
      submit={record ? "Save changes" : "Save income"}
      disabled={draft.amount <= 0 || !walletId}
      pending={save.isPending}
      error={save.error}
      onSubmit={() =>
        save.mutate(
          (current) => saveRecord(current, { ...draft.base(), type: "income", walletId, source }),
          { onSuccess: () => onSaved(walletId) },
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
        <ChoiceChips
          label="Source"
          // The source of an old record may be gone from the list.
          options={[...new Set([...sources, source])].map((name) => ({ value: name, label: name }))}
          value={source}
          onValueChange={(details) => setSource(details.value)}
        />
        <AddSource onAdded={setSource} />
      </FieldCard>
      <NoteAndDate draft={draft} />
    </Form>
  );
}

function AddSource({ onAdded }: { onAdded: (name: string) => void }) {
  const save = useChange();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");

  const add = () => {
    if (!name.trim()) return;
    save.mutate((current) => addIncomeSource(current, name), {
      onSuccess: () => {
        onAdded(name.trim());
        setName("");
        setOpen(false);
      },
    });
  };

  if (!open) {
    return (
      <Button variant="add" onClick={() => setOpen(true)}>
        + Add income source
      </Button>
    );
  }
  return (
    <div className="flex items-end gap-8">
      <TextField
        autoFocus
        label="New income source"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChange={(event) => setName(event.target.value)}
        onKeyDown={(event) => {
          if (event.key !== "Enter") return;
          // Adds the source instead of saving the income.
          event.preventDefault();
          add();
        }}
      />
      <Button variant="add" className="w-auto" disabled={!name.trim()} onClick={add}>
        Add
      </Button>
    </div>
  );
}
