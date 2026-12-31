import { byNewest, walletName } from "./describe";
import type { Ledger } from "./ledger";
import { moneyToText } from "./money";

const columns = [
  "Date",
  "Type",
  "Amount",
  "Currency",
  "Wallet",
  "To wallet",
  "Fee",
  "Budget",
  "Source",
  "Place",
  "Item",
  "Note",
] as const;

type Row = Partial<Record<(typeof columns)[number], string>>;

/** Text a spreadsheet would run as a formula gets an apostrophe, which it doesn't show. */
const safe = (text: string) => (/^[=+\-@\t\r]/.test(text) ? `'${text}` : text);

const quote = (text: string) => (/[",\r\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text);

/**
 * Every record, oldest first. Money that left is negative, and a split expense has a row for each
 * item, so the Amount column adds up. For transfers it is what arrived in the other wallet.
 */
export function recordsToCsv(ledger: Ledger): string {
  const currency = ledger.settings?.currency ?? "USD";
  const money = (amount: number) => moneyToText(amount, currency);
  const budget = (id?: string) => ledger.budgets.find((row) => row.id === id)?.name ?? "";

  const rows = [...ledger.records]
    .sort((a, b) => byNewest(b, a))
    .flatMap((record): Row[] => {
      const base: Row = {
        Date: record.date,
        Type: record.type,
        Amount: money(record.amount),
        Currency: currency,
        Wallet: safe(walletName(ledger, record.walletId)),
        Note: safe(record.note),
      };
      switch (record.type) {
        case "expense": {
          const lines = record.items ?? [{ ...record, name: "" }];
          return lines.map((line) => ({
            ...base,
            Amount: money(-line.amount),
            Budget: safe(budget(line.budgetId)),
            Place: safe(record.place ?? ""),
            Item: safe(line.name),
          }));
        }
        case "income":
          return [{ ...base, Source: safe(record.source) }];
        case "transfer":
          return [
            {
              ...base,
              "To wallet": safe(walletName(ledger, record.toWalletId)),
              Fee: record.fee ? money(-record.fee) : "",
            },
          ];
        default:
          return [base];
      }
    });

  return [columns, ...rows.map((row) => columns.map((column) => row[column] ?? ""))]
    .map((cells) => `${cells.map(quote).join(",")}\r\n`)
    .join("");
}
