import type { Ledger } from "@kaget/core/ledger";
import { Dialog } from "@kaget/ui/dialog";
import type { ComponentType } from "react";
import { useLedger } from "../../data/queries";
import { type FormName, type FormSearch, useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { BudgetForm } from "../budgets/budget-form";
import { FundBudgetForm } from "../budgets/fund-budget-form";
import { AddToGoalForm } from "../goals/add-to-goal-form";
import { BoughtForm } from "../goals/bought-form";
import { GoalForm } from "../goals/goal-form";
import { WithdrawForm } from "../goals/withdraw-form";
import { RecordForm } from "../records/record-form";
import { SplitForm } from "../records/split-form";
import { WalletForm } from "../wallets/wallet-form";

type FormEntry = {
  title: (search: FormSearch, ledger: Ledger) => string;
  Component: ComponentType;
  className?: string;
};

const forms: Partial<Record<FormName, FormEntry>> = {
  "goal-reached": { title: () => "I bought it", Component: BoughtForm },
  split: {
    title: ({ id }) => (id ? "Edit split" : "Split"),
    className: "max-md:bg-ground",
    Component: SplitForm,
  },
  record: {
    title: ({ id }) => (id ? "Edit record" : "Record"),
    className: "max-md:bg-ground",
    Component: RecordForm,
  },
  withdraw: {
    title: ({ id }, ledger) =>
      `Withdraw from ${ledger.goals.find((goal) => goal.id === id)?.name ?? "goal"}?`,
    Component: WithdrawForm,
  },
  "add-to-goal": {
    title: ({ id }, ledger) =>
      `Add to ${ledger.goals.find((goal) => goal.id === id)?.name ?? "goal"}`,
    Component: AddToGoalForm,
  },
  goal: { title: ({ id }) => (id ? "Edit goal" : "New goal"), Component: GoalForm },
  "fund-budget": {
    title: ({ id }, ledger) =>
      `Fund ${ledger.budgets.find((budget) => budget.id === id)?.name ?? "budget"}`,
    Component: FundBudgetForm,
  },
  budget: { title: ({ id }) => (id ? "Edit budget" : "New budget"), Component: BudgetForm },
  wallet: { title: ({ id }) => (id ? "Edit wallet" : "New wallet"), Component: WalletForm },
};

/** Shows the form named in the URL: full screen under 768px, a dialog above. */
export function FormHost() {
  const ledger = useLedger();
  const mobile = useIsMobile();
  const { search, close } = useForms();
  const entry = search.form && forms[search.form];

  return (
    <Dialog
      open={Boolean(entry)}
      onOpenChange={(details) => !details.open && close()}
      // A stray click shouldn't throw away what was typed.
      closeOnInteractOutside={false}
      // On a phone this would open the keyboard over the form.
      initialFocusEl={
        mobile
          ? undefined
          : () =>
              document.querySelector<HTMLElement>("form input:not([type]), form input[type=text]")
      }
      className={entry?.className}
      title={entry?.title(search, ledger) ?? ""}
    >
      {entry && <entry.Component key={`${search.form}-${search.id}`} />}
    </Dialog>
  );
}
