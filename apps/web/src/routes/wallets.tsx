import { createFileRoute, useParams } from "@tanstack/react-router";
import { WalletsPage } from "../features/wallets/wallets-page";

export const Route = createFileRoute("/wallets")({
  component: () => <WalletsPage walletId={useParams({ strict: false }).walletId} />,
});
