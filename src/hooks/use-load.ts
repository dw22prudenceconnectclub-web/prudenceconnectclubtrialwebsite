import { useCallback, useEffect, useRef, useState } from "react";

/** Runs an async loader on mount and exposes `reload`. Errors become a message, never a crash. */
export function useLoad<T>(loader: () => Promise<T>, initial: T) {
  const [data, setData] = useState<T>(initial);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const latest = useRef(loader);
  latest.current = loader;

  const reload = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      setData(await latest.current());
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void reload();
  }, [reload]);

  return { data, loading, error, reload };
}

/** Wraps a user action: tracks busy state and reports failures as a message. */
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const run = useCallback(async (action: () => Promise<void>) => {
    setBusy(true);
    setError("");
    try {
      await action();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
      return false;
    } finally {
      setBusy(false);
    }
  }, []);
  return { busy, error, run };
}
