import { Page, type PageProps } from "./page";

/** Outside the app there is no bottom bar, and Settings may not exist yet. */
export function NotFound({ bottomBar = true }: Pick<PageProps, "bottomBar">) {
  return (
    <Page title="Page not found" bottomBar={bottomBar} settings={bottomBar}>
      <p className="text-muted">This page doesn’t exist, or what it showed was deleted.</p>
    </Page>
  );
}
