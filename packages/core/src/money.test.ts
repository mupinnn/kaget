import { expect, test } from "vitest";
import { formatCompact, formatMoney, formatTyped, moneyToText, parseMoney } from "./money";

test("reads typed amounts", () => {
  expect(parseMoney("24.5", "USD")).toBe(2450);
  expect(parseMoney("1,234.56", "EUR")).toBe(123456);
  expect(parseMoney("50000", "IDR")).toBe(50000);
  expect(parseMoney("Rp 2,500,000", "IDR")).toBe(2_500_000);
  expect(parseMoney("", "USD")).toBe(0);
  expect(parseMoney(0.29, "USD")).toBe(29);
});

test("turns amounts back into input text", () => {
  expect(moneyToText(2450, "USD")).toBe("24.5");
  expect(moneyToText(50000, "IDR")).toBe("50000");
});

test("formats amounts", () => {
  expect(formatMoney(210200, "USD")).toBe("$2,102");
  expect(formatMoney(1890, "USD")).toBe("$18.90");
  expect(formatMoney(-3200, "USD", { cents: "always" })).toBe("−$32.00");
  expect(formatMoney(320000, "USD", { cents: "always", sign: "always" })).toBe("+$3,200.00");
  expect(formatMoney(100_000_000, "IDR", { cents: "always" })).toBe("Rp 100,000,000");
});

test("shortens amounts from 100,000, rounding down", () => {
  expect(formatCompact(99_999_99, "USD")).toBe("$99,999.99");
  expect(formatCompact(100_000_00, "USD")).toBe("$100K");
  expect(formatCompact(999_999_99, "USD")).toBe("$999.99K");
  expect(formatCompact(99_999, "IDR")).toBe("Rp 99,999");
  expect(formatCompact(150_000, "IDR")).toBe("Rp 150K");
  expect(formatCompact(1_000_000_00, "USD")).toBe("$1M");
  expect(formatCompact(1_150_000, "IDR")).toBe("Rp 1.15M");
  expect(formatCompact(12_349_999, "IDR")).toBe("Rp 12.34M");
  expect(formatCompact(999_999_999, "IDR")).toBe("Rp 999.99M");
  expect(formatCompact(2_500_000_000, "IDR")).toBe("Rp 2.5B");
  expect(formatCompact(-1_239_999, "IDR")).toBe("−Rp 1.23M");
  expect(formatCompact(1_234_000_000_000_000, "IDR")).toBe("Rp 1234T");
});

test("formats an amount while it is typed", () => {
  expect(formatTyped("", "USD")).toBe("$0");
  expect(formatTyped("1234.", "USD")).toBe("$1,234.");
  expect(formatTyped("0.50", "EUR")).toBe("€0.50");
  expect(formatTyped("100000000", "IDR")).toBe("Rp 100,000,000");
});
