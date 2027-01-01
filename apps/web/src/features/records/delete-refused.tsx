import { walletName } from "@kaget/core/describe";
import { type LedgerRecord, walletBalance } from "@kaget/core/ledger";
import { Button } from "@kaget/ui/button";
import { Dialog } from "@kaget/ui/dialog";
import { useNavigate } from "@tanstack/react-router";
import { Facts } from "../../components/facts";
import { useLedger } from "../../data/queries";
import { useMoney } from "../../lib/money";

export type DeleteRefusedProps = {
  record: LedgerRecord;
  /** The wallet that would hold too little, and by how much. */
  walletId: string;
  short: number;
  onClose: () => void;
};

/** Budgets and goals hold the money that deleting this record would take away. */
export function DeleteRefused({ record, walletId, short, onClose }: DeleteRefusedProps) {
  const ledger = useLedger();
  const navigate = useNavigate();
  const { formatOpen } = useMoney();
  const wallet = walletName(ledger, walletId);
  const { free, budgeted, locked } = walletBalance(ledger, walletId);

  return (
    <Dialog
      open
      sheet
      title="This money is already set aside"
      onOpenChange={(details) => !details.open && onClose()}
    >
      <p className="text-muted">
        Without this {formatOpen(Math.abs(record.amount))} {record.type}, {wallet} would be{" "}
        {formatOpen(short)} short of what your budgets and goals hold there. Release{" "}
        {formatOpen(short)} first, then delete it.
      </p>
      <Facts
        rows={[
          [`Free in ${wallet}`, formatOpen(free)],
          ["Budgeted", formatOpen(budgeted)],
          ["Locked in goals", formatOpen(locked)],
        ]}
      />
      <Button
        variant="dark"
        onClick={() => navigate({ to: "/app/wallets/$walletId", params: { walletId } })}
      >
        See what is set aside
      </Button>
      <Button variant="outline" onClick={onClose}>
        Keep the record
      </Button>
    </Dialog>
  );
}
