import type { Ledger, Split } from "./ledger";

const usd = (dollars: number) => Math.round(dollars * 100);

/**
 * The example data from the design canvas on 12 January 2027: $4,325 in four wallets, with $723
 * budgeted, $1,500 locked and $2,102 free. For tests.
 */
export function sampleLedger(): Ledger {
  const month = "2027-01";
  const budget = (id: string, name: string, order: number, split: Split) => ({
    budget: {
      id,
      name,
      order,
      month,
      amount: Object.values(split).reduce((a, b) => a + b, 0),
      repeats: true,
      leftover: "return" as const,
      split,
    },
    fundings: Object.entries(split).map(([walletId, amount]) => ({
      id: `${id}-${walletId}`,
      budgetId: id,
      month,
      walletId,
      amount,
      kind: "fund" as const,
    })),
  });
  const budgets = [
    budget("food", "Food", 0, { main: usd(360), second: usd(240) }),
    budget("bills", "Rent and bills", 1, { main: usd(950) }),
    budget("transport", "Transport", 2, { cash: usd(75), ewallet: usd(75) }),
    budget("fun", "Fun", 3, { second: usd(200) }),
  ];
  const expense = (id: string, date: string, walletId: string, budgetId: string, dollars: number) =>
    ({
      id,
      type: "expense",
      date,
      createdAt: 0,
      walletId,
      budgetId,
      amount: usd(dollars),
      note: "",
    }) as const;
  const move = (id: string, goalId: string, walletId: string, dollars: number) => ({
    id,
    goalId,
    walletId,
    amount: usd(dollars),
    date: "2027-01-01",
  });

  return {
    settings: {
      id: "settings",
      name: "Alex",
      currency: "USD",
      monthStarts: [{ month, day: 1 }],
      incomeSources: ["Salary", "Freelance", "Gift", "Other"],
      leftover: "return",
      theme: "system",
      hideAmounts: false,
      remindMonthStart: false,
      remindDaily: false,
    },
    wallets: [
      // Openings are the design's balances with this month's spending added back.
      { id: "main", name: "Main Bank", type: "bank", opening: usd(2400 + 930), order: 0 },
      { id: "second", name: "Second Bank", type: "bank", opening: usd(1650 + 192), order: 1 },
      { id: "cash", name: "Cash", type: "cash", opening: usd(180 + 35), order: 2 },
      { id: "ewallet", name: "E-wallet", type: "ewallet", opening: usd(95 + 20), order: 3 },
    ],
    budgets: budgets.map((entry) => entry.budget),
    fundings: budgets.flatMap((entry) => entry.fundings),
    goals: [
      { id: "laptop", name: "New laptop", target: usd(1500), order: 0 },
      { id: "emergency", name: "Emergency fund", target: usd(2000), order: 1 },
    ],
    goalMoves: [
      move("m1", "laptop", "main", 400),
      move("m2", "laptop", "second", 500),
      move("m3", "emergency", "second", 600),
    ],
    records: [
      expense("r1", "2027-01-08", "main", "food", 150),
      expense("r2", "2027-01-12", "second", "food", 72),
      expense("r3", "2027-01-01", "main", "bills", 780),
      expense("r4", "2027-01-05", "cash", "transport", 35),
      expense("r5", "2027-01-06", "ewallet", "transport", 20),
      expense("r6", "2027-01-07", "second", "fun", 120),
    ],
    months: [{ month, skipped: [] }],
  };
}
