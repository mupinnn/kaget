import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { SegmentedControl } from "./segmented-control";

const meta = {
  component: SegmentedControl,
  args: {
    label: "Record type",
    options: [
      { value: "expense", label: "Expense" },
      { value: "income", label: "Income" },
      { value: "transfer", label: "Transfer" },
    ],
    value: "expense",
    onChange: () => {},
    className: "w-[350px]",
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <SegmentedControl {...args} value={value} onChange={setValue} />;
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole("button", { name: "Income" }));
    await expect(canvas.getByRole("button", { pressed: true })).toHaveTextContent("Income");
  },
};
