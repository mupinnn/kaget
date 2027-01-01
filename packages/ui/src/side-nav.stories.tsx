import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { BudgetsIcon, GoalsIcon, HomeIcon, RecordsIcon, WalletsIcon } from "./icons";
import { SideNav, SideNavAdd, SideNavItem, SideNavProfile } from "./side-nav";

const meta = {
  component: SideNav,
  subcomponents: { SideNavItem, SideNavAdd, SideNavProfile },
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "560px" } } },
  args: {
    className: "h-dvh",
    action: <SideNavAdd href="#record" />,
    footer: <SideNavProfile href="#settings" name="Alex" />,
    children: (
      <>
        <SideNavItem href="#home" icon={<HomeIcon />} aria-current="page">
          Home
        </SideNavItem>
        <SideNavItem href="#records" icon={<RecordsIcon />}>
          Records
        </SideNavItem>
        <SideNavItem href="#budgets" icon={<BudgetsIcon />} marker="Action needed">
          Budgets
        </SideNavItem>
        <SideNavItem href="#goals" icon={<GoalsIcon />}>
          Goals
        </SideNavItem>
        <SideNavItem href="#wallets" icon={<WalletsIcon />}>
          Wallets
        </SideNavItem>
      </>
    ),
  },
} satisfies Meta<typeof SideNav>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Full: Story = {
  globals: { viewport: { value: "desktop" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation").getBoundingClientRect().width).toBe(232);
    await expect(canvas.getByText("Alex")).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Budgets Action needed" })).toBeVisible();
  },
};

export const NoName: Story = {
  globals: { viewport: { value: "desktop" } },
  args: { footer: <SideNavProfile href="#settings" name="" /> },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("link", { name: "Settings" })).toBeVisible();
  },
};

export const Slim: Story = {
  globals: { viewport: { value: "tablet" } },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("navigation").getBoundingClientRect().width).toBe(88);
    await expect(canvas.getByText("Alex")).not.toBeVisible();
    // Icon-only links still have names.
    await expect(canvas.getByRole("link", { name: "Record" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Settings" })).toBeVisible();
  },
};
