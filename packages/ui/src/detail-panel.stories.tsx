import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { expect, fn, screen, waitFor } from "storybook/test";
import { settled } from "../.storybook/settled";
import { BalanceHero } from "./balance-hero";
import { Button } from "./button";
import { DetailPanel } from "./detail-panel";

const details = [
  ["Paid with", "Main Bank"],
  ["Budget", "Food"],
  ["Note", "Weekend shop"],
];

const meta = {
  component: DetailPanel,
  args: {
    open: true,
    onOpenChange: fn(),
    title: "Expense",
    children: (
      <>
        <BalanceHero label="Fresh Basket" amount="−$48.20" caption="Jan 8 · 3 items" />
        <dl className="divide-y divide-divider">
          {details.map(([term, value]) => (
            <div key={term} className="flex h-touch items-center justify-between">
              <dt className="text-muted">{term}</dt>
              <dd className="font-bold">{value}</dd>
            </div>
          ))}
        </dl>
        <Button variant="dark" className="mt-auto">
          Edit record
        </Button>
        <Button variant="danger">Delete</Button>
      </>
    ),
  },
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "600px" } } },
  decorators: (Story) => (
    <div className="flex min-h-dvh">
      <main className="flex-1 p-20">Records</main>
      <Story />
    </div>
  ),
  render: (args) => {
    const [open, setOpen] = useState(args.open);
    return (
      <DetailPanel
        {...args}
        open={open}
        onOpenChange={(details) => {
          args.onOpenChange?.(details);
          setOpen(details.open);
        }}
        title={open ? args.title : "Record"}
      >
        {open ? args.children : <p className="m-auto text-muted">No record selected</p>}
      </DetailPanel>
    );
  },
} satisfies Meta<typeof DetailPanel>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Desktop: Story = {
  globals: { viewport: { value: "desktop" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("complementary", { name: "Expense" })).toBeVisible();
    await expect(screen.queryByRole("dialog")).toBeNull();
  },
};

export const DesktopNothingSelected: Story = {
  globals: { viewport: { value: "desktop" } },
  args: { open: false },
  play: async ({ canvas }) => {
    await expect(canvas.getByText("No record selected")).toBeVisible();
  },
};

export const Tablet: Story = {
  globals: { viewport: { value: "tablet" } },
  play: async () => {
    const panel = screen.getByRole("dialog", { name: "Expense" });
    await settled();
    await expect(panel.getBoundingClientRect().right).toBe(window.innerWidth);
  },
};

export const TabletClosing: Story = {
  globals: { viewport: { value: "tablet" } },
  play: async ({ args, userEvent }) => {
    const panel = screen.getByRole("dialog", { name: "Expense" });
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    // It slides out still showing the record, though the page has already cleared it.
    await waitFor(() => expect(panel).toHaveAttribute("data-state", "closed"));
    await expect(panel).toHaveTextContent("Fresh Basket");
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    await expect(args.onOpenChange).toHaveBeenCalledExactlyOnceWith({ open: false });
  },
};
