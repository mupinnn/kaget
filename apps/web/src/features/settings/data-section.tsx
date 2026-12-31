import { recordsToCsv } from "@kaget/core/csv";
import { List, ListRow } from "@kaget/ui/list-row";
import { Section } from "../../components/section";
import { useLedger } from "../../data/queries";
import { download } from "../../lib/download";
import { useToday } from "../../lib/today";

export function DataSection() {
  const ledger = useLedger();
  const today = useToday();
  if (ledger.records.length === 0) return null;

  return (
    <Section title="Data">
      <List>
        <ListRow
          title="Export transactions"
          subtitle="For Excel, Numbers or Google Sheets"
          amount="CSV ›"
          onClick={() =>
            // Excel needs the mark at the start to read it as UTF-8.
            download(
              `kaget-records-${today}.csv`,
              "text/csv;charset=utf-8",
              `\uFEFF${recordsToCsv(ledger)}`,
            )
          }
        />
      </List>
    </Section>
  );
}
