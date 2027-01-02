import { createFileRoute } from "@tanstack/react-router";
import { HelpPage } from "../../features/help/help-page";

export const Route = createFileRoute("/app/help/$pageId")({ component: HelpRoute });

function HelpRoute() {
  return <HelpPage pageId={Route.useParams().pageId} />;
}
