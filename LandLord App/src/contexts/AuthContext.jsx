import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import authService from '../api/services/auth.service.js';
import { setTokens, clearTokens, hasSession, getRefreshToken } from '../api/auth.storage.js';
import { AUTH_SESSION_ENDED_EVENT } from '../api/sessionEnd.js';
import { disconnectSocket } from '../api/socket.client.js';
import { mapLandlordUser } from '../lib/mappers/user.mapper.js';
import ErrorTraits from '../lib/traits/error.traits.js';
import queryKeys from '../lib/queryKeys.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  /**
   * Hydrate session from stored tokens on app load.
   */
  useEffect(() => {
    let cancelled = false;

    async function hydrate() {
      if (!hasSession()) {
        setLoading(false);
        return;
      }

      try {
        const apiUser = await authService.getMe();
        if (!cancelled) {
          const mapped = mapLandlordUser(apiUser);
          if (mapped?.role !== 'LANDLORD') {
            clearTokens();
            setUser(null);
          } else {
            setUser(mapped);
            queryClient.setQueryData(queryKeys.auth.me, mapped);
          }
        }
      } catch {
        if (!cancelled) {
          clearTokens();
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
      queryClient.clear();
      const redirectTo = event?.detail?.redirectTo || '/signin';
      if (typeof window !== 'undefined' && !window.location.pathname.startsWith('/signin')) {
        window.location.assign(redirectTo);
      }
    };

    window.addEventListener(AUTH_SESSION_ENDED_EVENT, onSessionEnded);
    return () => window.removeEventListener(AUTH_SESSION_ENDED_EVENT, onSessionEnded);
  }, [queryClient]);

  /**
   * Login via POST /auth/login — stores tokens and sets user.
   * @returns {Promise<{ success: true } | { success: false, message: string, code?: string }>}
   */
  const login = useCallback(async ({ emailOrPhone, email, password }) => {
    try {
      const identifier = (emailOrPhone ?? email ?? '').trim();
      const session = await authService.login({ emailOrPhone: identifier, password });

      if (session.user?.role !== 'LANDLORD') {
        throw new ErrorTraits.ForbiddenError('This portal is for landlords only');
      }

      setTokens(session.accessToken, session.refreshToken);
      const mapped = mapLandlordUser(session.user);
      setUser(mapped);
      queryClient.setQueryData(queryKeys.auth.me, mapped);

      return { success: true };
    } catch (error) {
      const appError = ErrorTraits.normalize(error);
      return { success: false, message: appError.message, code: appError.code };
    }
  }, [queryClient]);

  /**
   * Register via POST /auth/register/landlord and sign in immediately.
   * @returns {Promise<{ success: true, message?: string } | { success: false, message: string, code?: string }>}
   */
  const register = useCallback(async (payload) => {
    try {
      const result = await authService.registerLandlord({
        fullName: payload.fullName,
        email: payload.email?.trim() || null,
        phone: payload.phone?.trim() || null,
        address: payload.address,
        city: payload.city,
        password: payload.password,
        businessName: payload.businessName ?? undefined,
      });

      if (result.accessToken && result.refreshToken && result.user) {
        setTokens(result.accessToken, result.refreshToken);
        const mapped = mapLandlordUser(result.user);
        setUser(mapped);
        queryClient.setQueryData(queryKeys.auth.me, mapped);
      }

      return { success: true, message: result.message };
    } catch (error) {
      const appError = ErrorTraits.normalize(error);
      return { success: false, message: appError.message, code: appError.code };
    }
  }, [queryClient]);

  /**
   * Logout — calls API then clears local session and query cache.
   */
  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // Always clear local session even if API logout fails
    } finally {
      clearTokens();
      disconnectSocket();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  /**
   * Re-fetch GET /auth/me and sync header/session user state.
   */
  const refreshUser = useCallback(async () => {
    const apiUser = await authService.getMe();
    const mapped = mapLandlordUser(apiUser);
    setUser(mapped);
    queryClient.setQueryData(queryKeys.auth.me, mapped);
    return mapped;
  }, [queryClient]);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
