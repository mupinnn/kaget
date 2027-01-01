import { createFileRoute, useParams } from "@tanstack/react-router";
import { RecordsPage } from "../../features/records/records-page";

export const Route = createFileRoute("/app/records")({
  validateSearch: (search: Record<string, unknown>): { q?: string } =>
    typeof search.q === "string" && search.q ? { q: search.q } : {},
  component: RecordsRoute,
});

function RecordsRoute() {
  const { recordId } = useParams({ strict: false });
  const { q } = Route.useSearch();
  return <RecordsPage recordId={recordId} query={q} />;
}
