/** "Main Bank, Cash and E-wallet". */
export const joinNames = (names: string[]): string =>
  new Intl.ListFormat("en-GB", { type: "conjunction" }).format(names);
