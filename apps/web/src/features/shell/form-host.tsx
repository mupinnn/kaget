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
import { IncomeSourcesForm } from "../settings/income-sources-form";
import { WalletForm } from "../wallets/wallet-form";

type FormEntry = {
  title: (search: FormSearch, ledger: Ledger) => string;
  Component: ComponentType;
  /** Comes up over the goal on a phone. */
  sheet?: boolean;
  /** Follows another form. */
  back?: boolean;
};

const forms: Partial<Record<FormName, FormEntry>> = {
  "goal-reached": { title: () => "I bought it", Component: BoughtForm },
  split: {
    title: ({ id }) => (id ? "Edit split" : "Split"),
    Component: SplitForm,
  },
  record: {
    title: ({ id }) => (id ? "Edit record" : "Record"),
    Component: RecordForm,
  },
  withdraw: {
    sheet: true,
    title: ({ id }, ledger) =>
      `Withdraw from ${ledger.goals.find((goal) => goal.id === id)?.name ?? "goal"}?`,
    Component: WithdrawForm,
  },
  "add-to-goal": {
    back: true,
    title: ({ id }, ledger) =>
      `Add to ${ledger.goals.find((goal) => goal.id === id)?.name ?? "goal"}`,
    Component: AddToGoalForm,
  },
  goal: { title: ({ id }) => (id ? "Edit goal" : "New goal"), Component: GoalForm },
  "fund-budget": {
    back: true,
    title: ({ id }, ledger) =>
      `Fund ${ledger.budgets.find((budget) => budget.id === id)?.name ?? "budget"}`,
    Component: FundBudgetForm,
  },
  budget: { title: ({ id }) => (id ? "Edit budget" : "New budget"), Component: BudgetForm },
  "income-sources": { back: true, title: () => "Income sources", Component: IncomeSourcesForm },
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
      initialFocusEl={
        mobile
          ? // A field would open the keyboard over the form.
            () => document.querySelector<HTMLElement>("[role=dialog]")
          : () =>
              document.querySelector<HTMLElement>("form input:not([type]), form input[type=text]")
      }
      sheet={entry?.sheet}
      back={entry?.back}
      title={entry?.title(search, ledger) ?? ""}
    >
      {entry && <entry.Component key={`${search.form}-${search.id}`} />}
    </Dialog>
  );
}
