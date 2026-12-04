/**
 * Auth API service — login, register, refresh, logout, current user.
 * Each function uses try/catch and throws ErrorTraits AppError on failure.
 */

import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

/**
 * Authenticate landlord with email or phone and password.
 *
 * @endpoint POST /auth/login
 * @param {{ emailOrPhone?: string, email?: string, password: string }} credentials
 * @returns {Promise<{ accessToken: string, refreshToken: string, user: object }>}
 */
export async function login(credentials) {
  try {
    const emailOrPhone = (credentials.emailOrPhone ?? credentials.email ?? '').trim();
    const response = await apiClient.post('/auth/login', {
      emailOrPhone,
      password: credentials.password,
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Register a new landlord account and receive auth tokens.
 *
 * @endpoint POST /auth/register/landlord
 * @param {{ fullName: string, email?: string|null, phone?: string|null, address: string, city: string, password: string, businessName?: string }} payload
 */
export async function registerLandlord(payload) {
  try {
    const response = await apiClient.post('/auth/register/landlord', payload);
    const { data, message } = ResponseTraits.unwrapWithMessage(response.data);
    return {
      message: data?.message ?? message ?? 'Registration submitted successfully.',
      accessToken: data?.accessToken,
      refreshToken: data?.refreshToken,
      user: data?.user,
    };
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Exchange refresh token for a new access + refresh pair.
 *
 * @endpoint POST /auth/refresh
 * @param {string} refreshToken
 * @returns {Promise<{ accessToken: string, refreshToken: string }>}
 */
export async function refresh(refreshToken) {
  try {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Revoke refresh token and blacklist access token.
 *
 * @endpoint POST /auth/logout
 * @param {string} refreshToken
 */
export async function logout(refreshToken) {
  try {
    await apiClient.post('/auth/logout', { refreshToken });
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Fetch current authenticated user with profiles.
 *
 * @endpoint GET /auth/me
 * @returns {Promise<object>}
 */
export async function getMe() {
  try {
    const response = await apiClient.get('/auth/me');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Request password reset email/link (landlord accounts).
 *
 * @endpoint POST /auth/forgot-password
 * @param {{ email: string, role?: 'LANDLORD' }} payload
 */
export async function forgotPassword(payload) {
  try {
    const response = await apiClient.post('/auth/forgot-password', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * Set new password with reset token.
 *
 * @endpoint POST /auth/reset-password
 * @param {{ token: string, password: string }} payload
 */
export async function resetPassword(payload) {
  try {
    const response = await apiClient.post('/auth/reset-password', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const authService = {
  login,
  registerLandlord,
  refresh,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
};

export default authService;
