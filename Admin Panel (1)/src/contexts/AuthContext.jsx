import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import authService from '../api/services/auth.service.js';
import { setTokens, clearTokens, hasSession, getRefreshToken } from '../api/auth.storage.js';
import { AUTH_SESSION_ENDED_EVENT } from '../api/sessionEnd.js';
import { mapAdminUser } from '../lib/mappers/user.mapper.js';
import ErrorTraits from '../lib/traits/error.traits.js';
import queryKeys from '../lib/queryKeys.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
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
        if (!cancelled) {
          const mapped = mapAdminUser(apiUser);
          if (mapped?.role !== 'ADMIN') {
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

  const login = useCallback(async ({ email, password }) => {
    try {
      const session = await authService.login({ email, password });

      if (session.user?.role !== 'ADMIN') {
        throw new ErrorTraits.ForbiddenError('This portal is for administrators only');
      }

      setTokens(session.accessToken, session.refreshToken);
      const mapped = mapAdminUser(session.user);
      setUser(mapped);
      queryClient.setQueryData(queryKeys.auth.me, mapped);

      return { success: true };
    } catch (error) {
      const appError = ErrorTraits.normalize(error);
      return { success: false, message: appError.message, code: appError.code };
    }
  }, [queryClient]);

  const logout = useCallback(async () => {
    const refreshToken = getRefreshToken();
    try {
      if (refreshToken) {
        await authService.logout(refreshToken);
      }
    } catch {
      // clear local session regardless
    } finally {
      clearTokens();
      setUser(null);
      queryClient.clear();
    }
  }, [queryClient]);

  const updateUser = useCallback((apiUser) => {
    const mapped = mapAdminUser(apiUser);
    if (mapped?.role === 'ADMIN') {
      setUser(mapped);
      queryClient.setQueryData(queryKeys.auth.me, mapped);
    }
  }, [queryClient]);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
