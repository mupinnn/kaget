import { activeWallets, type LedgerRecord } from "@kaget/core/ledger";
import { formatTyped, moneyToText, parseMoney } from "@kaget/core/money";
import { newId } from "@kaget/core/setup";
import { AmountKeypad } from "@kaget/ui/amount-keypad";
import { Card } from "@kaget/ui/card";
import { DateField } from "@kaget/ui/date-field";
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

/** The keypad on a phone, where it saves opening the keyboard. A normal field everywhere else. */
export function AmountInput({ draft, hint, error }: AmountInputProps) {
  const mobile = useIsMobile();
  const { currency, decimals } = useMoney();

  if (mobile) {
    return (
      <AmountKeypad
        value={draft.text}
        onChange={draft.setText}
        amount={formatTyped(draft.text, currency)}
        decimals={decimals}
        hint={typeof hint === "string" ? hint : undefined}
        error={error}
      />
    );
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

export function FieldCard({ children }: { children: ReactNode }) {
  return <Card className="gap-14 md:p-0">{children}</Card>;
}

/** Note and date, at the end of every record form. */
export function NoteAndDate({ draft, noteHelp }: { draft: RecordDraft; noteHelp?: string }) {
  const today = useToday();
  return (
    <FieldCard>
      <TextField
        label="Note, optional"
        help={noteHelp}
        maxLength={MAX_NOTE_LENGTH}
        value={draft.note}
        onChange={(event) => draft.setNote(event.target.value)}
      />
      <DateField
        label="Date"
        today={today}
        max={today}
        value={draft.date}
        // Every record has a date, so there is no way to clear it.
        onValueChange={(value) => value && draft.setDate(value)}
      />
    </FieldCard>
  );
}
