import { BottomNav, BottomNavAdd, BottomNavItem } from "@kaget/ui/bottom-nav";
import { BudgetsIcon, GoalsIcon, HomeIcon, RecordsIcon, WalletsIcon } from "@kaget/ui/icons";
import { SideNav, SideNavAdd, SideNavItem, SideNavProfile } from "@kaget/ui/side-nav";
import { createLink, useParams } from "@tanstack/react-router";
import { useLedger } from "../../data/queries";

const BottomLink = createLink(BottomNavItem);
const BottomAdd = createLink(BottomNavAdd);
const SideLink = createLink(SideNavItem);
const SideAdd = createLink(SideNavAdd);
const Profile = createLink(SideNavProfile);

const record = { to: ".", search: { form: "record" }, state: { formOpened: true } } as const;

export function MobileNav() {
  const { goalId, recordId } = useParams({ strict: false });
  // These screens have a back button and end with their own actions.
  if (goalId || recordId) return null;
  return (
    <BottomNav className="md:hidden">
      <BottomLink to="/" icon={<HomeIcon />}>
        Home
      </BottomLink>
      <BottomLink to="/records" icon={<RecordsIcon />}>
        Records
      </BottomLink>
      <BottomAdd {...record} resetScroll={false} />
      <BottomLink to="/budgets" icon={<BudgetsIcon />}>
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
      <SideLink to="/budgets" icon={<BudgetsIcon />}>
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
