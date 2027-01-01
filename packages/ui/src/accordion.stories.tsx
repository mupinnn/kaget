import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Accordion } from "./accordion";

const bank = "Does KaGet connect to my bank?";
const currency = "Can I use more than one currency?";

const meta = {
  component: Accordion,
  args: {
    items: [
      { id: "bank", title: bank, content: "No. You enter your balances and records yourself." },
      { id: "currency", title: currency, content: "One currency for now." },
    ],
    defaultValue: ["bank"],
    className: "w-[350px]",
  },
} satisfies Meta<typeof Accordion>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    await expect(canvas.getByText("One currency for now.")).not.toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: currency }));
    await expect(canvas.getByText("One currency for now.")).toBeVisible();
    // Opening one leaves the others open.
    await expect(canvas.getByRole("button", { name: bank })).toHaveAttribute(
      "aria-expanded",
      "true",
    );
  },
};
