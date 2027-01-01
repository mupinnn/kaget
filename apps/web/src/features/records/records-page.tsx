import { byNewest, monthTotals, searchText } from "@kaget/core/describe";
import type { LedgerRecord } from "@kaget/core/ledger";
import { monthName } from "@kaget/core/month";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { DataTable } from "@kaget/ui/data-table";
import { EmptyState } from "@kaget/ui/empty-state";
import { NoRecordsIllustration } from "@kaget/ui/illustrations";
import { ExpandableRow, List, ListRow } from "@kaget/ui/list-row";
import { SegmentedControl } from "@kaget/ui/segmented-control";
import { TextField } from "@kaget/ui/text-field";
import { Navigate, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Facts } from "../../components/facts";
import { ListDetail, NothingSelected } from "../../components/list-detail";
import { Page } from "../../components/page";
import { TextButton } from "../../components/text-button";
import { useLedger } from "../../data/queries";
import { type FormRecordType, useForms } from "../../lib/forms";
import { useIsMobile } from "../../lib/media";
import { useMoney } from "../../lib/money";
import { useMonth } from "../../lib/today";
import { RecordActions } from "./record-actions";
import { RecordDetail, recordKinds } from "./record-detail";
import { useRecordText } from "./record-text";

type Filter = "all" | FormRecordType;

const filters: { value: Filter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "expense", label: "Expense" },
  { value: "income", label: "Income" },
  { value: "transfer", label: "Transfer" },
];

/** Years of records add up, so show a part and let the user ask for more. */
const PAGE_SIZE = 100;

export type RecordsPageProps = {
  recordId?: string;
  /** What to search for at first. */
  query?: string;
};

export function RecordsPage({ recordId, query = "" }: RecordsPageProps) {
  const ledger = useLedger();
  const forms = useForms();
  const navigate = useNavigate();
  const mobile = useIsMobile();
  const text = useRecordText();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState(query);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const matches = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return ledger.records
      .filter((record) => filter === "all" || record.type === filter)
      .filter((record) => !needle || searchText(ledger, record).includes(needle))
      .sort(byNewest);
  }, [ledger, filter, search]);
  const shown = matches.slice(0, limit);
  const selected = ledger.records.find((record) => record.id === recordId);

  const select = (id: string) =>
    navigate({ to: "/app/records/$recordId", params: { recordId: id }, resetScroll: false });

  if (ledger.records.length === 0) {
    return (
      <Page title="Records">
        <EmptyState
          illustration={<NoRecordsIllustration className="w-[300px]" />}
          title="Nothing recorded yet"
          description="Your expenses, income and transfers will show here."
          action={<Button onClick={() => forms.open("record")}>Record something</Button>}
        />
      </Page>
    );
  }

  return (
    <ListDetail
      title={selected && recordKinds[selected.type]}
      page={{ settings: false, bottomBar: false }}
      onClose={() => navigate({ to: "/app/records" })}
      idleTitle="Records"
      idle={<MonthSummary shown={matches.length} />}
      list={
        <Page title="Records">
          {/* Deleted, or a link from another device. */}
          {recordId && !selected && <Navigate to="/app/records" replace />}
          <div className="flex gap-12 max-md:flex-col">
            <div className="flex-1 md:max-w-[320px]">
              <TextField
                variant="standalone"
                type="search"
                className="md:h-touch"
                label="Search records"
                placeholder="Search name or note"
                value={search}
                onChange={(event) => {
                  setSearch(event.target.value);
                  setLimit(PAGE_SIZE);
                }}
              />
            </div>
            <SegmentedControl
              label="Type"
              options={filters}
              value={filter}
              onValueChange={(details) => {
                setFilter(details.value);
                setLimit(PAGE_SIZE);
              }}
              className="md:p-4 md:[&_label]:h-[36px] md:[&_label]:px-16"
            />
          </div>
          {shown.length === 0 ? (
            <p className="py-20 text-center text-muted">No records match.</p>
          ) : mobile ? (
            <Days records={shown} onSelect={select} />
          ) : (
            <DataTable
              label="Records"
              selectedId={recordId}
              onSelect={select}
              rows={shown.map((record) => ({
                id: record.id,
                date: text.date(record),
                name: text.title(record),
                category: text.category(record),
                wallet: text.wallet(record),
                amount: text.amount(record),
                income: record.type === "income",
              }))}
            />
          )}
          {matches.length > shown.length && (
            <Button variant="add" onClick={() => setLimit(limit + PAGE_SIZE)}>
              Show more
            </Button>
          )}
        </Page>
      }
    >
      {selected && (
        <>
          <RecordDetail record={selected} />
          <RecordActions key={selected.id} record={selected} />
        </>
      )}
    </ListDetail>
  );
}

