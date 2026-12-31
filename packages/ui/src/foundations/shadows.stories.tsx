import type { Meta, StoryObj } from "@storybook/react-vite";

const meta = { title: "Foundations/Shadows" } satisfies Meta;

export default meta;

export const Shadows: StoryObj = {
  render: () => <div className="rounded-hero bg-panel p-20 text-on-panel shadow-hero">hero</div>,
};
