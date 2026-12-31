import type { Ledger } from "@kaget/core/ledger";
import { Dialog } from "@kaget/ui/dialog";
import type { ComponentType } from "react";
import { useLedger } from "../../data/queries";
import { type FormName, type FormSearch, useForms } from "../../lib/forms";

type FormEntry = {
  title: (search: FormSearch, ledger: Ledger) => string;
  Component: ComponentType;
};

const forms: Partial<Record<FormName, FormEntry>> = {};

/** Shows the form named in the URL: full screen under 768px, a dialog above. */
export function FormHost() {
  const ledger = useLedger();
  const { search, close } = useForms();
  const entry = search.form && forms[search.form];

  return (
    <Dialog
      open={Boolean(entry)}
      onOpenChange={(details) => !details.open && close()}
      // A stray click shouldn't throw away what was typed.
      closeOnInteractOutside={false}
      title={entry?.title(search, ledger) ?? ""}
    >
      {entry && <entry.Component key={`${search.form}-${search.id}`} />}
    </Dialog>
  );
}
