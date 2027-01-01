import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { BalanceHero, BalanceHeroPill } from "./balance-hero";
import { LockIcon } from "./icons";
import { LogoMarkCalm } from "./logo";

const meta = {
  component: BalanceHero,
  subcomponents: { BalanceHeroPill },
  args: { label: "Free to spend", amount: "$2,102", className: "w-[350px]" },
} satisfies Meta<typeof BalanceHero>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Home: Story = {
  args: {
    elevated: true,
    tab: (
      <>
        <span>4 wallets</span>
        <span>$4,325 total</span>
      </>
    ),
    children: (
      <>
        <BalanceHeroPill href="#budgets">
          <span className="size-8 rounded-full bg-lavender-mid" />
          $723 budgeted
        </BalanceHeroPill>
        <BalanceHeroPill href="#goals">
          <LockIcon width={14} height={14} className="text-lime" />
          $1,500 locked
        </BalanceHeroPill>
      </>
    ),
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "$723 budgeted" })).toBeVisible();
    await expect(canvas.getByText("$4,325 total")).toBeVisible();
  },
};

export const WithBadge: Story = {
  args: {
    label: "Left to spend",
    amount: "$723",
    caption: "of $1,900 budgeted",
    badge: <LogoMarkCalm className="size-[64px]" />,
  },
};

export const Over: Story = {
  args: { label: "Over in January", amount: "$12", caption: "Spent $612 of $600", over: true },
};

export const RecordDetail: Story = {
  args: { label: "Fresh Basket", amount: "−$48.20", caption: "Jan 8 · 3 items" },
};
