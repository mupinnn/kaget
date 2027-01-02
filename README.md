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

- `apps/web`: Vite, React, TanStack Router and Query. Routes live in `src/routes`:
  the landing page is `/` and the app is everything under `/app`.
- `packages/core`: the money rules (`@kaget/core/ledger`). Plain functions, no React and no database.
- `packages/ui`: components (`@kaget/ui/button`) with their stories and the Tailwind entry point.
- `packages/utils`: shared helpers (`@kaget/utils/cn`).

Packages export TypeScript source directly, so there is no package build step.
Versions shared between packages live in the `catalog` in `pnpm-workspace.yaml`.

## Data model

KaGet has no server. Everything is in IndexedDB in the user's browser, through
[Dexie](https://dexie.org).

- **Money lives only in wallets.** Budgets and goals reserve part of a wallet. Free money is the
  balance minus what is budgeted and locked, and it never goes below zero.
- **Only inputs are stored**: opening balances, records, and what was set aside or taken back. Every
  balance is worked out from them in `packages/core/src/ledger.ts`, which also describes each table.
- **Amounts are whole numbers** of the smallest unit: cents for USD and EUR, rupiah for IDR.
- **Dates are local `YYYY-MM-DD` text**, and budget months are `YYYY-MM`. With a start on the 25th,
  25 January to 24 February is `2027-02`.

Reading and saving are in `apps/web/src/data`:

- One query loads the whole ledger. Screens call `useLedger()` and work out what they show.
- To save, pass `useChange()` a function from the old ledger to the new one:
  `save.mutate((ledger) => addWallet(ledger, input))`. One transaction reads, checks the rules and
  saves the rows that differ. A change that isn't allowed throws a `Refusal` and saves nothing.
- To change what is stored, add a new Dexie version in `db.ts` with an upgrade. Then update the
  checks in `packages/core/src/backup.ts`, raise its version, and convert older backups there.

## Offline

`apps/web/src/sw.ts` is the service worker. It runs only in the production build, so to try it use
`pnpm build` and then `pnpm --filter @kaget/web preview`.

- The whole app is stored on the device at the first visit. A new version is downloaded in the
  background, and a toast offers it. Update reloads every open tab, even with a form open. Without
  it, the new version takes over once all tabs and windows of KaGet are closed.
- KaGet looks for a new version when it opens, and when it returns to the foreground, at most once
  an hour.
- The host must serve `sw.js` and `index.html` without long caching, and `index.html` for unknown
  paths.
- Reminders use Periodic Background Sync, which only Chromium browsers have, and only for an
  installed app. The browser decides when it runs: at most about twice a day, less for apps that are
  rarely used. To trigger it by hand, open DevTools, then Application, Service workers, and send a
  periodic sync with the tag `kaget-reminders`.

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
