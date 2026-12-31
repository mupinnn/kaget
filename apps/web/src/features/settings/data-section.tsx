import { makeBackup } from "@kaget/core/backup";
import { recordsToCsv } from "@kaget/core/csv";
import { List, ListRow } from "@kaget/ui/list-row";
import { Section } from "../../components/section";
import { useLedger } from "../../data/queries";
import { download } from "../../lib/download";
import { useToday } from "../../lib/today";
import { ReminderToggle } from "./reminder-toggle";
import { RestoreBackup } from "./restore-backup";

export function DataSection() {
  const ledger = useLedger();
  const today = useToday();

  // Excel needs the mark at the start to read it as UTF-8.
  const exportCsv = () =>
    download(
      `kaget-records-${today}.csv`,
      "text/csv;charset=utf-8",
      `\uFEFF${recordsToCsv(ledger)}`,
    );
  const backUp = () =>
    download(`kaget-${today}.json`, "application/json", makeBackup(ledger, new Date()));

  return (
    <Section title="Data">
      <List>
        <ReminderToggle setting="remindDaily" label="Daily reminder to record" />
        {ledger.records.length > 0 && (
          <ListRow
            title="Export transactions"
            subtitle="For Excel, Numbers or Google Sheets"
            amount="CSV ›"
            onClick={exportCsv}
          />
        )}
        <ListRow
          title="Back up everything"
          subtitle="Your data is only in this browser"
          amount="JSON ›"
          onClick={backUp}
        />
        <RestoreBackup>
          {(pick) => <ListRow title="Restore a backup" amount="›" onClick={pick} />}
        </RestoreBackup>
      </List>
    </Section>
  );
}
