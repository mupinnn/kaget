import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect } from "storybook/test";
import { DataTable } from "./data-table";

const meta = {
  component: DataTable,
  args: {
    label: "Records",
    rows: [
      {
        id: "1",
        date: "Jan 12",
        name: "Green Market",
        category: "Food",
        wallet: "Main Bank",
        amount: "−$32.00",
      },
      {
        id: "2",
        date: "Jan 10",
        name: "Bun & Bean",
        category: "Food",
        wallet: "Main Bank",
        amount: "−$9.40",
      },
      {
        id: "3",
        date: "Jan 8",
        name: "Fresh Basket",
        category: "Food, 3 items",
        wallet: "Main Bank",
        amount: "−$48.20",
      },
      {
        id: "4",
        date: "Jan 1",
        name: "Salary",
        category: "Income",
        wallet: "Main Bank",
        amount: "+$3,200.00",
        income: true,
      },
    ],
    selectedId: "3",
    onSelect: () => {},
    className: "w-[640px]",
  },
  render: (args) => {
    const [selectedId, setSelectedId] = useState(args.selectedId);
    return <DataTable {...args} selectedId={selectedId} onSelect={setSelectedId} />;
  },
} satisfies Meta<typeof DataTable>;

export default meta;

export const Wide: StoryObj<typeof meta> = {
  args: { className: "w-[800px]" },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("columnheader", { name: "Wallet" })).toBeVisible();
  },
};

export const Records: StoryObj<typeof meta> = {
  play: async ({ canvas, userEvent }) => {
    const row = canvas.getByRole("row", { name: /Bun & Bean/ });
    await expect(row).not.toHaveAttribute("aria-current");
    // Too narrow for the wallets.
    await expect(canvas.queryByRole("columnheader", { name: "Wallet" })).toBeNull();

    // The far end of the row hits the button too.
    const { right, top, height } = row.getBoundingClientRect();
    const target = document.elementFromPoint(right - 20, top + height / 2);
    await expect(target).toBe(canvas.getByRole("button", { name: "Bun & Bean" }));

    await userEvent.click(target as Element);
    await expect(row).toHaveAttribute("aria-current", "true");
  },
};
