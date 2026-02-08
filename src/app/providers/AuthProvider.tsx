import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { supabase } from "../../lib/supabase";
import {
  saveSession,
  clearSession,
  loadSession
} from "../../lib/secureSession";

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

  // Boot: restore session from refresh token
// Boot: restore session from refresh token
useEffect(() => {
  (async () => {
    try {
      const refreshToken = await loadSession();

      if (refreshToken) {
        
        const { data, error } = await supabase.auth.refreshSession({
          refresh_token: refreshToken,
        });

        if (error) {
          await clearSession();
          setSession(null);
          setIsLocked(false);
        } else if (data.session) {
          setSession(data.session);

          // Save the new refresh token (it may have rotated)
          if (data.session.refresh_token) {
            await saveSession(data.session.refresh_token);
          }

          setIsLocked(true);
        } else {
          await clearSession();
          setSession(null);
          setIsLocked(false);
        }
      } else {
        setSession(null);
        setIsLocked(false);
      }
    } catch (e: any) {
      await clearSession();
      setSession(null);
      setIsLocked(false);
    } finally {
      setIsLoading(false);
    }
  })();
}, []);
  // Listen to auth changes (login/logout/token refresh)
useEffect(() => {
  const { data } = supabase.auth.onAuthStateChange(async (_event, newSession) => {
    try {
      setSession(newSession);

      if (newSession?.refresh_token) {
        await saveSession(newSession.refresh_token);
        setIsLocked(true);
      } else {
        await clearSession();
        setIsLocked(false);
      }
    } catch (e) {
    }
  });

  return () => {
    data.subscription.unsubscribe();
  };
}, []);



  const setSessionAndPersist = async (s: any | null) => {
    setSession(s);

    if (s?.refresh_token) {
      await saveSession(s?.refresh_token);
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
