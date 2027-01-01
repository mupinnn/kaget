import { Accordion } from "@kaget/ui/accordion";
import { IconButton } from "@kaget/ui/icon-button";
import { MoonIcon, SunIcon } from "@kaget/ui/icons";
import { LogoMark } from "@kaget/ui/logo";
import { cn } from "@kaget/utils/cn";
import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useLandingTheme } from "../../lib/landing-theme";
import { BudgetScreen, GoalScreen, HomeScreen, LeftoversScreen, RecordScreen } from "./screens";

/*
 * Type here is larger than in the app, so its sizes are not tokens. They are in rem to follow the
 * browser's font size setting.
 */
const heading = "font-display text-[clamp(2rem,4.5vw,3rem)] leading-[1.1] font-bold text-balance";

const container = "mx-auto w-full max-w-[1120px] px-[24px]";

const pill =
  "flex min-h-[56px] items-center rounded-[28px] px-[30px] font-bold transition-colors duration-100";

const features: { title: string; text: string; screen: ReactNode }[] = [
  {
    title: "One budget, many wallets",
    text: "Split your food budget across two banks if that’s how you really pay. Nothing moves between accounts. KaGet only remembers which part is for food.",
    screen: <BudgetScreen />,
  },
  {
    title: "Goals that stay put",
    text: "Money you put toward a goal is locked, so it never looks spendable. If plans change, take back all of it or part of it.",
    screen: <GoalScreen />,
  },
  {
    title: "Record it in seconds",
    text: "Expense, income or transfer, with a note and any transfer fee. One shopping trip can be split into items, each with its own budget.",
    screen: <RecordScreen />,
  },
  {
    title: "A new month, your call",
    text: "Decide what happens to leftovers, budget by budget. If a wallet can’t cover its share, KaGet tells you and never takes it from another one without asking.",
    screen: <LeftoversScreen />,
  },
];

const promises = [
  {
    title: "Stays in your browser",
    text: "There’s no sign-up. What you enter is stored on the device you use.",
  },
  {
    title: "Works offline",
    text: "Install it like an app and open it without a connection.",
  },
  {
    title: "Easy to take with you",
    text: "Save a full backup file to restore later, or export your transactions as CSV.",
  },
];

const questions = [
  {
    id: "bank",
    title: "Does KaGet connect to my bank?",
    content: "No. You enter your balances and records yourself.",
  },
  {
    id: "devices",
    title: "What if I clear my browser or change devices?",
    content:
      "Your data lives only in that browser and doesn’t sync. Save a backup file first, then restore it on the other side.",
  },
  {
    id: "currency",
    title: "Can I use more than one currency?",
    content: "One currency for now. You can change it until you save your first record.",
  },
  {
    id: "theme",
    title: "Is there a dark theme?",
    content: "Yes. It follows your device, or you can pick one in Settings.",
  },
];

function OpenKaGet({ className }: { className?: string }) {
  return (
    <Link
      to="/app"
      className={cn(pill, "bg-lime text-on-lime hover:bg-lime-deep active:bg-lime-deep", className)}
    >
      Open KaGet
    </Link>
  );
}

