import { budgetStatus } from "@kaget/core/ledger";
import { BottomNav, BottomNavAdd, BottomNavItem } from "@kaget/ui/bottom-nav";
import { BudgetsIcon, GoalsIcon, HomeIcon, RecordsIcon, WalletsIcon } from "@kaget/ui/icons";
import { SideNav, SideNavAdd, SideNavItem, SideNavProfile } from "@kaget/ui/side-nav";
import { createLink, useLocation, useParams } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";
import { useMonth } from "../../lib/today";
import { useChoices } from "../month-start/use-choices";

const BottomLink = createLink(BottomNavItem);
const BottomAdd = createLink(BottomNavAdd);
const SideLink = createLink(SideNavItem);
const SideAdd = createLink(SideNavAdd);
const Profile = createLink(SideNavProfile);

const record = { to: ".", search: { form: "record" }, state: { formOpened: true } } as const;

const withoutBar = ["/settings", "/month-start", "/budgets/history"];

/** Dot on Budgets while the new month needs a decision. */
function useBudgetsMarker() {
  const { rows, gaps } = useChoices();
  return rows.length > 0 || gaps.length > 0 ? "Action needed" : undefined;
}

export function MobileNav() {
  const marker = useBudgetsMarker();
  // Wallets have no tab. They open from Home.
  const pathname = useLocation({ select: (location) => location.pathname });
  const onWallets = pathname.startsWith("/wallets");
  const { goalId, recordId, budgetId } = useParams({ strict: false });
  const ledger = useLedger();
  const { month } = useMonth();
  // These screens have a back button and end with their own actions.
  const overBudget = budgetId && budgetStatus(ledger, budgetId, month).left < 0;
  if (goalId || recordId || overBudget || withoutBar.includes(pathname)) return null;
  return (
    <BottomNav className="md:hidden">
      <BottomLink to="/" icon={<HomeIcon />} {...(onWallets && { "aria-current": "page" })}>
        Home
      </BottomLink>
      <BottomLink to="/records" icon={<RecordsIcon />}>
        Records
      </BottomLink>
      <BottomAdd {...record} resetScroll={false} />
      <BottomLink to="/budgets" icon={<BudgetsIcon />} marker={marker}>
        Budgets
      </BottomLink>
      <BottomLink to="/goals" icon={<GoalsIcon />}>
        Goals
      </BottomLink>
    </BottomNav>
  );
}

export function DesktopNav() {
  const name = useLedger().settings?.name ?? "";
  const marker = useBudgetsMarker();

  return (
    <SideNav
      className="h-dvh max-md:hidden"
      action={<SideAdd {...record} resetScroll={false} />}
      footer={<Profile to="/settings" name={name} />}
    >
      <SideLink to="/" icon={<HomeIcon />}>
        Home
      </SideLink>
      <SideLink to="/records" icon={<RecordsIcon />}>
        Records
      </SideLink>
      <SideLink to="/budgets" icon={<BudgetsIcon />} marker={marker}>
        Budgets
      </SideLink>
      <SideLink to="/goals" icon={<GoalsIcon />}>
        Goals
      </SideLink>
      <SideLink to="/wallets" icon={<WalletsIcon />}>
        Wallets
      </SideLink>
    </SideNav>
  );
}
