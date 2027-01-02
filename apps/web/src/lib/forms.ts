import { useNavigate, useRouter, useSearch } from "@tanstack/react-router";

const formNames = [
  "record",
  "split",
  "wallet",
  "budget",
  "fund-budget",
  "goal",
  "add-to-goal",
  "withdraw",
  "goal-reached",
  "income-sources",
] as const;
export type FormName = (typeof formNames)[number];

const recordTypes = ["expense", "income", "transfer"] as const;
export type FormRecordType = (typeof recordTypes)[number];

/**
 * The open form lives in the URL, over whatever page is behind it. Back closes it and a reload keeps
 * it open.
 */
export type FormSearch = {
  form?: FormName;
  /** What to edit. Empty for something new. */
  id?: string;
  type?: FormRecordType;
  /** Preselected in a new expense. */
  budget?: string;
};

export function validateFormSearch(search: Record<string, unknown>): FormSearch {
  const text = (value: unknown) => (typeof value === "string" && value ? value : undefined);
  const form = formNames.find((name) => name === search.form);
  if (!form) return {};
  return {
    form,
    id: text(search.id),
    type: recordTypes.find((type) => type === search.type),
    budget: text(search.budget),
  };
}

declare module "@tanstack/react-router" {
  interface HistoryState {
    /** Opened from inside the app, so closing the form can go back. */
    formOpened?: boolean;
  }
}

export function useForms() {
  const navigate = useNavigate();
  const router = useRouter();
  const search = useSearch({ from: "/app" });

  return {
    search,
    open: (form: FormName, params: Omit<FormSearch, "form"> = {}) => {
      navigate({
        to: ".",
        search: { form, ...params },
        // One form leading to another counts as one step back.
        replace: Boolean(search.form),
        state: (previous) => ({
          ...previous,
          formOpened: search.form ? previous.formOpened : true,
        }),
        resetScroll: false,
      });
    },
    close: () => {
      if (router.state.location.state.formOpened) router.history.back();
      else navigate({ to: ".", search: {}, replace: true, resetScroll: false });
    },
  };
}
