import type { Ledger } from "@kaget/core/ledger";
import { emptyLedger } from "@kaget/core/ledger";
import { sampleLedger } from "@kaget/core/sample";
import { createMemoryHistory } from "@tanstack/react-router";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, test } from "vitest";
import { App } from "./app";
import { change } from "./data/change";
import { db } from "./data/db";
import { createAppRouter } from "./router";

beforeEach(async () => {
  await db.delete();
  await db.open();
});
afterEach(cleanup);

async function open(path: string, ledger: Ledger = emptyLedger) {
  await change(() => ledger);
  const history = createMemoryHistory({ initialEntries: [path] });
  render(<App router={createAppRouter({ history })} />);
  return history;
}

test("asks for the first setup when there is no data", async () => {
  const history = await open("/records");
  expect(await screen.findByRole("heading", { name: /where is your money/i })).toBeTruthy();
  expect(history.location.pathname).toBe("/setup");
});

test("greets the user once set up", async () => {
  const history = await open("/setup", sampleLedger());
  expect(await screen.findByRole("heading", { name: "Hello, Alex" })).toBeTruthy();
  expect(history.location.pathname).toBe("/");
  expect(screen.getByText("$2,102")).toBeTruthy();
  expect(screen.getByText("On budget")).toBeTruthy();
});

test("says so when a page doesn't exist", async () => {
  await open("/nothing-here", sampleLedger());
  expect(await screen.findByRole("heading", { name: "Page not found" })).toBeTruthy();
});
