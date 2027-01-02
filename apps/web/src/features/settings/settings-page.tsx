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
import { Avatar } from "@kaget/ui/avatar";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { ErrorMessage } from "@kaget/ui/error-message";
import { EditIcon, LockIcon } from "@kaget/ui/icons";
import { ListRow } from "@kaget/ui/list-row";
import { SelectField } from "@kaget/ui/select-field";
import { TextField } from "@kaget/ui/text-field";
import { Toggle } from "@kaget/ui/toggle";
import { useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Page } from "../../components/page";
import { useChange, useLedger } from "../../data/queries";
import { useBack } from "../../lib/back";
import { useForms } from "../../lib/forms";
import { useExplain } from "../../lib/refusal";
import { count } from "../../lib/text";
import { useMonth } from "../../lib/today";
import { leftoverOptions } from "../budgets/budget-form";
import { AboutSection } from "./about-section";
import { DataSection } from "./data-section";
import { ReminderToggle } from "./reminder-toggle";
import { SettingsGroup, SettingValue } from "./settings-group";

const currencyOptions = Object.entries(currencies).map(([value, { label }]) => ({
  value: value as Currency,
  label,
}));

/** Every setting saves by itself. */
export function SettingsPage() {
  const ledger = useLedger();
  const { settings } = ledger;
  const { month, today } = useMonth();
  const navigate = useNavigate();
  const back = useBack({ to: "/app/dashboard" });
  const forms = useForms();
  const save = useChange();
  const explain = useExplain();
  const [name, setName] = useState(settings?.name ?? "");

  if (!settings) return null;

  const set = (change: Parameters<typeof updateSettings>[1]) =>
    save.mutate((current) => updateSettings(current, change));
  const monthStart = monthStartOf(settings, today);
  const wallets = activeWallets(ledger).length;

  return (
    <Page
      title="Settings"
      onBack={back}
      inSideNav
      settings={false}
      bottomBar={false}
      className="md:max-w-[880px]"
    >
      {save.error && <ErrorMessage role="alert">{explain(save.error)}</ErrorMessage>}
      <div className="flex items-center gap-12 rounded-pill bg-panel px-16 py-12 text-on-panel [--color-focus:var(--color-lime)] md:gap-16 md:rounded-hero md:px-[24px] md:py-20">
        <Avatar
          name={name}
          className="size-touch text-ink md:size-[52px] md:text-sheet-title md:font-bold"
        />
        <div className="flex min-w-0 flex-1 flex-col gap-4 md:max-w-[320px]">
          <span aria-hidden="true" className="text-caption text-on-ink-muted max-md:hidden">
            Your name
          </span>
          <div className="relative">
            <TextField
              hideLabel
              label="Your name"
              placeholder="Your name"
              autoComplete="given-name"
              maxLength={MAX_NAME_LENGTH}
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                set({ name: event.target.value.trim() });
              }}
              className="bg-ink-raised text-input max-md:pr-[40px] placeholder:text-on-ink-muted"
            />
            <EditIcon
              width={16}
              height={16}
              className="pointer-events-none absolute top-14 right-12 text-on-ink-muted md:hidden"
            />
          </div>
          <p className="text-caption text-on-ink-muted md:hidden">
            {count(wallets, "wallet")} · {count(budgetsIn(ledger, month).length, "budget")} ·{" "}
            {count(activeGoals(ledger).length, "goal")}
          </p>
        </div>
      </div>

      <div className="grid items-start gap-14 md:gap-16 xl:grid-cols-2">
        <SettingsGroup title="Money">
          <ListRow
            title="Wallets"
            amount={<SettingValue>{wallets}</SettingValue>}
            onClick={() => navigate({ to: "/app/wallets" })}
          />
          <ListRow
            title="Income sources"
            amount={<SettingValue>{settings.incomeSources.length}</SettingValue>}
            onClick={() => forms.open("income-sources")}
          />
          {ledger.records.length > 0 ? (
            <ListRow
              title="Currency"
              subtitle="Locked once you have records"
              amount={
                <SettingValue icon={<LockIcon width={16} height={16} />}>
                  {currencies[settings.currency].label}
                </SettingValue>
              }
            />
          ) : (
            <SelectField
              row
              label="Currency"
              options={currencyOptions}
              value={settings.currency}
              onValueChange={({ value }) =>
                save.mutate((current) => changeCurrency(current, value))
              }
            />
          )}
          <div>
            <SelectField
              row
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
              <p className="pb-12 text-caption text-muted">
                Your next month starts on {formatDate(monthStart.from, today)}. Earlier months keep
                their dates.
              </p>
            )}
          </div>
        </SettingsGroup>

        <SettingsGroup title="Budgets">
          <ReminderToggle setting="remindMonthStart" label="Remind me at month start" />
          <div className="flex flex-col gap-8 py-12">
            <ChoiceChips
              even
              label="Suggested choice for leftovers"
              options={leftoverOptions}
              value={settings.leftover}
              onValueChange={({ value }) => set({ leftover: value })}
            />
            <p className="text-caption text-muted">
              For new budgets. You still confirm it each month.
            </p>
          </div>
        </SettingsGroup>

        <SettingsGroup title="Appearance and privacy">
          <SelectField
            row
            label="Theme"
            options={[
              { value: "system", label: "System" },
              { value: "light", label: "Light" },
              { value: "dark", label: "Dark" },
            ]}
            value={settings.theme}
            onValueChange={({ value }) => set({ theme: value })}
          />
          <Toggle
            label="Hide amounts"
            checked={settings.hideAmounts}
            onCheckedChange={({ checked }) => set({ hideAmounts: checked })}
          />
        </SettingsGroup>

        <DataSection />
        <AboutSection />
      </div>
    </Page>
  );
}
