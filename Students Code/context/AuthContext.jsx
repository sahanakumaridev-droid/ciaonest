"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import authService from "@/lib/api/services/auth.service";
import {
  setTokens,
  clearTokens,
  hasSession,
  getRefreshToken,
} from "@/lib/api/auth.storage";
import { AUTH_SESSION_ENDED_EVENT } from "@/lib/api/sessionEnd";
import { mapStudentUser } from "@/lib/mappers/user.mapper";
import ErrorTraits, { ForbiddenError } from "@/lib/traits/error.traits";
import queryKeys from "@/lib/queryKeys";
import { disconnectSocket } from "@/lib/api/socket.client";
import { buildAuthPageUrl } from "@/lib/auth/redirect";
import { startGoogleLogin } from "@/lib/auth/google";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [authView, setAuthView] = useState("signin");
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!hasSession()) {
        setLoading(false);
        return;
      }

      try {
        const apiUser = await authService.getMe();
        if (cancelled) return;

        const mapped = mapStudentUser(apiUser);
        if (mapped?.role !== "STUDENT") {
          clearTokens();
          setUser(null);
        } else {
          setUser(mapped);
          queryClient.setQueryData(queryKeys.auth.me, mapped);
        }
      } catch (error) {
        if (cancelled) return;
        const status = error?.statusCode ?? error?.response?.status;
        const code = error?.code;
        const hardAuthFailure =
          status === 401
          || status === 403
          || code === "UNAUTHORIZED"
          || code === "FORBIDDEN";

        // Only wipe the session on real auth failures. Network/5xx/Redis
        // blips must not destroy a still-valid refresh token.
        if (hardAuthFailure) {
          clearTokens();
          setUser(null);
        } else {
          setUser(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    hydrate();
    return () => {
      cancelled = true;
    };
  }, [queryClient]);

  useEffect(() => {
    const onSessionEnded = (event) => {
      disconnectSocket();
      clearTokens();
      setUser(null);
      setIsAuthOpen(false);
      queryClient.clear();
      const redirectTo = event?.detail?.redirectTo || "/login";
      if (typeof window !== "undefined" && !window.location.pathname.startsWith("/login")) {
        router.replace(redirectTo);
      }
    };

    window.addEventListener(AUTH_SESSION_ENDED_EVENT, onSessionEnded);
    return () => window.removeEventListener(AUTH_SESSION_ENDED_EVENT, onSessionEnded);
  }, [queryClient, router]);

  const openAuth = useCallback((view = "signin") => {
    const returnPath =
      typeof window !== "undefined"
        ? `${window.location.pathname}${window.location.search}`
        : "/dashboard";
    router.push(buildAuthPageUrl(view === "signup" ? "signup" : "login", returnPath));
  }, [router]);

  const closeAuth = useCallback(() => {
    setIsAuthOpen(false);
  }, []);

  const login = useCallback(
    async ({ emailOrPhone, email, password }) => {
      try {
        const identifier = (emailOrPhone ?? email ?? '').trim();
        const session = await authService.login({
          emailOrPhone: identifier,
          password,
        });

        if (session.user?.role !== "STUDENT") {
          throw new ForbiddenError("This portal is for students only");
        }

        setTokens(session.accessToken, session.refreshToken);
        const mapped = mapStudentUser(session.user);
        setUser(mapped);
        queryClient.setQueryData(queryKeys.auth.me, mapped);
        closeAuth();

        return { success: true };
      } catch (error) {
        const appError = ErrorTraits.normalize(error);
        return { success: false, message: appError.message, code: appError.code };
      }
    },
    [queryClient, closeAuth],
  );

  const signUp = useCallback(
    async ({
      email,
      password,
      fullName,
      phone,
      universityId,
      referralCodeUsed,
    }) => {
      try {
        const parsedUniversityId =
          universityId != null && universityId !== ""
            ? Number(universityId)
            : undefined;

        const session = await authService.registerStudent({
          email: email.trim(),
          password,
          fullName: fullName.trim(),
          phone: phone?.trim() || undefined,
          universityId: Number.isFinite(parsedUniversityId)
            ? parsedUniversityId
            : undefined,
          referralCodeUsed: referralCodeUsed?.trim() || undefined,
        });

        setTokens(session.accessToken, session.refreshToken);
        const mapped = mapStudentUser(session.user);
        setUser(mapped);
        queryClient.setQueryData(queryKeys.auth.me, mapped);
        closeAuth();

        return { success: true };
      } catch (error) {
        const appError = ErrorTraits.normalize(error);
        return { success: false, message: appError.message, code: appError.code };
      }
    },
    [queryClient, closeAuth],
  );

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      /* always clear locally */
    } finally {
      disconnectSocket();
      clearTokens();
      setUser(null);
      setIsAuthOpen(false);
      queryClient.clear();
    }
  }, [queryClient]);

  const updateProfile = useCallback(
    (patch) => {
      if (!user) return null;
      const nextUser = { ...user, ...patch };
      setUser(nextUser);
      queryClient.setQueryData(queryKeys.auth.me, nextUser);
      return nextUser;
    },
    [user, queryClient],
  );

  const loginWithGoogle = useCallback(async (returnPath) => {
    try {
      startGoogleLogin(returnPath);
      return { success: true };
    } catch {
      return {
        success: false,
        message: "Could not start Google sign-in. Please try again.",
      };
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isHydrated: !loading,
        isLoading: loading,
        isAuthOpen,
        authView,
        openAuth,
        closeAuth,
        login,
        signUp,
        logout,
        updateProfile,
        loginWithGoogle,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
