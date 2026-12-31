import { walletName } from "@kaget/core/describe";
import { budgetsIn, type Expense, sum, walletBalance } from "@kaget/core/ledger";
import { moneyToText, parseMoney } from "@kaget/core/money";
import { monthOf } from "@kaget/core/month";
import { removeRecord, saveRecord } from "@kaget/core/records";
import { budgetShare, checkExpense, type ExpenseCheck } from "@kaget/core/rules";
import { newId } from "@kaget/core/setup";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { IconButton } from "@kaget/ui/icon-button";
import { CloseIcon } from "@kaget/ui/icons";
import { SelectField } from "@kaget/ui/select-field";
import { TextField } from "@kaget/ui/text-field";
import { useMemo, useState } from "react";
import { Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { joinNames } from "../../lib/text";
import { AskAboutExpense } from "./ask-about-expense";
import {
  MAX_NOTE_LENGTH,
  NoteField,
  RecordDate,
  useRecordDraft,
  useWalletOptions,
} from "./record-draft";

const NONE = "none";

/** One payment for several things, each with its own budget. */
export function SplitForm() {
  const ledger = useLedger();
  const save = useChange();
  const { search, close } = useForms();
  const { currency, formatOpen } = useMoney();
  const wallets = useWalletOptions();
  const mobile = useIsMobile();

  // The form starts from the record as it was when it opened.
  const [record] = useState(() =>
    ledger.records.find((row): row is Expense => row.id === search.id && row.type === "expense"),
  );
  const draft = useRecordDraft(record);
  const budgets = budgetsIn(ledger, monthOf(draft.date, ledger.settings?.monthStarts ?? []));
  const newItem = () => ({ id: newId(), name: "", amount: "", budget: budgets[0]?.id ?? NONE });

  const [place, setPlace] = useState(record?.place ?? "");
  const [walletId, setWalletId] = useState(record?.walletId ?? wallets[0]?.value ?? "");
  const [items, setItems] = useState(
    () =>
      record?.items?.map((item) => ({
        id: item.id,
        name: item.name,
        amount: moneyToText(item.amount, currency),
        budget: item.budgetId ?? NONE,
      })) ?? [newItem(), newItem()],
  );
  // The question the user is answering. Kept as it was asked, because a withdrawal changes the ledger.
  const [asked, setAsked] = useState<ExpenseCheck>();

  const edit = (id: string, change: Partial<(typeof items)[number]>) =>
    setItems(items.map((item) => (item.id === id ? { ...item, ...change } : item)));

  // Budgets of old items may be gone from this month.
  const used = new Set(items.map((item) => item.budget));
  const options = [
    ...ledger.budgets.filter((budget) => budgets.includes(budget) || used.has(budget.id)),
    { id: NONE, name: "No budget" },
  ].map(({ id, name }) => ({ value: id, label: name }));

  // Rows without an amount are ignored.
  const lines = items
    .map((item) => ({ ...item, amount: parseMoney(item.amount, currency) }))
    .filter((item) => item.amount > 0);
  const total = sum(lines.map((line) => line.amount));
  const expense = (): Expense => ({
    ...draft.base(),
    type: "expense",
    walletId,
    amount: total,
    place: place.trim() || undefined,
    items: lines.map(({ id, name, amount, budget }) => ({
      id,
      name: name.trim(),
      amount,
      budgetId: budget === NONE ? undefined : budget,
    })),
  });

  // An edited expense gives its own money back first.
  const without = useMemo(
    () => (record ? removeRecord(ledger, record.id) : ledger),
    [ledger, record],
  );
  const check: ExpenseCheck =
    total > 0 ? checkExpense(without, expense()) : { status: "ok", over: 0 };
  const wallet = walletName(ledger, walletId);

  const groups = options
    .map(({ value, label }) => {
      const amount = sum(lines.filter((line) => line.budget === value).map((line) => line.amount));
      const share = budgetShare(without, value, walletId, draft.date);
      return { value, label, amount, left: Math.max(0, share.setAside - share.spent) };
    })
    .filter((group) => group.amount > 0);
  const over = groups.filter((group) => group.value !== NONE && group.amount > group.left);
  const warning =
    check.status === "cover"
      ? `Not enough free money in ${wallet}. You choose which budget to use next.`
      : check.status === "blocked"
        ? `More than ${wallet} can pay without your goals.`
        : over.length > 0
          ? `${joinNames(over.map((group) => group.label))} over budget in ${wallet}. The rest comes from free money.`
          : undefined;

  const submit = (coverFrom?: string[]) =>
    save.mutate((current) => saveRecord(current, expense(), coverFrom), { onSuccess: close });

  const question = asked && asked.status !== "ok" && (
    <AskAboutExpense
      asked={asked}
      amount={total}
      walletId={walletId}
      why={`${formatOpen(total)} for ${lines.length} items. ${wallet} has ${formatOpen(walletBalance(without, walletId).free)} free.`}
      pending={save.isPending}
      error={save.error}
      onSave={submit}
      onBack={() => setAsked(undefined)}
    />
  );
  // On a phone the expense stays visible behind the sheet.
  if (question && !(mobile && asked.status === "blocked")) return question;

  return (
    <>
      <Form
        submit={record ? "Save changes" : "Save expense"}
        disabled={total <= 0 || !walletId}
        pending={save.isPending}
        error={save.error}
        onSubmit={() => (check.status === "ok" ? submit() : setAsked(check))}
      >
        <TextField
          variant="standalone"
          label="Where you paid"
          placeholder="Where you paid"
          maxLength={MAX_NOTE_LENGTH}
          value={place}
          onChange={(event) => setPlace(event.target.value)}
          className="text-input md:bg-ground"
        />
        <ChoiceChips
          raised
          label="Paid with, one payment"
          options={wallets}
          value={walletId}
          onValueChange={(details) => setWalletId(details.value)}
        />
        <div className="flex flex-col gap-8">
          {items.map((item, index) => (
            <fieldset
              key={item.id}
              className="flex flex-col gap-4 rounded-pill bg-surface px-10 py-8 md:border md:border-divider"
            >
              <legend className="sr-only">Item {index + 1}</legend>
              <div className="flex items-center gap-8">
                <TextField
                  hideLabel
                  label="Item"
                  placeholder="Item"
                  maxLength={MAX_NOTE_LENGTH}
                  value={item.name}
                  onChange={(event) => edit(item.id, { name: event.target.value })}
                  className="bg-transparent px-4"
                />
                <div className="w-[120px] shrink-0">
                  <MoneyField
                    hideLabel
                    label="Amount"
                    placeholder={formatOpen(0)}
                    value={item.amount}
                    onChange={(amount) => edit(item.id, { amount })}
                    className="text-right"
                  />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <SelectField
                  compact
                  label="Budget"
                  options={options}
                  value={item.budget}
                  onValueChange={(details) => edit(item.id, { budget: details.value })}
                />
                <IconButton
                  label={`Remove item ${index + 1}`}
                  className="bg-transparent text-muted disabled:bg-transparent"
                  disabled={items.length === 1}
                  onClick={() => setItems(items.filter(({ id }) => id !== item.id))}
                >
                  <CloseIcon width="16" height="16" />
                </IconButton>
              </div>
            </fieldset>
          ))}
          <Button variant="add" onClick={() => setItems([...items, newItem()])}>
            + Add item
          </Button>
        </div>
        <NoteField draft={draft} />
        <RecordDate draft={draft} />
        <div className="flex flex-col gap-2 rounded-card bg-panel px-[18px] py-12 text-on-panel">
          <div className="flex items-baseline justify-between gap-12">
            <span>
              {lines.length} {lines.length === 1 ? "item" : "items"}
            </span>
            <output className="font-display text-figure-md">
              {formatOpen(total, { cents: "always" })}
            </output>
          </div>
          <p className="text-caption text-on-ink-muted">
            {groups.map((group) => `${group.label} ${formatOpen(group.amount)}`).join(" · ")}
          </p>
          {warning && (
            <p role="status" className="text-caption text-[#ffc870]">
              {warning}
            </p>
          )}
        </div>
      </Form>
      {question}
    </>
  );
}
