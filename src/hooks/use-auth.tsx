import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { backendConfigured } from "@/lib/supabase";
import { getAuthSnapshot, subscribeAuth } from "@/lib/portal-api";
import type { Profile } from "@/lib/portal-types";
import { useDemoMode } from "./use-demo-mode";

type AuthState = {
  loading: boolean;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  error: string;
};
type AuthValue = AuthState & { configured: boolean; demo: boolean; refresh: () => Promise<void> };

const empty: AuthState = { loading: true, userId: null, email: null, profile: null, error: "" };
const AuthContext = createContext<AuthValue>({
  ...empty,
  loading: false,
  configured: false,
  demo: false,
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  // Start as loading on both server and client so hydration matches; the effect resolves it.
  const [state, setState] = useState<AuthState>(empty);
  const active = useRef(true);
  const demo = useDemoMode();

  const refresh = useCallback(async () => {
    try {
      const snapshot = await getAuthSnapshot();
      if (active.current) setState({ loading: false, ...snapshot, error: "" });
    } catch (e) {
      if (active.current)
        setState({
          loading: false,
          userId: null,
          email: null,
          profile: null,
          error: e instanceof Error ? e.message : "Could not load your session.",
        });
    }
  }, []);

  useEffect(() => {
    active.current = true;
    if (!backendConfigured && !demo) {
      setState({ ...empty, loading: false });
      return () => {
        active.current = false;
      };
    }
    void refresh();
    // Defer the reload: calling the client from inside this callback can deadlock it.
    const unsubscribe = subscribeAuth(() => setTimeout(() => void refresh(), 0));
    return () => {
      active.current = false;
      unsubscribe();
    };
  }, [demo, refresh]);

  const value = useMemo<AuthValue>(
    () => ({ ...state, configured: backendConfigured || demo, demo, refresh }),
    [state, demo, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
