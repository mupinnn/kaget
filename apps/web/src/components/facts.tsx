import type { ReactNode } from "react";

/** Labels with their values, one per row. */
export function Facts({ rows }: { rows: [label: string, value: ReactNode][] }) {
  return (
    <dl className="divide-y divide-divider rounded-card bg-surface max-md:px-16 max-md:py-4">
      {rows.map(([label, value], index) => (
        <div key={index} className="flex min-h-touch items-center justify-between gap-12 py-8">
          <dt className="shrink-0 text-muted">{label}</dt>
          <dd className="min-w-0 text-right font-bold wrap-break-word">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
