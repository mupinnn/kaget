import type { Meta, StoryObj } from "@storybook/react-vite";

const names = ["touch", "field", "button", "row", "fab", "nav"];

const meta = { title: "Foundations/Sizes" } satisfies Meta;

export default meta;

export const Sizes: StoryObj = {
  render: () => (
    <ul className="flex items-end gap-8">
      {names.map((name) => (
        <li
          key={name}
          className="flex items-center justify-center rounded-chip bg-lime"
          style={{ width: `var(--spacing-nav)`, height: `var(--spacing-${name})` }}
        >
          {name}
        </li>
      ))}
    </ul>
  ),
};
