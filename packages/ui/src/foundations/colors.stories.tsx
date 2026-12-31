import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect } from "storybook/test";

const groups = {
  Neutral: [
    "ground",
    "surface",
    "ink",
    "ink-raised",
    "muted",
    "on-ink-muted",
    "outline-dashed",
    "control-off",
    "divider",
    "track",
    "focus",
    "scrim",
  ],
  Panel: ["panel", "on-panel"],
  "Lime acts": ["lime", "lime-soft", "lime-deep", "on-lime"],
  "Lavender holds": ["lavender", "lavender-mid", "lavender-soft", "lavender-wash"],
  Warning: ["warning-bg", "warning-strong", "warning-mid", "warning-text"],
  Danger: ["danger", "danger-bar", "danger-on-ink"],
  Positive: ["positive"],
};

const meta = {
  title: "Foundations/Colors",
  render: () => <Palette />,
  // The theme applies to a whole page, so each story gets its own frame in the docs.
  parameters: { docs: { story: { inline: false, height: "900px" } } },
} satisfies Meta;

export default meta;

function Palette() {
  return (
    <div className="grid gap-20">
      {Object.entries(groups).map(([group, names]) => (
        <section key={group}>
          <h2>{group}</h2>
          <ul className="flex flex-wrap gap-16">
            {names.map((name) => (
              <li key={name}>
                <div
                  className="size-[96px] border border-track"
                  style={{ background: `var(--color-${name})` }}
                />
                {name}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

export const Light: StoryObj = { globals: { theme: "light" } };

export const Dark: StoryObj = {
  globals: { theme: "dark" },
  play: async () => {
    await expect(getComputedStyle(document.body).backgroundColor).toBe("rgb(15, 18, 19)");
  },
};
