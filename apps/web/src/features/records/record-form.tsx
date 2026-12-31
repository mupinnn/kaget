import { SegmentedControl } from "@kaget/ui/segmented-control";
import { useState } from "react";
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
  const draft = useRecordDraft();
  const [type, setType] = useState<FormRecordType>(search.type ?? "expense");
  const props = { draft, onSaved: close };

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
      <p className="text-center text-caption text-muted max-md:hidden">Enter saves · Esc closes</p>
    </>
  );
}
