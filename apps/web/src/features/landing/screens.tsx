import { Avatar } from "@kaget/ui/avatar";
import { BalanceHero, BalanceHeroPill } from "@kaget/ui/balance-hero";
import { Button } from "@kaget/ui/button";
import { Card } from "@kaget/ui/card";
import { ChoiceChips } from "@kaget/ui/choice-chips";
import { GoalRing } from "@kaget/ui/goal-ring";
import { IconButton } from "@kaget/ui/icon-button";
import { LockIcon, SettingsIcon } from "@kaget/ui/icons";
import { List, ListRow } from "@kaget/ui/list-row";
import { LogoMarkCalm } from "@kaget/ui/logo";
import { ProgressBar } from "@kaget/ui/progress-bar";
import { WalletTile } from "@kaget/ui/wallet-tile";
import { Phone, PhoneHeader, PhoneHeading, PhoneNav } from "./phone";

/** Keeps the phone's padding on wide windows. */
const hero = "md:px-20 md:py-20";

export function HomeScreen() {
  return (
    <Phone label="KaGet home screen with sample data">
      <div className="flex items-center gap-12">
        <Avatar name="Alex" className="size-touch" />
        <div className="flex flex-1 flex-col">
          <span className="text-label font-normal text-muted">January · 20 days left</span>
          <span className="font-display text-greeting">Hello, Alex</span>
        </div>
        <IconButton label="Settings">
          <SettingsIcon />
        </IconButton>
      </div>
      <BalanceHero
        elevated
        className={hero}
        tab={
          <>
            <span>4 wallets</span>
            <span>$4,325 total</span>
          </>
        }
        label="Free to spend"
        amount="$2,102"
        badge={
          <div className="flex shrink-0 flex-col items-center gap-4 text-nav text-lime">
            <LogoMarkCalm className="size-[48px]" />
            On budget
          </div>
        }
      >
        <BalanceHeroPill>
          <span className="size-8 rounded-full bg-lavender-mid" />
          $723 budgeted
        </BalanceHeroPill>
        <BalanceHeroPill>
          <LockIcon width={14} height={14} className="text-lime" />
          $1,500 locked
        </BalanceHeroPill>
      </BalanceHero>
      <PhoneHeading title="My wallets" action="See all" />
      <div className="grid grid-cols-2 gap-10">
        <WalletTile name="Main Bank" balance="$2,400" free="$1,620" />
        <WalletTile name="Second Bank" balance="$1,650" free="$302" />
        <WalletTile name="Cash" balance="$180" free="$140" />
        <WalletTile name="E-wallet" balance="$95" free="$40" />
      </div>
      <PhoneHeading title="Budgets" action="See all" />
      <Card className="gap-20 py-16">
        <BudgetLine name="Food" left="$378" limit="$600" spent={222 / 600} />
        <BudgetLine name="Transport" left="$95" limit="$150" spent={55 / 150} />
      </Card>
      <PhoneNav current="Home" />
    </Phone>
  );
}

type BudgetLineProps = { name: string; left: string; limit: string; spent: number };

function BudgetLine({ name, left, limit, spent }: BudgetLineProps) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between">
        <b>{name}</b>
        <span className="text-muted">
          <b className="text-ink">{left}</b> left of {limit}
        </span>
      </div>
      <ProgressBar label={`${name} spent`} value={spent} className="*:h-6" />
    </div>
  );
}

export function BudgetScreen() {
  return (
    <Phone label="Food budget screen: gathered from Main Bank and Second Bank">
      <PhoneHeader title="Food" settings />
      <div className="relative">
        <BalanceHero
          className={`${hero} pb-[34px] md:pb-[34px]`}
          label="Left in January"
          amount="$378"
          caption="of $600 · about $18.90 a day for 20 days"
        />
        <ProgressBar
          label="Food spent"
          value={222 / 600}
          tone="hero"
          className="absolute inset-x-20 bottom-[18px]"
        />
      </div>
      <PhoneHeading title="Gathered from" action="Edit budget" />
      <List>
        <WalletShare name="Main Bank" left="$210" setAside="$360" spent="$150" share={150 / 360} />
        <WalletShare name="Second Bank" left="$168" setAside="$240" spent="$72" share={72 / 240} />
      </List>
      <PhoneHeading title="Spending" action="See all" />
      <List>
        <ListRow title="Green Market" subtitle="Today · Second Bank" amount="−$32.00" />
        <ListRow title="Bun & Bean" subtitle="Jan 10 · Main Bank" amount="−$9.40" />
        <ListRow title="Fresh Basket" subtitle="Jan 8 · Main Bank" amount="−$48.20" />
      </List>
      <div className="flex gap-10">
        <Button variant="dark" className="w-auto flex-1">
          Record expense
        </Button>
        <Button variant="plain" className="w-auto flex-1">
          Change funds
        </Button>
      </div>
      <PhoneNav current="Budgets" />
    </Phone>
  );
}

