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
    className: "w-[350px]",
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return (
      <SegmentedControl
        {...args}
        value={value}
        onValueChange={(details) => setValue(details.value)}
      />
    );
  },
} satisfies Meta<typeof SegmentedControl>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    await userEvent.click(canvas.getByText("Income"));
    await expect(canvas.getByRole("radio", { name: "Income" })).toBeChecked();

    // Arrow keys move the selection, and only one stays selected.
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("radio", { name: "Transfer" })).toBeChecked();
    await expect(canvas.getAllByRole("radio", { checked: true })).toHaveLength(1);
  },
};

export const DisabledOption: StoryObj<typeof meta> = {
  args: {
    options: [
      { value: "expense", label: "Expense" },
      { value: "transfer", label: "Transfer", disabled: true },
    ],
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("radio", { name: "Transfer" })).toBeDisabled();
  },
};
