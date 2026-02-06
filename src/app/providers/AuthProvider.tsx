import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadSession, saveSession, clearSession } from "../../lib/secureSession";

type AuthState = {
  session: any | null;
  isLoading: boolean;
  isLocked: boolean;
  setLocked: (v: boolean) => void;
  setSessionAndPersist: (session: any | null) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<any | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isLocked, setIsLocked] = useState(false);

  useEffect(() => {
    (async () => {
      const s = await loadSession();
      setSession(s);
      // if session exists, we lock app (PIN unlock)
      setIsLocked(!!s);
      setIsLoading(false);
    })();
  }, []);

  const setSessionAndPersist = async (s: any | null) => {
    setSession(s);
    if (s) await saveSession(s);
    else await clearSession();
  };

  const logout = async () => {
    await setSessionAndPersist(null);
    setIsLocked(false);
  };

  const value = useMemo(
    () => ({
      session,
      isLoading,
      isLocked,
      setLocked: setIsLocked,
      setSessionAndPersist,
      logout,
    }),
    [session, isLoading, isLocked]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
