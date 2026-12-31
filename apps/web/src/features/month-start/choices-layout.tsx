import { Button } from "@kaget/ui/button";
import { ErrorMessage } from "@kaget/ui/error-message";
import type { ReactNode } from "react";
import { Page } from "../../components/page";
import { useExplain } from "../../lib/refusal";

export type ChoicesLayoutProps = {
  title: string;
  intro: string;
  onBack: () => void;
  /** One card for each choice. */
  children: ReactNode;
  /** What the choices add up to. */
  summary: ReactNode;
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
  summary,
  pending,
  error,
  onConfirm,
}: ChoicesLayoutProps) {
  const explain = useExplain();
  const confirm = (
    <>
      {summary}
      {error && <ErrorMessage role="alert">{explain(error)}</ErrorMessage>}
      <Button className="xl:mt-auto" loading={pending} onClick={onConfirm}>
        Confirm
      </Button>
    </>
  );

  return (
    <>
      <Page title={title} onBack={onBack} className="max-w-[760px]">
        <p className="text-muted">{intro}</p>
        {children}
        {/* Facts has no padding from 768px, for panels that are white already. */}
        <div className="flex flex-col gap-14 md:[&_dl]:px-16 md:[&_dl]:py-4 xl:hidden">
          {confirm}
        </div>
      </Page>
      <aside
        aria-label="Your choices"
        className="flex h-dvh w-[340px] shrink-0 flex-col gap-14 overflow-y-auto bg-surface p-[24px] max-xl:hidden"
      >
        <h2 className="font-display text-header-title">Your choices</h2>
        {confirm}
      </aside>
    </>
  );
}
