import { createFileRoute } from "@tanstack/react-router";
import { MonthStartPage } from "../features/month-start/month-start-page";

export const Route = createFileRoute("/month-start")({ component: MonthStartPage });
