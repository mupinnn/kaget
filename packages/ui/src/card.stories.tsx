import type { Meta, StoryObj } from "@storybook/react-vite";
import { Card } from "./card";

const meta = {
  component: Card,
  args: { children: "Everything starts from here.", className: "w-[350px]" },
} satisfies Meta<typeof Card>;

export default meta;

export const Default: StoryObj<typeof meta> = {};
