import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, screen, waitFor } from "storybook/test";
import { Card } from "./card";
import { DateField } from "./date-field";

const meta = {
  component: DateField,
  args: {
    label: "Date",
    value: "2027-01-12",
    max: "2027-01-12",
    onValueChange: () => {},
  },
  decorators: (Story) => (
    <Card className="w-[380px] max-w-full">
      <Story />
    </Card>
  ),
  render: (args) => {
    const [value, setValue] = useState(args.value);
    return <DateField {...args} value={value} onValueChange={setValue} />;
  },
} satisfies Meta<typeof DateField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  play: async ({ canvas, canvasElement, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Date" });
    await userEvent.click(input);
    const month = await screen.findByText("January 2027");
    await expect(canvasElement).not.toContainElement(month);
    // Dates after `max` can't be picked.
    await expect(screen.getByRole("button", { name: /January 13, 2027/ })).toHaveAttribute(
      "data-disabled",
    );
    await userEvent.click(screen.getByRole("button", { name: /January 8, 2027/ }));
    await expect(input).toHaveValue("01/08/2027");
  },
};

export const Typed: Story = {
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: "Date" });
    await userEvent.clear(input);
    await userEvent.type(input, "01/05/2027");
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveValue("01/05/2027"));
    // Goes back to the last date when left empty.
    await userEvent.clear(input);
    await userEvent.tab();
    await waitFor(() => expect(input).toHaveValue("01/05/2027"));
  },
};

export const Open: Story = { args: { defaultOpen: true } };

export const Pill: Story = { args: { variant: "pill", className: "w-[116px]" } };

export const Optional: Story = {
  args: {
    label: "Target date, optional",
    value: "2027-05-31",
    max: undefined,
    min: "2027-01-12",
    clearLabel: "Remove date",
  },
  play: async ({ canvas, userEvent }) => {
    const input = canvas.getByRole("textbox", { name: /Target date/ });
    await userEvent.click(input);
    await userEvent.click(await screen.findByRole("button", { name: /Remove date|clear/i }));
    await expect(input).toHaveValue("");
  },
};
