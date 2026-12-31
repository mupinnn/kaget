import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./card";
import { Skeleton } from "./skeleton";

const meta = {
  component: Skeleton,
  render: () => (
    <Card role="status" aria-busy="true" aria-label="Loading budgets" className="w-[350px]">
      <Skeleton className="w-[45%]" />
      <Skeleton className="h-8" />
      <Skeleton className="w-[65%]" />
    </Card>
  ),
} satisfies Meta<typeof Skeleton>;

export default meta;

export const Budget: StoryObj<typeof meta> = {};
