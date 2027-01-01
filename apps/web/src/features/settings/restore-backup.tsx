import { type Backup, readBackup, restoreBackup } from "@kaget/core/backup";
import { activeGoals, activeWallets } from "@kaget/core/ledger";
import { formatDate, toDateKey } from "@kaget/core/month";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { ErrorMessage } from "@kaget/ui/error-message";
import { useNavigate } from "@tanstack/react-router";
import { type ReactNode, useRef, useState } from "react";
import { Facts } from "../../components/facts";
import { useChange, useLedger } from "../../data/queries";
import { useExplain } from "../../lib/refusal";
import { count } from "../../lib/text";

export type RestoreBackupProps = {
  /** The button. Calling `pick` asks for a file. */
  children: (pick: () => void) => ReactNode;
};

/** Reads a backup file, shows what is in it, and replaces everything once confirmed. */
export function RestoreBackup({ children }: RestoreBackupProps) {
  const { settings } = useLedger();
  const navigate = useNavigate();
  const explain = useExplain();
  const save = useChange();
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<{ file: string; backup: Backup }>();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const read = async (file: File) => {
    setError(null);
    try {
      setPicked({ file: file.name, backup: readBackup(await file.text()) });
      setOpen(true);
    } catch (reason) {
      setError(reason instanceof Error ? reason : new Error("Unreadable file"));
    }
  };

  const restore = () => {
    if (!picked) return;
    save.mutate((current) => restoreBackup(current, picked.backup), {
      onSuccess: () => {
        // Asks the browser not to clear the data when space runs low. It may say no.
        navigator.storage?.persist?.();
        navigate({ to: "/app/dashboard", replace: true });
      },
      onError: setError,
      onSettled: () => setOpen(false),
    });
  };

  const ledger = picked?.backup.ledger;
  return (
    <>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        aria-label="Backup file"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          // Picking the same file again should work too.
          event.target.value = "";
          if (file) read(file);
        }}
      />
      {children(() => input.current?.click())}
      {error && <ErrorMessage role="alert">{explain(error)}</ErrorMessage>}
      {picked && ledger && (
        <ConfirmSheet
          open={open}
          onOpenChange={(details) => setOpen(details.open)}
          title={settings ? "Replace everything?" : "Restore this backup?"}
          description={
            settings
              ? "This backup replaces all data in this browser. What you have now can’t be brought back unless you back it up first."
              : "Everything in it comes to this browser."
          }
          cancelLabel={settings ? "Keep my current data" : "Cancel"}
          confirmLabel={settings ? "Replace with this backup" : "Restore this backup"}
          onConfirm={restore}
        >
          <Facts
            rows={[
              ["File", picked.file],
              ["Made on", formatDate(toDateKey(new Date(picked.backup.madeAt)), "")],
              [
                "Holds",
                [
                  count(activeWallets(ledger).length, "wallet"),
                  count(ledger.budgets.filter((budget) => !budget.deletedAt).length, "budget"),
                  count(activeGoals(ledger).length, "goal"),
                ].join(", "),
              ],
              ["Records", String(ledger.records.length)],
            ]}
          />
        </ConfirmSheet>
      )}
    </>
  );
}
