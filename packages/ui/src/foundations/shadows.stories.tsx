import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Foundations/Shadows" } satisfies Meta;

export default meta;

export const Shadows: StoryObj = {
  render: () => <div className="rounded-hero bg-ink p-20 text-surface shadow-hero">hero</div>,
};
