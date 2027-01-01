import type { Ledger } from "@kaget/core/ledger";
import {
  MutationCache,
  QueryClient,
  queryOptions,
  useMutation,
  useSuspenseQuery,
} from "@tanstack/react-query";
import { type Change, change } from "./change";
import { readLedger } from "./db";

export const ledgerQuery = queryOptions({ queryKey: ["ledger"], queryFn: readLedger });

/** Everything stored. The `/app` route loads it first, so screens never wait for it. */
export function useLedger(): Ledger {
  return useSuspenseQuery(ledgerQuery).data;
}

/**
 * Saves a change: `mutate((ledger) => addWallet(ledger, input))`. When it succeeds, the screens
 * already show the new data. A change the rules don't allow ends up in `error` as a `Refusal`.
 */
export function useChange() {
  return useMutation<void, Error, Change>({ mutationFn: change });
}

const CHANNEL = "kaget-changes";

export function createQueryClient(): QueryClient {
  const channel = new BroadcastChannel(CHANNEL);

  const client: QueryClient = new QueryClient({
    defaultOptions: {
      // The data is on this device. Being offline must not pause anything, and only our own changes
      // make it stale.
      queries: { networkMode: "always", staleTime: Infinity, gcTime: Infinity, retry: false },
      mutations: { networkMode: "always" },
    },
    mutationCache: new MutationCache({
      onSuccess: () => {
        channel.postMessage("changed");
        return client.invalidateQueries();
      },
    }),
  });

  // Another tab saved something.
  channel.onmessage = () => client.invalidateQueries();
  return client;
}
