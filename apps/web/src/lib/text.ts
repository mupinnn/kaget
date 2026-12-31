/** "Main Bank, Cash and E-wallet". */
export const joinNames = (names: string[]): string =>
  new Intl.ListFormat("en-GB", { type: "conjunction" }).format(names);

/** "1 wallet", "4 wallets". */
export const count = (amount: number, word: string): string =>
  `${amount} ${word}${amount === 1 ? "" : "s"}`;