type WalletShareProps = {
  name: string;
  left: string;
  setAside: string;
  spent: string;
  share: number;
};

function WalletShare({ name, left, setAside, spent, share }: WalletShareProps) {
  return (
    <div className="flex flex-col gap-6 py-12">
      <div className="flex justify-between font-bold">
        <span>{name}</span>
        <span>{left} left</span>
      </div>
      <ProgressBar label={`Spent from ${name}`} value={share} tone="share" />
      <span className="text-caption text-muted">
        Set aside {setAside} · spent {spent}
      </span>
    </div>
  );
}

export function GoalScreen() {
  return (
    <Phone label="Goal screen: New laptop, 900 of 1,500 dollars locked">
      <PhoneHeader title="New laptop" settings />
      <GoalRing locked label="New laptop" progress={0.6} saved="$900" target="$1,500" />
      <div className="flex flex-col rounded-card bg-lime px-16 py-14 text-on-lime">
        <b className="text-[1rem]">$600 to go</b>
        <span className="text-label font-normal">
          Locked from spending. You can withdraw any time.
        </span>
      </div>
      <PhoneHeading title="Held in" action="Edit goal" />
      <List>
        <ListRow title="Main Bank" subtitle="Locked" amount="$400" />
        <ListRow title="Second Bank" subtitle="Locked" amount="$500" />
      </List>
      <PhoneHeading title="Contributions" />
      <List>
        <ListRow title="January top-up" subtitle="Jan 1 · Main Bank" amount="+$150" />
        <ListRow title="December top-up" subtitle="Dec 1 · Second Bank" amount="+$150" />
      </List>
      <div className="flex gap-10">
        <Button variant="dark" className="w-auto flex-1">
          Add to goal
        </Button>
        <Button variant="outline" className="w-auto flex-1">
          Withdraw
        </Button>
      </div>
    </Phone>
  );
}

export function RecordScreen() {
  return (
    <Phone
      label="Expense screen: Fresh Basket, split into three items"
      className="gap-12 pb-[18px]"
    >
      <PhoneHeader title="Expense" />
      <BalanceHero
        className={hero}
        label="Fresh Basket"
        amount="−$48.20"
        caption="Jan 8 · 3 items"
      />
      <Rows
        rows={[
          ["Paid with", "Main Bank"],
          ["Budget", "Food"],
          ["Note", "Weekend shop"],
        ]}
      />
      <Rows
        rows={[
          ["Groceries", "$36.20"],
          ["Toiletries", "$8.00"],
          ["Snacks", "$4.00"],
        ]}
      />
      <Button variant="dark" className="mt-auto">
        Edit record
      </Button>
      <Button variant="danger">Delete</Button>
    </Phone>
  );
}

function Rows({ rows }: { rows: [label: string, value: string][] }) {
  return (
    <List>
      {rows.map(([label, value]) => (
        <div key={label} className="flex min-h-touch items-center justify-between">
          <span className="text-muted">{label}</span>
          <b>{value}</b>
        </div>
      ))}
    </List>
  );
}

export function LeftoversScreen() {
  return (
    <Phone
      label="January leftovers screen: return to free money or roll over"
      className="pb-[18px]"
    >
      <PhoneHeader title="January leftovers" />
      <p className="text-muted">Choose for each budget. No money moves between accounts.</p>
      <LeftoverCard
        name="Food"
        from="Main Bank $40 · Second Bank $24"
        amount="$64"
        choice="roll"
        result="February Food becomes $664"
      />
      <LeftoverCard
        name="Transport"
        from="Cash $10 · E-wallet $12"
        amount="$22"
        choice="return"
        result="February Transport stays $150"
      />
      <LeftoverCard
        name="Fun"
        from="Second Bank $35"
        amount="$35"
        choice="return"
        result="February Fun stays $200"
      />
      <div className="mt-auto flex items-baseline justify-between rounded-card bg-panel px-[18px] py-14 text-label font-normal text-on-panel">
        <span>
          To free money <b className="text-section">$57</b>
        </span>
        <span>
          Rolled over <b className="text-section">$64</b>
        </span>
      </div>
      <Button>Confirm</Button>
    </Phone>
  );
}

type LeftoverCardProps = {
  name: string;
  from: string;
  amount: string;
  choice: "return" | "roll";
  result: string;
};

function LeftoverCard({ name, from, amount, choice, result }: LeftoverCardProps) {
  return (
    <Card className="gap-10 px-14">
      <div className="flex items-center justify-between">
        <div className="flex flex-col">
          <b className="text-body-strong">{name}</b>
          <span className="text-caption text-muted">{from}</span>
        </div>
        <span className="text-tile-amount">{amount}</span>
      </div>
      <ChoiceChips
        even
        hideLabel
        label={`What to do with ${name}`}
        options={[
          { value: "return", label: "Return to free" },
          { value: "roll", label: "Roll over" },
        ]}
        value={choice}
      />
      <span className="text-caption text-muted">{result}</span>
    </Card>
  );
}
