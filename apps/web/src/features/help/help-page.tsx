import { Card } from "@kaget/ui/card";
import { Link } from "@tanstack/react-router";
import Markdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";
import { NotFound } from "../../components/not-found";
import { Page } from "../../components/page";
import { useBack } from "../../lib/back";
import { helpPages } from "./help-pages";

/** Part of the app's own files, so the pages open offline. */
const texts = import.meta.glob<string>("./pages/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
});

const components: Components = {
  // The header of the screen already shows it.
  h1: () => null,
  h2: ({ children }) => <h2 className="mt-10 font-display text-header-title">{children}</h2>,
  ul: ({ children }) => <ul className="flex list-disc flex-col gap-6 pl-20">{children}</ul>,
  ol: ({ children }) => <ol className="flex list-decimal flex-col gap-6 pl-20">{children}</ol>,
  blockquote: ({ children }) => (
    <blockquote className="rounded-input bg-ground px-14 py-12">{children}</blockquote>
  ),
  table: ({ children }) => (
    <div className="overflow-x-auto">
      <table className="w-full text-left">{children}</table>
    </div>
  ),
  th: ({ children }) => <th className="py-8 pr-12 text-caption text-muted">{children}</th>,
  td: ({ children }) => (
    <td className="border-t border-divider py-8 pr-12 align-top">{children}</td>
  ),
  // `#goals` is another page of the guide.
  a: ({ href = "", children }) =>
    href.startsWith("#") ? (
      <Link
        to="/app/help/$pageId"
        params={{ pageId: href.slice(1) }}
        className="underline underline-offset-2"
      >
        {children}
      </Link>
    ) : (
      <a href={href} className="underline underline-offset-2">
        {children}
      </a>
    ),
};

export function HelpPage({ pageId }: { pageId: string }) {
  const back = useBack({ to: "/app/help" });
  const page = helpPages.find(({ id }) => id === pageId);
  if (!page) return <NotFound />;
  return (
    <Page
      title={page.title}
      onBack={back}
      settings={false}
      bottomBar={false}
      className="md:max-w-[680px]"
    >
      <Card className="gap-12 p-16 md:p-20">
        <Markdown remarkPlugins={[remarkGfm]} components={components}>
          {texts[`./pages/${page.id}.md`]}
        </Markdown>
      </Card>
    </Page>
  );
}
