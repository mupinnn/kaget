import { createFileRoute } from "@tanstack/react-router";
import { HelpList } from "../../features/help/help-list";

export const Route = createFileRoute("/app/help/")({ component: HelpList });
