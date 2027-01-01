import { activeWallets, type LedgerRecord } from "@kaget/core/ledger";
import { formatTyped, moneyToText, parseMoney } from "@kaget/core/money";
import { newId } from "@kaget/core/setup";
import { AmountDisplay } from "@kaget/ui/amount-display";
import { AmountKeypad } from "@kaget/ui/amount-keypad";
import { DateField } from "@kaget/ui/date-field";
import { DialogHeaderEnd } from "@kaget/ui/dialog";
import { ErrorMessage } from "@kaget/ui/error-message";
import { TextField } from "@kaget/ui/text-field";
import { type ReactNode, useState } from "react";
import { MoneyField } from "../../components/form";
import { useLedger } from "../../data/queries";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";

export const MAX_NOTE_LENGTH = 80;

/** What every record type has. Kept when the user switches between types. */
export function useRecordDraft(record?: LedgerRecord) {
  const today = useToday();
  const { currency } = useMoney();
  const [id] = useState(() => record?.id ?? newId());
  const [text, setText] = useState(record ? moneyToText(record.amount, currency) : "");
  const [date, setDate] = useState(record?.date ?? today);
  const [note, setNote] = useState(record?.note ?? "");

  return {
    text,
    setText,
    date,
    setDate,
    note,
    setNote,
    amount: parseMoney(text, currency),
    /** The shared part of the record to save. */
    base: () => ({
      id,
      date,
      // Edited records keep their place among those of the same day.
      createdAt: record?.createdAt ?? Date.now(),
      amount: parseMoney(text, currency),
      note: note.trim(),
    }),
  };
}

export type RecordDraft = ReturnType<typeof useRecordDraft>;

/** Chips to pick a wallet from. An edited record may still use a deleted one. */
export function useWalletOptions() {
  return activeWallets(useLedger()).map(({ id, name }) => ({ value: id, label: name }));
}

export type AmountInputProps = {
  draft: RecordDraft;
  /** What happens after saving. */
  hint?: ReactNode;
  /** Why this amount can't be saved. */
  error?: string | false;
};

/** A normal field, or on a phone only the amount: it is typed with RecordKeypad. */
export function AmountInput({ draft, hint, error }: AmountInputProps) {
  const mobile = useIsMobile();
  const { currency } = useMoney();

  if (mobile) {
    return <AmountDisplay amount={formatTyped(draft.text, currency)} hint={hint} error={error} />;
  }
  return (
    <div>
      <MoneyField
        label="Amount"
        value={draft.text}
        onChange={(value) => draft.setText(value.replaceAll(/[^\d.]/g, ""))}
        className="h-[72px] text-center font-display text-display-md"
      />
      <div className="mt-6 min-h-20 text-center text-caption text-muted">
        {error ? (
          <ErrorMessage role="alert" className="justify-center">
            {error}
          </ErrorMessage>
        ) : (
          hint
        )}
      </div>
    </div>
  );
}

/** For the `keypad` of a Form. Saves opening the phone's own keyboard over the form. */
export function RecordKeypad({ draft }: { draft: RecordDraft }) {
  const { decimals } = useMoney();
  if (!useIsMobile()) return null;
  return <AmountKeypad value={draft.text} onChange={draft.setText} decimals={decimals} />;
}

/** The note, with an optional button beside it. */
export function NoteField({ draft, action }: { draft: RecordDraft; action?: ReactNode }) {
  return (
    <div className="flex gap-8">
      <TextField
        variant="standalone"
        label="Note"
        placeholder="Add a note"
        maxLength={MAX_NOTE_LENGTH}
        value={draft.note}
        onChange={(event) => draft.setNote(event.target.value)}
        className="md:bg-ground"
      />
      {action}
    </div>
  );
}

/** In the header on a phone, a normal field everywhere else. */
export function RecordDate({ draft }: { draft: RecordDraft }) {
  const mobile = useIsMobile();
  const today = useToday();
  const props = { label: "Date", max: today, value: draft.date, onValueChange: draft.setDate };

  return mobile ? (
    <DialogHeaderEnd>
      <DateField variant="pill" className="w-[116px]" {...props} />
    </DialogHeaderEnd>
  ) : (
    <DateField {...props} />
  );
}
