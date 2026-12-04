import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

export async function login(credentials) {
  try {
    const response = await apiClient.post('/auth/login', credentials);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function refresh(refreshToken) {
  try {
    const response = await apiClient.post('/auth/refresh', { refreshToken });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function logout(refreshToken) {
  try {
    await apiClient.post('/auth/logout', { refreshToken });
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function getMe() {
  try {
    const response = await apiClient.get('/auth/me');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {{ displayName?: string, email?: string, notificationPrefs?: object }} payload
 */
export async function updateMe(payload) {
  try {
    const response = await apiClient.patch('/auth/me', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {{ email: string, role?: string }} payload
 */
export async function forgotPassword(payload) {
  try {
    const response = await apiClient.post('/auth/forgot-password', {
      ...payload,
      role: payload.role ?? 'ADMIN',
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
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
  refresh,
  logout,
  getMe,
  updateMe,
  forgotPassword,
  resetPassword,
};

export default authService;
