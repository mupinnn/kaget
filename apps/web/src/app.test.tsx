import { createMemoryHistory, RouterProvider } from "@tanstack/react-router";
import { render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import { createAppRouter } from "./router";

test("renders the home route", async () => {
  const history = createMemoryHistory({ initialEntries: ["/"] });
  render(<RouterProvider router={createAppRouter({ history })} />);

  expect(await screen.findByRole("heading", { name: "KaGet" })).toBeTruthy();
});
