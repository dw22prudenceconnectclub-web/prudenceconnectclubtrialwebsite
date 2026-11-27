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
import { backendConfigured, supabase } from "@/lib/supabase";
import type { Profile } from "@/lib/portal-types";

type AuthState = {
  loading: boolean;
  userId: string | null;
  email: string | null;
  profile: Profile | null;
  error: string;
};
type AuthValue = AuthState & { configured: boolean; refresh: () => Promise<void> };

const empty: AuthState = { loading: true, userId: null, email: null, profile: null, error: "" };
const AuthContext = createContext<AuthValue>({
  ...empty,
  loading: false,
  configured: false,
  refresh: async () => {},
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(
    backendConfigured ? empty : { ...empty, loading: false },
  );
  const active = useRef(true);

  const refresh = useCallback(async () => {
    if (!supabase) return;
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user ?? null;
    if (!user) {
      if (active.current)
        setState({ loading: false, userId: null, email: null, profile: null, error: "" });
      return;
    }
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id)
      .maybeSingle();
    if (active.current)
      setState({
        loading: false,
        userId: user.id,
        email: user.email ?? null,
        profile: (profile as Profile | null) ?? null,
        error: error?.message ?? "",
      });
  }, []);

  useEffect(() => {
    active.current = true;
    if (!supabase) return;
    void refresh();
    // Defer the reload: calling the client from inside this callback can deadlock it.
    const { data } = supabase.auth.onAuthStateChange(() => {
      setTimeout(() => void refresh(), 0);
    });
    return () => {
      active.current = false;
      data.subscription.unsubscribe();
    };
  }, [refresh]);

  const value = useMemo<AuthValue>(
    () => ({ ...state, configured: backendConfigured, refresh }),
    [state, refresh],
  );
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
