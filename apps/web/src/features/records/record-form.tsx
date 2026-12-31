import type { LedgerRecord } from "@kaget/core/ledger";
import { SegmentedControl } from "@kaget/ui/segmented-control";
import { useState } from "react";
import { useLedger } from "../../data/queries";
import { type FormRecordType, useForms } from "../../lib/forms";
import { ExpenseForm } from "./expense-form";
import { IncomeForm } from "./income-form";
import { useRecordDraft } from "./record-draft";
import { TransferForm } from "./transfer-form";

const types: { value: FormRecordType; label: string }[] = [
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
];

export function RecordForm() {
  const { search, close } = useForms();
  const ledger = useLedger();
  // The form starts from the record as it was when it opened.
  const [record] = useState(() => ledger.records.find(({ id }) => id === search.id));

  if (search.id && !record) return <p>This record no longer exists.</p>;
  return (
    <>
      {record ? <EditRecord record={record} onSaved={close} /> : <NewRecord onSaved={close} />}
      <p className="text-center text-caption text-muted max-md:hidden">Enter saves · Esc closes</p>
    </>
  );
}

function NewRecord({ onSaved }: { onSaved: () => void }) {
  const { search } = useForms();
  const draft = useRecordDraft();
  const [type, setType] = useState<FormRecordType>(search.type ?? "expense");
  const props = { draft, onSaved };

  return (
    <>
      <SegmentedControl
        label="Type"
        className="shrink-0 md:bg-ground"
        options={types}
        value={type}
        onValueChange={(details) => setType(details.value)}
      />
      {type === "expense" && <ExpenseForm {...props} />}
      {type === "income" && <IncomeForm {...props} />}
      {type === "transfer" && <TransferForm {...props} />}
    </>
  );
}

function EditRecord({ record, onSaved }: { record: LedgerRecord; onSaved: () => void }) {
  const props = { draft: useRecordDraft(record), onSaved };
  switch (record.type) {
    case "expense":
      return <ExpenseForm {...props} record={record} />;
    case "income":
      return <IncomeForm {...props} record={record} />;
    case "transfer":
      return <TransferForm {...props} record={record} />;
    case "adjustment":
      return <p>To change this, correct the wallet’s balance again.</p>;
  }
}