/** What KaGet is, for people who don't use it yet. Shows sample data, never the user's own. */
export function LandingPage() {
  const { dark, toggle } = useLandingTheme();

  return (
    <div className="overflow-hidden text-[1.0625rem] leading-normal">
      <header className={cn(container, "flex flex-wrap items-center justify-between gap-12 py-20")}>
        <span className="flex items-center gap-10 font-display text-[1.5rem] font-bold">
          <LogoMark aria-hidden="true" className="h-[34px]" />
          KaGet
        </span>
        <nav
          aria-label="Main"
          className="flex items-center gap-[24px] text-body-strong font-semibold"
        >
          <a href="#how" className="hover:underline max-[600px]:hidden">
            How it works
          </a>
          <a href="#data" className="hover:underline max-[600px]:hidden">
            Your data
          </a>
          <a href="#faq" className="hover:underline max-[600px]:hidden">
            Questions
          </a>
          <div className="flex items-center gap-10">
            <IconButton label="Dark theme" aria-pressed={dark} onClick={toggle}>
              {dark ? <SunIcon /> : <MoonIcon />}
            </IconButton>
            <Link
              to="/app"
              className="flex min-h-touch items-center rounded-pill bg-panel px-20 text-on-panel transition-colors duration-100 hover:bg-ink-raised active:bg-ink-raised"
            >
              Open KaGet
            </Link>
          </div>
        </nav>
      </header>

      <main>
        <section
          className={cn(container, "flex flex-wrap items-center gap-[56px] pt-[40px] pb-[88px]")}
        >
          <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-22">
            <p className="font-bold text-muted">Kawan Budget, your budget buddy</p>
            <h1 className="font-display text-[clamp(2.75rem,7vw,5rem)] leading-[1.02] font-bold tracking-[-0.02em] text-balance">
              Know what’s really free to spend.
            </h1>
            <p className="max-w-[30em] text-[1.25rem] text-muted">
              Keep every bank account and your cash in one place. Set money aside for the month,
              lock what you’re saving, and see what’s left over.
            </p>
            <div className="flex flex-wrap gap-12">
              <OpenKaGet />
              <a
                href="#how"
                className={cn(pill, "bg-surface px-[26px] hover:bg-lime-soft active:bg-lime-soft")}
              >
                See how it works
              </a>
            </div>
            <p className="text-[0.9375rem] text-muted">
              No account needed. Your data stays in your browser.
            </p>
          </div>
          <div className="flex min-w-0 flex-[1_1_320px] justify-center">
            <HomeScreen />
          </div>
        </section>

        <section id="how" className="bg-surface py-[88px]">
          <div className={cn(container, "flex flex-col gap-[72px]")}>
            <h2 className={cn(heading, "max-w-[14em]")}>
              Your money stays where it is. KaGet keeps track of what it’s for.
            </h2>
            {features.map(({ title, text, screen }) => (
              <div
                key={title}
                className="flex flex-col gap-[48px] md:flex-row md:items-center md:odd:flex-row-reverse"
              >
                <div className="min-w-0 flex-1">
                  <h3 className="mb-12 font-display text-figure-md text-balance">{title}</h3>
                  <p className="text-muted">{text}</p>
                </div>
                <div className="flex min-w-0 flex-1 justify-center">{screen}</div>
              </div>
            ))}
          </div>
        </section>

        <section id="data" className={cn(container, "flex flex-col gap-[36px] py-[88px]")}>
          <h2 className={heading}>Your data is yours</h2>
          <div className="flex flex-wrap gap-16">
            {promises.map(({ title, text }) => (
              <div key={title} className="flex-[1_1_240px] rounded-hero bg-surface p-[26px]">
                <h3 className="mb-8 text-[1.25rem] font-bold">{title}</h3>
                <p className="text-[1rem] text-muted">{text}</p>
              </div>
            ))}
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-[760px] px-[24px] pb-[88px]">
          <h2 className="mb-[24px] font-display text-[2.25rem] leading-normal font-bold">
            Questions
          </h2>
          <Accordion items={questions} defaultValue={["bank"]} />
        </section>

        <section className={cn(container, "pb-[40px]")}>
          <div className="flex flex-col items-center gap-[18px] rounded-[40px] bg-panel px-[24px] py-[64px] text-center text-on-panel [--color-focus:var(--color-lime)]">
            <LogoMark aria-hidden="true" className="h-[110px]" />
            <h2 className={heading}>Start with one wallet.</h2>
            <p className="text-on-ink-muted">
              Add what’s in it today. Budgets and goals can come after.
            </p>
            <OpenKaGet className="px-[34px]" />
          </div>
        </section>
      </main>

      <footer
        className={cn(
          container,
          "flex flex-wrap justify-between gap-8 pb-[32px] text-body text-muted max-[600px]:flex-col max-[600px]:items-center max-[600px]:text-center",
        )}
      >
        <span>© {new Date().getFullYear()} KaGet: Kawan Budget.</span>
        <span>
          Created by{" "}
          <a
            href="https://github.com/mupinnn"
            className="font-bold text-ink underline underline-offset-2 hover:no-underline"
          >
            @mupinnn
          </a>
        </span>
      </footer>
    </div>
  );
}
