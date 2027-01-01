import { type Currency, currencies, formatMoney, parseMoney } from "@kaget/core/money";
import { MAX_NAME_LENGTH, newId, startLedger } from "@kaget/core/setup";
import { Button } from "@kaget/ui/button";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { CurrencyField } from "@kaget/ui/currency-field";
import { ErrorMessage } from "@kaget/ui/error-message";
import { HeaderLogo, LogoLockupStacked } from "@kaget/ui/logo";
import { TextField } from "@kaget/ui/text-field";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { TextButton } from "../../components/text-button";
import { useChange } from "../../data/queries";
import { RestoreBackup } from "../../features/settings/restore-backup";
import { landingTheme } from "../../lib/landing-theme";
import { useIsMobile } from "../../lib/media";
import { currencyFieldProps } from "../../lib/money";
import { useToday } from "../../lib/today";

export const Route = createFileRoute("/app/setup")({ component: SetupPage });

/** Without a card, fields on a phone need the white. */
const onGround = "max-md:h-[48px] max-md:rounded-control max-md:bg-surface";

const newRow = () => ({ id: newId(), name: "", amount: "" });

function SetupPage() {
  const today = useToday();
  const mobile = useIsMobile();
  const navigate = useNavigate();
  const save = useChange();
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [rows, setRows] = useState(() => [newRow()]);
  const [checked, setChecked] = useState(false);

  const editRow = (id: string, edit: Partial<ReturnType<typeof newRow>>) =>
    setRows(rows.map((row) => (row.id === id ? { ...row, ...edit } : row)));

  // A row left empty is skipped, but money needs a wallet to be in.
  const nameless = (row: (typeof rows)[number]) =>
    parseMoney(row.amount, currency) > 0 && !row.name.trim();
  const total = rows.reduce((sum, row) => sum + parseMoney(row.amount, currency), 0);

  const submit = () => {
    setChecked(true);
    if (rows.some(nameless)) return;
    const wallets = rows
      .filter((row) => row.name.trim())
      .map((row) => ({ name: row.name, opening: parseMoney(row.amount, currency) }));
    save.mutate(() => startLedger({ name, currency, wallets, theme: landingTheme() }, today), {
      onSuccess: () => {
        // Asks the browser not to clear the data when space runs low. It may say no.
        navigator.storage?.persist?.();
        navigate({ to: "/app/dashboard", replace: true });
      },
    });
  };

  return (
    <div className="flex min-h-dvh">
      <div className="flex w-[560px] shrink-0 items-center justify-center max-xl:hidden">
        <LogoLockupStacked className="w-[260px]" />
      </div>
      <main className="flex flex-1 md:bg-surface">
        <form
          onSubmit={(event) => {
            event.preventDefault();
            submit();
          }}
          className="m-auto flex w-full max-w-[560px] flex-col gap-14 px-20 py-22 max-md:min-h-dvh max-md:gap-12"
        >
          <div className="flex items-center justify-between xl:hidden">
            <HeaderLogo />
            <span className="text-label font-normal text-muted md:hidden">Step 1 of 1</span>
          </div>
          <h1 className="font-display text-figure-md">Where is your money right now?</h1>
          <p className="text-muted">
            Add each account with today’s balance. You can change these later.
          </p>
          <div className="flex flex-col gap-12 max-md:flex-1 md:gap-14">
            <TextField
              label="Your name"
              placeholder="What should we call you?"
              autoComplete="given-name"
              maxLength={MAX_NAME_LENGTH}
              value={name}
              onChange={(event) => setName(event.target.value)}
              className={onGround}
            />
            <ChoiceChips
              raised
              even={mobile}
              label="Currency, one for all wallets"
              options={Object.entries(currencies).map(([value, { label }]) => ({
                value: value as Currency,
                label,
              }))}
              value={currency}
              onValueChange={(details) => setCurrency(details.value)}
            />
            {rows.map((row) => (
              <div
                key={row.id}
                className="flex items-start gap-10 max-md:gap-8 max-md:rounded-card max-md:bg-surface max-md:p-10"
              >
                <TextField
                  label="Wallet name"
                  placeholder={mobile ? "Wallet name" : undefined}
                  hideLabel={mobile}
                  maxLength={MAX_NAME_LENGTH}
                  value={row.name}
                  error={checked && nameless(row) && "Name this wallet"}
                  onChange={(event) => editRow(row.id, { name: event.target.value })}
                />
                <div className="w-[160px] shrink-0 max-md:w-[120px]">
                  <CurrencyField
                    key={currency}
                    label="Balance today"
                    hideLabel={mobile}
                    placeholder="0"
                    {...currencyFieldProps(currency)}
                    value={row.amount}
                    onValueChange={(details) => editRow(row.id, { amount: details.value })}
                  />
                </div>
              </div>
            ))}
            <Button variant="add" onClick={() => setRows([...rows, newRow()])}>
              + Add another wallet
            </Button>
            <div className="flex items-center justify-between max-md:mt-auto max-md:min-h-[52px] max-md:rounded-card max-md:bg-surface max-md:px-16 md:border-t md:border-divider md:pt-14">
              <span className="text-muted">Total</span>
              <output className="font-bold">{formatMoney(total, currency)}</output>
            </div>
          </div>
          {save.error && (
            <ErrorMessage role="alert">That could not be saved. Try again.</ErrorMessage>
          )}
          <Button type="submit" loading={save.isPending}>
            Start budgeting
          </Button>
          <RestoreBackup>
            {(pick) => (
              <TextButton className="self-center" onClick={pick}>
                Restore a backup
              </TextButton>
            )}
          </RestoreBackup>
        </form>
      </main>
    </div>
  );
}
