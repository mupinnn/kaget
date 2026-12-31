# KaGet

## Setup

Requires [Nix](https://nixos.org) with flakes, and [direnv](https://direnv.net) with nix-direnv.

```sh
direnv allow   # or: nix develop
pnpm install
```

## Commands

| Command          | What it does                                               |
| ---------------- | ---------------------------------------------------------- |
| `pnpm dev`       | Run the web app                                            |
| `pnpm storybook` | Run Storybook on port 6006                                 |
| `pnpm test`      | Vitest in every package, including all stories in Chromium |
| `pnpm test:e2e`  | Playwright against the production build                    |
| `pnpm typecheck` | Type-check every package                                   |
| `pnpm lint`      | Check linting and formatting with Biome                    |
| `pnpm lint:fix`  | Same, and apply safe fixes                                 |
| `pnpm build`     | Build the app and Storybook                                |

Lefthook (installed by `pnpm install`) runs Biome on staged files before each commit, and commitlint
checks that messages follow [Conventional Commits](https://www.conventionalcommits.org), such as
`feat(web): add login page`.

## Layout

- `apps/web`: Vite, React, TanStack Router and Query. Routes live in `src/routes`.
- `packages/ui`: components (`@kaget/ui/button`) with their stories and the Tailwind entry point.
- `packages/utils`: shared helpers (`@kaget/utils/cn`).

Packages export TypeScript source directly, so there is no package build step.
Versions shared between packages live in the `catalog` in `pnpm-workspace.yaml`.

## Design system

`packages/ui` implements the KaGet design system.
Browse it with `pnpm storybook`.

- Tokens live in `packages/ui/src/styles.css` and replace Tailwind's defaults, so `bg-red-500` or
  `p-5` produce no CSS.
- The theme follows the device. To fix it, set `data-theme="light"` or `"dark"` on `<html>`.
- Spacing names are pixels: `p-20` is 20px.
- Interactive components are built on [Ark UI](https://ark-ui.com) and take its root props.
- Overlays use the `animate-*` tokens. With reduced motion on, they only fade.
- When adding a text, radius, shadow, size or animation token, also add its name to `packages/utils/src/cn.ts`.

## Updating Playwright

Browsers come from nixpkgs, so the npm version has to match. After `nix flake update`, set both
Playwright entries in the catalog to `echo $PLAYWRIGHT_NIX_VERSION`, then run `pnpm install`.
