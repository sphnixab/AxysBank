import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { loadSession, saveSession, clearSession } from "../../lib/secureSession";
import { supabase } from "../../lib/supabase";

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

  // ✅ Bootstrap: load session from secure storage and set it into Supabase
  useEffect(() => {
    (async () => {
      try {
        const s = await loadSession();
        setSession(s);

        if (s?.access_token && s?.refresh_token) {
          // Keep Supabase client in sync so it can refresh tokens automatically
          await supabase.auth.setSession({
            access_token: s.access_token,
            refresh_token: s.refresh_token,
          });

          // If session exists, lock the app (require PIN/biometric)
          setIsLocked(true);
        } else {
          setIsLocked(false);
        }
      } catch (e) {
        console.log("Auth bootstrap error:", e);
        setSession(null);
        setIsLocked(false);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  // ✅ Auto-persist when Supabase updates session (refresh, login, logout)
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
      try {
        setSession(newSession);

        if (newSession) {
          await saveSession(newSession);
          setIsLocked(true); // always lock after getting a valid session
        } else {
          await clearSession();
          setIsLocked(false);
        }
      } catch (e) {
        console.log("Auth state change error:", e);
      }
    });

    return () => {
      data.subscription.unsubscribe();
    };
  }, []);

  const setSessionAndPersist = async (s: any | null) => {
    setSession(s);

    if (s) {
      await saveSession(s);

      // also ensure supabase knows
      if (s?.access_token && s?.refresh_token) {
        await supabase.auth.setSession({
          access_token: s.access_token,
          refresh_token: s.refresh_token,
        });
      }

      setIsLocked(true);
    } else {
      await clearSession();
      setIsLocked(false);
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      console.log("Supabase signOut error:", e);
    } finally {
      await setSessionAndPersist(null);
    }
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
