import { activeGoals, activeWallets, budgetsIn } from "@kaget/core/ledger";
import { type Currency, currencies } from "@kaget/core/money";
import { formatDate } from "@kaget/core/month";
import {
  changeCurrency,
  changeMonthStart,
  monthStartOf,
  updateSettings,
} from "@kaget/core/settings";
import { MAX_NAME_LENGTH } from "@kaget/core/setup";
import { Card } from "@kaget/ui/card";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { ErrorMessage } from "@kaget/ui/error-message";
import { List, ListRow } from "@kaget/ui/list-row";
import { TextField } from "@kaget/ui/text-field";
import { Toggle } from "@kaget/ui/toggle";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "../../components/page";
import { Section } from "../../components/section";
import { useChange, useLedger } from "../../data/queries";
import { useExplain } from "../../lib/refusal";
import { count } from "../../lib/text";
import { useMonth } from "../../lib/today";
import { leftoverOptions } from "../budgets/budget-form";
import { DataSection } from "./data-section";
import { ReminderToggle } from "./reminder-toggle";

const currencyOptions = Object.entries(currencies).map(([value, { label }]) => ({
  value: value as Currency,
  label,
}));

/** Every setting saves by itself. */
export function SettingsPage() {
  const ledger = useLedger();
  const { settings } = ledger;
  const { month, today } = useMonth();
  const router = useRouter();
  const navigate = useNavigate();
  const save = useChange();
  const explain = useExplain();
  const [name, setName] = useState(settings?.name ?? "");

  const back = () => (router.history.canGoBack() ? router.history.back() : navigate({ to: "/" }));
  if (!settings) return null;

  const set = (change: Parameters<typeof updateSettings>[1]) =>
    save.mutate((current) => updateSettings(current, change));
  const monthStart = monthStartOf(settings, today);
  const wallets = activeWallets(ledger).length;

  return (
    <Page title="Settings" onBack={back} settings={false} className="max-w-[1000px]">
      {save.error && <ErrorMessage role="alert">{explain(save.error)}</ErrorMessage>}
      <Card className="gap-10">
        <TextField
          label="Your name"
          placeholder="What should we call you?"
          autoComplete="given-name"
          maxLength={MAX_NAME_LENGTH}
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            set({ name: event.target.value.trim() });
          }}
        />
        <p className="text-caption text-muted">
          {count(wallets, "wallet")} · {count(budgetsIn(ledger, month).length, "budget")} ·{" "}
          {count(activeGoals(ledger).length, "goal")}
        </p>
      </Card>

      <div className="grid items-start gap-14 xl:grid-cols-2 xl:gap-20">
        <Section title="Money">
          <List>
            <ListRow
              title="Wallets"
              amount={`${wallets} ›`}
              onClick={() => navigate({ to: "/wallets" })}
            />
            {ledger.records.length > 0 && (
              <ListRow
                title="Currency"
                subtitle="Locked once you have records"
                amount={currencies[settings.currency].label}
              />
            )}
          </List>
          <Card className="gap-14">
            {ledger.records.length === 0 && (
              <ChoiceChips
                label="Currency, one for all wallets"
                options={currencyOptions}
                value={settings.currency}
                onValueChange={({ value }) =>
                  save.mutate((current) => changeCurrency(current, value))
                }
              />
            )}
            <ChoiceChips
              label="Month starts on"
              options={[
                { value: "1", label: "1st" },
                { value: "25", label: "25th (payday)" },
              ]}
              value={String(monthStart.day)}
              onValueChange={({ value }) =>
                save.mutate((current) => changeMonthStart(current, value === "25" ? 25 : 1, today))
              }
            />
            {monthStart.from && (
              <p className="text-caption text-muted">
                Your next month starts on {formatDate(monthStart.from, today)}. Earlier months keep
                their dates.
              </p>
            )}
          </Card>
        </Section>

        <Section title="Budgets">
          <List>
            <ReminderToggle setting="remindMonthStart" label="Remind me at month start" />
          </List>
          <Card className="gap-10">
            <ChoiceChips
              label="Suggested choice for leftovers"
              options={leftoverOptions}
              value={settings.leftover}
              onValueChange={({ value }) => set({ leftover: value })}
            />
            <p className="text-caption text-muted">
              For new budgets. You still confirm it each month.
            </p>
          </Card>
        </Section>

        <Section title="Appearance and privacy">
          <Card className="gap-10">
            <ChoiceChips
              label="Theme"
              options={[
                { value: "system", label: "System" },
                { value: "light", label: "Light" },
                { value: "dark", label: "Dark" },
              ]}
              value={settings.theme}
              onValueChange={({ value }) => set({ theme: value })}
            />
          </Card>
          <List>
            <Toggle
              label="Hide amounts"
              checked={settings.hideAmounts}
              onCheckedChange={({ checked }) => set({ hideAmounts: checked })}
            />
          </List>
        </Section>

        <DataSection />
      </div>
    </Page>
  );
}
