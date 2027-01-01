import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { BottomNav, BottomNavAdd, BottomNavItem } from "./bottom-nav";
import { BudgetsIcon, GoalsIcon, HomeIcon, RecordsIcon } from "./icons";

const meta = {
  component: BottomNav,
  subcomponents: { BottomNavItem, BottomNavAdd },
  parameters: { layout: "fullscreen", docs: { story: { inline: false, height: "140px" } } },
  globals: { viewport: { value: "mobile" }, theme: "light" },
} satisfies Meta<typeof BottomNav>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  args: {
    children: (
      <>
        <BottomNavItem href="#home" icon={<HomeIcon />} aria-current="page">
          Home
        </BottomNavItem>
        <BottomNavItem href="#records" icon={<RecordsIcon />}>
          Records
        </BottomNavItem>
        <BottomNavAdd href="#record" />
        <BottomNavItem href="#budgets" icon={<BudgetsIcon />} marker="Action needed">
          Budgets
        </BottomNavItem>
        <BottomNavItem href="#goals" icon={<GoalsIcon />}>
          Goals
        </BottomNavItem>
      </>
    ),
  },
  play: async ({ canvas }) => {
    const color = (name: string) => getComputedStyle(canvas.getByRole("link", { name })).color;
    await expect(color("Home")).toBe("rgb(255, 255, 255)");
    await expect(color("Goals")).toBe("rgb(180, 187, 183)");
    await expect(canvas.getByRole("link", { name: "Budgets Action needed" })).toBeVisible();

    // The add button rises above the bar.
    const bar = canvas.getByRole("navigation").getBoundingClientRect();
    const add = canvas.getByRole("link", { name: "Record a transaction" }).getBoundingClientRect();
    await expect(add.top).toBeLessThan(bar.top);
  },
};
