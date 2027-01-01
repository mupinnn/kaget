import { createFileRoute, useParams } from "@tanstack/react-router";
import { GoalsPage } from "../../features/goals/goals-page";

export const Route = createFileRoute("/app/goals")({
  component: () => <GoalsPage goalId={useParams({ strict: false }).goalId} />,
});