/** Records grouped by date, for phones. */
function Days({ records, onSelect }: { records: LedgerRecord[]; onSelect: (id: string) => void }) {
  const { today } = useMonth();
  const text = useRecordText();
  const { format } = useMoney();
  const days = new Map<string, LedgerRecord[]>();
  for (const record of records) {
    days.set(record.date, [...(days.get(record.date) ?? []), record]);
  }

  return (
    <div className="flex flex-col gap-10">
      {[...days].map(([date, rows]) => (
        <section key={date} className="flex flex-col gap-6">
          <h2 className="text-caption font-semibold text-muted">
            {date === today && "Today · "}
            {rows[0] && text.date(rows[0])}
          </h2>
          <List className="px-14 py-2">
            {rows.map((record) => {
              const note = text.extraNote(record);
              const items = (record.type === "expense" && record.items) || [];
              const row = {
                className: "min-h-[58px] py-6",
                title: text.title(record),
                subtitle: (
                  <>
                    {text.details(record)}
                    {note && <span className="block italic">“{note}”</span>}
                  </>
                ),
                amount: text.amount(record),
                income: record.type === "income",
              };
              return items.length > 0 ? (
                <ExpandableRow
                  key={record.id}
                  {...row}
                  badge={`${items.length} ${items.length === 1 ? "item" : "items"}`}
                >
                  {items.map((item) => (
                    <span
                      key={item.id}
                      className="flex justify-between gap-12 text-label font-normal"
                    >
                      {item.name || "Item"}
                      <b>{format(item.amount, { cents: "always" })}</b>
                    </span>
                  ))}
                  <TextButton
                    className="flex min-h-touch items-center self-start font-bold after:hidden"
                    onClick={() => onSelect(record.id)}
                  >
                    Open record
                  </TextButton>
                </ExpandableRow>
              ) : (
                <ListRow key={record.id} {...row} onClick={() => onSelect(record.id)} />
              );
            })}
          </List>
        </section>
      ))}
    </div>
  );
}

function MonthSummary({ shown }: { shown: number }) {
  const ledger = useLedger();
  const { month } = useMonth();
  const { format } = useMoney();
  const totals = monthTotals(ledger, month);
  const exact = (amount: number, sign?: "always") => format(amount, { cents: "always", sign });

  return (
    <>
      <h2 className="font-display text-header-title">{monthName(month)} so far</h2>
      <BalanceHero
        label="Expenses"
        amount={exact(-totals.expenses)}
        caption={`${shown} ${shown === 1 ? "record" : "records"} shown`}
      />
      <Facts
        rows={[
          ["Income", exact(totals.income, "always")],
          ["Transfers", exact(totals.transfers)],
          ["Transfer fees", exact(totals.fees)],
          ...(totals.adjustments === 0
            ? []
            : [["Adjustments", exact(totals.adjustments, "always")] as [string, string]]),
        ]}
      />
      <NothingSelected title="No record selected">
        Pick a row to see its items, note and actions.
      </NothingSelected>
    </>
  );
}
