import { type WalletType, walletBalance } from "@kaget/core/ledger";
import { moneyToText, parseMoney } from "@kaget/core/money";
import { Refusal } from "@kaget/core/rules";
import { MAX_NAME_LENGTH } from "@kaget/core/setup";
import { addWallet, deleteWallet, editWallet, walletTypes } from "@kaget/core/wallets";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { ConfirmSheet } from "@kaget/ui/confirm-sheet";
import { Notice } from "@kaget/ui/notice";
import { TextField } from "@kaget/ui/text-field";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FieldCard, Form, MoneyField } from "../../components/form";
import { useChange, useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { useToday } from "../../lib/today";

const typeOptions = Object.entries(walletTypes).map(([value, label]) => ({
  value: value as WalletType,
  label,
}));

export function WalletForm() {
  const ledger = useLedger();
  const today = useToday();
  const { currency, formatOpen } = useMoney();
  const { search, close } = useForms();
  const navigate = useNavigate();
  const save = useChange();
  const remove = useChange();

  // The form starts from the wallet as it was when it opened.
  const [wallet] = useState(() => ledger.wallets.find(({ id }) => id === search.id));
  const [name, setName] = useState(wallet?.name ?? "");
  const [type, setType] = useState<WalletType>(wallet?.type ?? "bank");
  const [amount, setAmount] = useState(() =>
    wallet ? moneyToText(walletBalance(ledger, wallet.id).balance, currency) : "",
  );
  const [asking, setAsking] = useState(false);

  const held = wallet ? walletBalance(ledger, wallet.id) : undefined;
  const inUse = held !== undefined && held.budgeted + held.locked > 0;
  // The typed balance is less than what budgets and goals hold here.
  const tooLow = save.error instanceof Refusal && save.error.reason.code === "reserved";
  const holds = [
    held?.budgeted && `${formatOpen(held.budgeted)} of budgets`,
    held?.locked && `${formatOpen(held.locked)} of goal money`,
  ].filter(Boolean);

  return (
    <Form
      submit="Save wallet"
      disabled={!name.trim()}
      pending={save.isPending}
      error={tooLow ? null : save.error}
      instead={
        wallet &&
        tooLow && (
          <Button
            variant="outline"
            onClick={() =>
              navigate({
                to: "/app/wallets/$walletId",
                params: { walletId: wallet.id },
                search: {},
              })
            }
          >
            See what is set aside
          </Button>
        )
      }
      onSubmit={() =>
        save.mutate(
          (current) =>
            wallet
              ? editWallet(
                  current,
                  wallet.id,
                  { name, type, balance: parseMoney(amount, currency) },
                  today,
                )
              : addWallet(current, { name, type, opening: parseMoney(amount, currency) }),
          { onSuccess: close },
        )
      }
      before={
        wallet && (
          <>
            {inUse && (
              <Notice>
                This wallet holds {holds.join(" and ")}. Move or release it before deleting.
              </Notice>
            )}
            <Button
              variant="danger"
              className="disabled:border-dashed"
              disabled={inUse}
              onClick={() => setAsking(true)}
            >
              Delete wallet
            </Button>
            <ConfirmSheet
              open={asking}
              onOpenChange={(details) => setAsking(details.open)}
              title="Delete this wallet?"
              description={`Its ${formatOpen(held?.balance ?? 0)} leaves your total. Past records stay.`}
              confirmLabel="Delete wallet"
              onConfirm={() =>
                remove.mutate((current) => deleteWallet(current, wallet.id, today), {
                  onSuccess: close,
                })
              }
            />
          </>
        )
      }
    >
      <FieldCard>
        <TextField
          label="Wallet name"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
      </FieldCard>
      <FieldCard>
        <ChoiceChips
          label="Type"
          options={typeOptions}
          value={type}
          onValueChange={(details) => setType(details.value)}
        />
      </FieldCard>
      <FieldCard>
        <MoneyField
          label={wallet ? "Current balance. A change is saved as an adjustment" : "Opening balance"}
          error={
            tooLow &&
            held &&
            `${formatOpen(held.budgeted + held.locked)} is set aside for budgets and goals here. Enter that much or more, or release some of it first.`
          }
          value={amount}
          onChange={(value) => {
            save.reset();
            setAmount(value);
          }}
        />
      </FieldCard>
    </Form>
  );
}
