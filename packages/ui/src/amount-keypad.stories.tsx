import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { AmountKeypad } from "./amount-keypad";

const meta = {
  component: AmountKeypad,
  args: {
    value: "24.50",
    onChange: () => {},
    amount: "",
    hint: "$185.50 left there after this",
    className: "w-[350px]",
  },
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <AmountKeypad {...args} value={value} onChange={setValue} amount={`$${value || "0"}`} />;
  },
} satisfies Meta<typeof AmountKeypad>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const Typing: Story = {
  args: { value: "" },
  play: async ({ canvas, userEvent }) => {
    const type = async (...names: string[]) => {
      for (const name of names) await userEvent.click(canvas.getByRole("button", { name }));
    };
    const amount = canvas.getByRole("status");

    await type("Decimal point", "5");
    await expect(amount).toHaveTextContent("$0.5");
    // A second decimal point and a third decimal are ignored.
    await type("Decimal point", "0", "9");
    await expect(amount).toHaveTextContent("$0.50");
    await type("Delete", "Delete", "Delete", "7");
    await expect(amount).toHaveTextContent(/^\$7$/);
  },
};

export const WithoutDecimals: Story = {
  args: { value: "", decimals: 0 },
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByRole("button", { name: "Decimal point" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "5" }));
    await expect(canvas.getByRole("status")).toHaveTextContent(/^\$5$/);
  },
};

export const LongAmount: Story = {
  args: { value: "1000000000" },
  render: (args) => <AmountKeypad {...args} amount="Rp 1,000,000,000" decimals={0} />,
};

export const Invalid: Story = {
  args: { value: "950", error: "That is $50 more than this goal holds." },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("alert")).toHaveTextContent("$50 more");
    await expect(canvas.queryByText(/left there/)).toBeNull();
  },
};
