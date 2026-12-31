import type { Meta, StoryObj } from "@storybook/react-vite";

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
  ],
  "Lime acts": ["lime", "lime-soft", "lime-deep"],
  "Lavender holds": ["lavender", "lavender-mid", "lavender-soft", "lavender-wash"],
  Warning: ["warning-bg", "warning-strong", "warning-mid", "warning-text"],
  Danger: ["danger", "danger-bar", "danger-on-ink"],
  Positive: ["positive"],
};

const meta = { title: "Foundations/Colors" } satisfies Meta;

export default meta;

export const Colors: StoryObj = {
  render: () => (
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
  ),
};
