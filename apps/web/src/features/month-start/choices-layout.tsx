import { Button } from "@kaget/ui/button";
import { ErrorMessage } from "@kaget/ui/error-message";
import type { ReactNode } from "react";
import { Facts } from "../../components/facts";
import { Page } from "../../components/page";
import { useExplain } from "../../lib/refusal";

export type ChoicesLayoutProps = {
  title: string;
  intro: string;
  onBack: () => void;
  /** One card for each choice. */
  children: ReactNode;
  /** The total to divide, in a `BalanceHero`. Only beside the list. */
  hero: ReactNode;
  /** What the choices add up to. Under the list there is only room for the short label. */
  totals: { label: string; short: string; amount: string }[];
  /** What happens to the rest. Only beside the list. */
  note: string;
  pending: boolean;
  error: Error | null;
  onConfirm: () => void;
};

/** A list of choices with their total: under the list, and beside it from 1200px. */
export function ChoicesLayout({
  title,
  intro,
  onBack,
  children,
  hero,
  totals,
  note,
  pending,
  error,
  onConfirm,
}: ChoicesLayoutProps) {
  const explain = useExplain();
  const confirm = (
    <>
      {error && <ErrorMessage role="alert">{explain(error)}</ErrorMessage>}
      <Button loading={pending} onClick={onConfirm}>
        Confirm
      </Button>
    </>
  );

  return (
    <>
      <Page title={title} onBack={onBack} settings={false} bottomBar={false}>
        <p className="text-muted">{intro}</p>
        <div className="grid gap-14 md:grid-cols-2 md:gap-16">{children}</div>
        <div className="sticky bottom-0 mt-auto -mb-22 flex flex-col gap-14 bg-ground pt-8 pb-22 md:-mb-[24px] xl:hidden">
          <dl className="flex justify-between gap-12 rounded-card bg-panel px-[18px] py-14 text-label font-normal text-on-panel">
            {totals.map(({ short, amount }) => (
              <div key={short} className="flex flex-wrap items-baseline gap-x-4">
                <dt>{short}</dt>
                <dd className="text-section">{amount}</dd>
              </div>
            ))}
          </dl>
          {confirm}
        </div>
      </Page>
      <aside
        aria-label="Your choices"
        className="flex h-dvh w-[380px] shrink-0 flex-col gap-14 overflow-y-auto bg-surface p-[24px] max-xl:hidden"
      >
        <h2 className="font-display text-header-title">Your choices</h2>
        {hero}
        <Facts rows={totals.map(({ label, amount }) => [label, amount])} />
        <p className="text-caption text-muted">{note}</p>
        <div className="mt-auto flex flex-col gap-14">{confirm}</div>
      </aside>
    </>
  );
}
