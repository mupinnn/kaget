import { updateSettings } from "@kaget/core/settings";
import { Toggle } from "@kaget/ui/toggle";
import { useMutation } from "@tanstack/react-query";
import { change } from "../../data/change";
import { useLedger } from "../../data/queries";
import { startReminders, stopReminders, useCanRemind } from "../../lib/reminders";

const settingNames = ["remindMonthStart", "remindDaily"] as const;

export type ReminderToggleProps = { setting: (typeof settingNames)[number]; label: string };

/** Both reminders share one permission and one background task. */
export function ReminderToggle({ setting, label }: ReminderToggleProps) {
  const { settings } = useLedger();
  const canRemind = useCanRemind();
  const save = useMutation({
    mutationFn: async (on: boolean) => {
      const others = settingNames.some((name) => name !== setting && settings?.[name]);
      if (on) await startReminders();
      else if (!others) await stopReminders();
      await change((ledger) => updateSettings(ledger, { [setting]: on }));
    },
  });

  return (
    <Toggle
      label={label}
      help={canRemind ? undefined : "Needs KaGet installed from Chrome"}
      disabled={!canRemind}
      checked={canRemind && Boolean(settings?.[setting])}
      loading={save.isPending}
      error={save.error?.message}
      onCheckedChange={({ checked }) => save.mutate(checked)}
    />
  );
}
