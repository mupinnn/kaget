import { createFileRoute, useParams } from "@tanstack/react-router";
import { WalletsPage } from "../../features/wallets/wallets-page";

export const Route = createFileRoute("/app/wallets")({
  component: () => <WalletsPage walletId={useParams({ strict: false }).walletId} />,
});
