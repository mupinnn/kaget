import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";
import { Notice } from "./notice";

const meta = {
  component: Notice,
  args: {
    children: "Not enough free money in Cash. Choose a budget to use.",
    className: "w-[350px]",
  },
} satisfies Meta<typeof Notice>;

export default meta;

export const Default: StoryObj<typeof meta> = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("status")).toBeVisible();
  },
};
