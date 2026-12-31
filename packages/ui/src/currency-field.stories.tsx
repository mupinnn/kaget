import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, waitFor } from "storybook/test";
import { Card } from "./card";
import { CurrencyField } from "./currency-field";

const meta = {
  component: CurrencyField,
  decorators: (Story) => (
    <Card className="w-[350px]">
      <Story />
    </Card>
  ),
} satisfies Meta<typeof CurrencyField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    id: "balance",
    label: "Balance today",
    defaultValue: "2400",
    help: "Use the balance your bank shows now.",
    onValueChange: fn(),
  },
  play: async ({ args, canvas, userEvent }) => {
    const input = canvas.getByRole("spinbutton", { name: "Balance today" });
    await expect(input).toHaveAttribute("id", "balance");
    await expect(input).toHaveValue("$2,400.00");

    await userEvent.clear(input);
    await userEvent.type(input, "1234.5");
    // It stays as typed until the user leaves the field.
    await expect(input).toHaveValue("1234.5");
    await expect(args.onValueChange).toHaveBeenLastCalledWith({
      value: "1234.5",
      valueAsNumber: 1234.5,
    });
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveValue("$1,234.50"));

    // Home and End only move the cursor.
    await userEvent.click(input);
    await userEvent.keyboard("{End}{Home}");
    await userEvent.tab();
    await expect(input).toHaveValue("$1,234.50");
  },
};

export const OverLimit: Story = {
  args: { label: "Amount, up to $900", max: 900 },
  render: (args) => {
    const [value, setValue] = useState("");
    const [error, setError] = useState("");
    const check = (amount: number) =>
      amount > 900 ? `That is $${amount - 900} more than this goal holds.` : "";
    return (
      <CurrencyField
        {...args}
        value={value}
        error={error}
        onValueChange={(details) => {
          setValue(details.value);
          if (!check(details.valueAsNumber)) setError("");
        }}
        onValueCommit={(details) => setError(check(details.valueAsNumber))}
      />
    );
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("spinbutton");
    const message = "That is $50 more than this goal holds.";
    await userEvent.type(input, "950");
    // Not while typing.
    await expect(input).toBeValid();
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveAccessibleDescription(message));
    await expect(input).toBeInvalid();
    await expect(input).toHaveValue("$950.00");

    await userEvent.clear(input);
    await userEvent.type(input, "90");
    await expect(input).toBeValid();

    // Leave the story showing the error.
    await userEvent.clear(input);
    await userEvent.type(input, "950{Enter}");
    await expect(input).toBeInvalid();
  },
};

/** Pass `locale` for the user's own separators, and `formatOptions` to drop the decimals. */
export const Rupiah: Story = {
  args: {
    label: "Monthly limit",
    currency: "IDR",
    locale: "id-ID",
    formatOptions: { maximumFractionDigits: 0 },
    defaultValue: "1500000",
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole<HTMLInputElement>("spinbutton");
    // Intl puts a non-breaking space after the symbol.
    const text = () => input.value.replace(/\s/g, " ");
    await expect(text()).toBe("Rp 1.500.000");
    await userEvent.clear(input);
    await userEvent.type(input, "50.000");
    await userEvent.tab();
    await waitFor(() => expect(text()).toBe("Rp 50.000"));
  },
};
