import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, waitFor } from "storybook/test";
import { AmountStepper } from "./amount-stepper";
import { List } from "./list-row";

const meta = {
  component: AmountStepper,
  args: {
    label: "Second Bank",
    hint: "$302 free",
    defaultValue: "240",
    step: 20,
    max: 302,
    formatOptions: { minimumFractionDigits: 0 },
  },
  decorators: (Story) => (
    <List className="max-w-[350px]">
      <Story />
    </List>
  ),
  render: ({ defaultValue, ...args }) => {
    const [value, setValue] = useState(defaultValue);
    return (
      <AmountStepper {...args} value={value} onValueChange={(details) => setValue(details.value)} />
    );
  },
} satisfies Meta<typeof AmountStepper>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("spinbutton", { name: "Second Bank" });
    await userEvent.click(canvas.getByRole("button", { name: "More from Second Bank" }));
    await waitFor(() => expect(input).toHaveValue("$260"));
    await userEvent.click(canvas.getByRole("button", { name: "Less from Second Bank" }));
    await waitFor(() => expect(input).toHaveValue("$240"));
  },
};

export const TypedAboveMax: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("spinbutton", { name: "Second Bank" });
    await userEvent.clear(input);
    await userEvent.type(input, "500");
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveValue("$302"));
    await expect(canvas.getByRole("button", { name: "More from Second Bank" })).toBeDisabled();
  },
};

export const Rupiah: Story = {
  args: {
    currency: "IDR",
    hint: "Rp 2,500,000 free",
    defaultValue: "500000",
    step: 50_000,
    max: 2_500_000,
    formatOptions: {
      currencyDisplay: "narrowSymbol",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    },
  },
};
