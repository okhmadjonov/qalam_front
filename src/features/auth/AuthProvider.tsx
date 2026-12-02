import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { authApi } from "@/api/auth.api";
import { refreshAccessToken, setSessionExpiredHandler } from "@/api/client";
import { tokenStore } from "@/api/tokenStore";
import { useToast } from "@/components/ui";
import type { LoginPayload, LoginResponse, RegisterPayload, User } from "@/types/api";

import { AuthContext, type AuthContextValue, type AuthStatus } from "./authContext";
import { broadcastSessionEvent, subscribeSessionEvents } from "./sessionChannel";

interface AuthState {
  status: AuthStatus;
  user: User | null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const toast = useToast();
  const [state, setState] = useState<AuthState>({ status: "loading", user: null });
  const statusRef = useRef<AuthStatus>("loading");

  useEffect(() => {
    statusRef.current = state.status;
  }, [state.status]);

  /**
   * Token va keshni tozalaydi. Kesh tozalanadi, chunki nashr sahifalaridagi
   * "download_status" kabi ma'lumotlar userga bog'liq.
   */
  const clearSession = useCallback(() => {
    tokenStore.clear();
    queryClient.clear();
    setState({ status: "unauthenticated", user: null });
  }, [queryClient]);

  /** Sahifa ochilganda httpOnly cookie orqali sessiyani tiklash (mehmon bo'lsa 401 qaytadi) */
  const restoreSession = useCallback(async () => {
    try {
      await refreshAccessToken();
      const me = await authApi.me();
      setState({ status: "authenticated", user: me });
    } catch {
      tokenStore.clear();
      setState({ status: "unauthenticated", user: null });
    }
  }, []);

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect
    void restoreSession();
  }, [restoreSession]);

  useEffect(() => {
    setSessionExpiredHandler(() => {
      if (statusRef.current === "authenticated") {
        toast.info("Sessiya tugadi. Iltimos, qaytadan kiring.");
      }
      clearSession();
    });
    return () => setSessionExpiredHandler(null);
  }, [clearSession, toast]);

  useEffect(() => {
    return subscribeSessionEvents((event) => {
      if (event === "logout") {
        clearSession();
      } else if (event === "login" && statusRef.current !== "authenticated") {
        queryClient.clear();
        void restoreSession();
      }
    });
  }, [clearSession, restoreSession, queryClient]);

  const startSession = useCallback(
    (data: LoginResponse) => {
      tokenStore.set(data.access);
      queryClient.clear();
      setState({ status: "authenticated", user: data.user });
      broadcastSessionEvent("login");
    },
    [queryClient],
  );

  const login = useCallback(
    async (payload: LoginPayload) => {
      startSession(await authApi.login(payload));
    },
    [startSession],
  );

  const register = useCallback(
    async (payload: RegisterPayload) => {
      // backend ro'yxatdan o'tgan zahoti tokenlarni beradi
      startSession(await authApi.register(payload));
    },
    [startSession],
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // server javob bermasa ham lokal sessiyani tozalaymiz
    }
    clearSession();
    broadcastSessionEvent("logout");
  }, [clearSession]);

  const setUser = useCallback((user: User) => {
    setState((prev) => (prev.status === "authenticated" ? { ...prev, user } : prev));
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.user,
      isStaff: state.user?.role === "superadmin" || state.user?.role === "operator",
      login,
      register,
      logout,
      setUser,
    }),
    [state, login, register, logout, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
