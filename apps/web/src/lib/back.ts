import { type LinkProps, useNavigate, useRouter } from "@tanstack/react-router";

/** Goes back to where the user came from, or to `fallback` when the app opened here. */
export function useBack(fallback: Pick<LinkProps, "to">): () => void {
  const router = useRouter();
  const navigate = useNavigate();
  return () => (router.history.canGoBack() ? router.history.back() : navigate(fallback));
}
