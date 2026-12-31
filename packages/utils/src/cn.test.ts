import { expect, test } from "vitest";
import { cn } from "./cn";

test("drops falsy values", () => {
  expect(cn("flex", false, undefined, "gap-2")).toBe("flex gap-2");
});

test("lets later Tailwind classes override earlier ones", () => {
  expect(cn("px-2 py-1", "px-4")).toBe("py-1 px-4");
});

test("tells text styles apart from text colors", () => {
  expect(cn("text-body text-ink", "text-caption")).toBe("text-ink text-caption");
});

test("knows the design system's radius, shadow and size names", () => {
  expect(cn("rounded-card shadow-hero h-touch", "rounded-pill h-button")).toBe(
    "shadow-hero rounded-pill h-button",
  );
});
