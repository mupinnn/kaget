import type { Meta, StoryObj } from "@storybook/react-vite";

const names = [
  "bar",
  "chip",
  "input",
  "control",
  "field",
  "tile",
  "card",
  "pill",
  "hero",
  "button",
  "sheet",
  "nav",
];

const meta = { title: "Foundations/Radius" } satisfies Meta;

export default meta;

export const Radius: StoryObj = {
  render: () => (
    <ul className="grid grid-cols-3 gap-16">
      {names.map((name) => (
        <li
          key={name}
          className="flex h-[66px] w-[96px] items-center justify-center bg-ink text-surface"
          style={{ borderRadius: `var(--radius-${name})` }}
        >
          {name}
        </li>
      ))}
    </ul>
  ),
};
