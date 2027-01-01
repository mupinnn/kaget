import type { LedgerRecord } from "@kaget/core/ledger";
import { SegmentedControl } from "@kaget/ui/segmented-control";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { ledgerQuery, useLedger } from "../../data/queries";
import { type FormRecordType, useForms } from "../../lib/forms";
import { useMonth } from "../../lib/today";
import { FillGap, fillsFrom } from "../month-start/fill-gap";
import { ExpenseForm } from "./expense-form";
import { IncomeForm, type Received } from "./income-form";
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
  const queryClient = useQueryClient();
  const { month } = useMonth();
  // The form starts from the record as it was when it opened.
  const [record] = useState(() => ledger.records.find(({ id }) => id === search.id));

  // Set after saving, when that wallet can now close gaps of this month.
  const [received, setReceived] = useState<Received>();
  const saved = (money?: Received) => {
    const latest = queryClient.getQueryData(ledgerQuery.queryKey) ?? ledger;
    if (money && fillsFrom(latest, month, money.walletId).length > 0) setReceived(money);
    else close();
  };

  if (received) return <FillGap received={received} onDone={close} />;
  if (search.id && !record) return <p>This record no longer exists.</p>;
  return (
    <>
      {record ? <EditRecord record={record} onSaved={saved} /> : <NewRecord onSaved={saved} />}
      <p className="text-center text-caption text-muted max-md:hidden">Enter saves · Esc closes</p>
    </>
  );
}

function NewRecord({ onSaved }: { onSaved: (received?: Received) => void }) {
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

function EditRecord({
  record,
  onSaved,
}: {
  record: LedgerRecord;
  onSaved: (received?: Received) => void;
}) {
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
