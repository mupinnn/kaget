import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "./button";
import { EmptyState } from "./empty-state";
import {
  FirstWalletIllustration,
  NoBudgetsIllustration,
  NoGoalsIllustration,
  NoRecordsIllustration,
} from "./illustrations";

const meta = {
  component: EmptyState,
  args: {
    illustration: <FirstWalletIllustration />,
    title: "Add your first wallet",
    description: "A bank account, cash or an e-wallet. Everything starts from here.",
    action: <Button>Add wallet</Button>,
    className: "w-[350px]",
  },
} satisfies Meta<typeof EmptyState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstWallet: Story = {};

export const NoBudgets: Story = {
  args: {
    illustration: <NoBudgetsIllustration />,
    title: "No budgets yet",
    description: "Set a limit for something you spend on every month.",
    action: <Button>New budget</Button>,
  },
};

export const NoGoals: Story = {
  args: {
    illustration: <NoGoalsIllustration />,
    title: "No goals yet",
    description: "Set money aside for something you want.",
    action: <Button>New goal</Button>,
  },
};

export const NoRecords: Story = {
  args: {
    illustration: <NoRecordsIllustration />,
    title: "No records yet",
    description: "Your spending and income show up here.",
    action: <Button>Record a transaction</Button>,
  },
};
