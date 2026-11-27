import { useSyncExternalStore } from "react";
import { isDemoMode } from "@/lib/portal-api";

const subscribe = () => () => {};
const serverSnapshot = () => false;

/**
 * `?demo=1` is only visible in the browser, so reading it during render would make SSR and
 * hydration disagree. React uses the server snapshot while hydrating, then switches to the
 * real client value.
 */
export function useDemoMode() {
  return useSyncExternalStore(subscribe, isDemoMode, serverSnapshot);
}
