import { byNewest, walletName } from "@kaget/core/describe";
import {
  type Budget,
  budgetsIn,
  type Expense,
  type Ledger,
  reservedIn,
  walletBalance,
} from "@kaget/core/ledger";
import { monthOf } from "@kaget/core/month";
import { removeRecord, saveRecord } from "@kaget/core/records";
import { budgetShare, checkExpense, type ExpenseCheck } from "@kaget/core/rules";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { Notice } from "@kaget/ui/notice";
import { useMemo, useState } from "react";
import { FieldCard, Form } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { AskAboutExpense } from "./ask-about-expense";
import type { RecordTypeFormProps } from "./income-form";
import { AmountInput, NoteField, RecordDate, RecordKeypad, useWalletOptions } from "./record-draft";

const NONE = "none";

/** The budget used last, because people often record the same kind of thing. */
function usualBudget(ledger: Ledger, budgets: Budget[]): string {
  const last = ledger.records
    .filter((record) => record.type === "expense")
    .sort(byNewest)
    .find((record) => budgets.some(({ id }) => id === record.budgetId));
  return last?.budgetId ?? budgets[0]?.id ?? NONE;
}

/** The wallet where a budget has the most left. */
function bestWallet(ledger: Ledger, budgetId: string, walletIds: string[]): string {
  const left = (walletId: string) =>
    budgetId === NONE
      ? walletBalance(ledger, walletId).free
      : reservedIn(ledger, budgetId, walletId).reduce((sum, { amount }) => sum + amount, 0);
  return walletIds.reduce((best, id) => (left(id) > left(best) ? id : best), walletIds[0] ?? "");
}

export function ExpenseForm({ draft, record, onSaved }: RecordTypeFormProps<Expense>) {
  const ledger = useLedger();
  const save = useChange();
  const { search, open } = useForms();
  const mobile = useIsMobile();
  const { formatOpen } = useMoney();
  const wallets = useWalletOptions();
  const month = monthOf(draft.date, ledger.settings?.monthStarts ?? []);
  const budgets = budgetsIn(ledger, month);

  const [chosenBudget, setBudget] = useState(
    () => record?.budgetId ?? (record ? NONE : (search.budget ?? usualBudget(ledger, budgets))),
  );
  // Another date can mean another month, without this budget.
  const known = budgets.some(({ id }) => id === chosenBudget) || chosenBudget === record?.budgetId;
  const budgetId = known ? chosenBudget : NONE;
  const [chosenWallet, setWallet] = useState(record?.walletId);
  // The question the user is answering. Kept as it was asked, because a withdrawal changes the ledger.
  const [asked, setAsked] = useState<ExpenseCheck>();

  // An edited expense gives its own money back first.
  const without = useMemo(
    () => (record ? removeRecord(ledger, record.id) : ledger),
    [ledger, record],
  );
  const walletId =
    chosenWallet ??
    bestWallet(
      ledger,
      budgetId,
      wallets.map(({ value }) => value),
    );

  const expense = (): Expense => ({
    ...draft.base(),
    type: "expense",
    walletId,
    budgetId: budgetId === NONE ? undefined : budgetId,
  });
  const check: ExpenseCheck =
    draft.amount > 0 ? checkExpense(without, expense()) : { status: "ok", over: 0 };

  const budget = ledger.budgets.find(({ id }) => id === budgetId);
  const wallet = walletName(ledger, walletId);
  const { free } = walletBalance(without, walletId);
  const share = budget && budgetShare(without, budget.id, walletId, draft.date);
  const left = share ? Math.max(0, share.setAside - share.spent) : 0;

  const submit = (coverFrom?: string[]) =>
    save.mutate((current) => saveRecord(current, expense(), coverFrom), {
      onSuccess: () => onSaved(),
    });

  const question = asked && asked.status !== "ok" && (
    <AskAboutExpense
      asked={asked}
      amount={draft.amount}
      walletId={walletId}
      why={
        budget
          ? `${formatOpen(draft.amount)} ${budget.name} expense. ${wallet} has ${left > 0 ? `${formatOpen(left)} left for ${budget.name} and ` : ""}${formatOpen(free)} free.`
          : `${formatOpen(draft.amount)} expense with no budget. ${wallet} has ${formatOpen(free)} free.`
      }
      pending={save.isPending}
      error={save.error}
      onSave={submit}
      onBack={() => setAsked(undefined)}
    />
  );
  // On a phone the expense stays visible behind the sheet.
  if (question && !(mobile && asked.status === "blocked")) return question;

  const elsewhere = budget && left === 0;
  const hint =
    check.status === "blocked"
      ? `More than ${wallet} can pay without your goals`
      : check.status === "cover"
        ? budget
          ? `Needs ${formatOpen(check.short)} from another budget`
          : `${wallet} has only ${formatOpen(free)} free`
        : !budget
          ? `${formatOpen(free - draft.amount)} free there after this`
          : elsewhere
            ? `${formatOpen(free)} free in ${wallet}`
            : check.over > 0
              ? `${formatOpen(check.over)} over budget, taken from free money`
              : `${formatOpen(left - draft.amount)} left there after this`;

  return (
    <>
      <Form
        variant="dark"
        keypad={<RecordKeypad draft={draft} />}
        submit={record ? "Save changes" : "Save expense"}
        disabled={draft.amount <= 0 || !walletId}
        pending={save.isPending}
        error={save.error}
        onSubmit={() => (check.status === "ok" ? submit() : setAsked(check))}
      >
        <AmountInput draft={draft} hint={hint} />
        <FieldCard>
          <ChoiceChips
            label="From budget"
            options={[
              ...budgets.map(({ id, name }) => ({ value: id, label: name })),
              // The budget of an old record may be gone.
              ...(budget && !budgets.includes(budget)
                ? [{ value: budget.id, label: budget.name }]
                : []),
              { value: NONE, label: "None" },
            ]}
            value={budgetId}
            onValueChange={(details) => setBudget(details.value)}
          />
        </FieldCard>
        <FieldCard>
          <ChoiceChips
            label="Paid with"
            options={wallets}
            value={walletId}
            onValueChange={(details) => setWallet(details.value)}
          />
        </FieldCard>
        {elsewhere && (
          <Notice>
            {budget.name} has no money{share && share.setAside > 0 ? " left" : ""} in {wallet}. This
            uses free money there and still counts against the budget.
          </Notice>
        )}
        <NoteField
          draft={draft}
          action={
            !record && (
              <Button
                variant="dark"
                className="h-field w-auto rounded-field px-14 text-body font-bold"
                onClick={() => open("split")}
              >
                Split items
              </Button>
            )
          }
        />
        <RecordDate draft={draft} />
      </Form>
      {question}
    </>
  );
}
