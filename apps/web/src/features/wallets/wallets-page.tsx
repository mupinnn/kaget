import { activeWallets, balancesOf, walletBalance } from "@kaget/core/ledger";
import { BalanceHero } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { Card } from "@kaget/ui/card";
import { EmptyState } from "@kaget/ui/empty-state";
import { FirstWalletIllustration } from "@kaget/ui/illustrations";
import { cardOutline, OpenButton } from "@kaget/ui/open-button";
import { cn } from "@kaget/utils/cn";
import { useNavigate } from "@tanstack/react-router";
import { ListDetail, NothingSelected } from "../../components/list-detail";
import { Page } from "../../components/page";
import { TextButton } from "../../components/text-button";
import { useLedger } from "../../data/queries";
import { useForms } from "../../lib/forms";
import { useMoney } from "../../lib/money";
import { SplitBar, splitText } from "./split-bar";
import { WalletDetail } from "./wallet-detail";

export function WalletsPage({ walletId }: { walletId?: string }) {
  const ledger = useLedger();
  const { format } = useMoney();
  const forms = useForms();
  const navigate = useNavigate();
  const wallets = activeWallets(ledger);
  const selected = wallets.find((wallet) => wallet.id === walletId);
  const { total } = balancesOf(ledger);
  const count = `${wallets.length} ${wallets.length === 1 ? "wallet" : "wallets"}`;

  const home = () => navigate({ to: "/app/dashboard" });

  if (wallets.length === 0) {
    return (
      <Page title="Wallets" onBack={home} inSideNav>
        <EmptyState
          illustration={<FirstWalletIllustration className="w-[300px]" />}
          title="Add your first wallet"
          description="A bank account, cash or an e-wallet. Everything starts from here."
          action={<Button onClick={() => forms.open("wallet")}>Add wallet</Button>}
        />
      </Page>
    );
  }

  const edit = selected && (
    <TextButton onClick={() => forms.open("wallet", { id: selected.id })}>Edit wallet</TextButton>
  );

  return (
    <ListDetail
      wide
      title={selected?.name}
      onClose={() => navigate({ to: "/app/wallets" })}
      idleTitle="Wallets"
      idle={
        <>
          <h2 className="font-display text-header-title">All wallets</h2>
          <BalanceHero label={`Free in ${count}`} amount={format(total.free)} />
          <NothingSelected title="No wallet selected">
            Pick a wallet to see where its money belongs.
          </NothingSelected>
        </>
      }
      list={
        <Page
          title="Wallets"
          onBack={home}
          inSideNav
          action={
            <Button className="h-touch" onClick={() => forms.open("wallet")}>
              Add wallet
            </Button>
          }
        >
          <BalanceHero
            label={`Total in ${count}`}
            amount={format(total.balance)}
            caption={splitText(total, format)}
          />
          <div className="grid gap-12 md:grid-cols-2 md:gap-16">
            {wallets.map((wallet) => {
              const balance = walletBalance(ledger, wallet.id);
              return (
                <Card
                  key={wallet.id}
                  className={cn(
                    "relative",
                    wallet.id === walletId && "ring-2 ring-ink max-md:ring-0",
                  )}
                >
                  <div className="flex items-baseline justify-between gap-8">
                    <h2 className="min-w-0 truncate text-body-strong">
                      <OpenButton
                        className={cn(cardOutline, "after:rounded-card")}
                        onClick={() =>
                          navigate({
                            to: "/app/wallets/$walletId",
                            params: { walletId: wallet.id },
                          })
                        }
                      >
                        {wallet.name}
                      </OpenButton>
                    </h2>
                    <span className="text-tile-amount">{format(balance.balance)}</span>
                  </div>
                  <SplitBar balance={balance} />
                  <p className="text-caption text-muted">{splitText(balance, format)}</p>
                </Card>
              );
            })}
          </div>
          <Button className="md:hidden" onClick={() => forms.open("wallet")}>
            Add wallet
          </Button>
        </Page>
      }
    >
      {selected && <WalletDetail wallet={selected} action={edit} />}
    </ListDetail>
  );
}
