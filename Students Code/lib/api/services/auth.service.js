import apiClient from '../axios.config.js';
import ResponseTraits from '../../traits/response.traits.js';
import ErrorTraits from '../../traits/error.traits.js';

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
 * @param {{
 *   email: string,
 *   password: string,
 *   fullName: string,
 *   phone?: string,
 *   city?: string,
 *   universityId?: number,
 *   referralCodeUsed?: string,
 * }} payload
 */
export async function registerStudent(payload) {
  try {
    const response = await apiClient.post('/auth/register/student', payload);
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
 * @param {{ email: string, role?: string }} payload
 */
export async function forgotPassword(payload) {
  try {
    const response = await apiClient.post('/auth/forgot-password', {
      ...payload,
      role: payload.role ?? 'STUDENT',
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

/**
 * @param {{ currentPassword: string, newPassword: string }} payload
 */
export async function changePassword(payload) {
  try {
    const response = await apiClient.patch('/auth/me/password', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const authService = {
  login,
  registerStudent,
  refresh,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
  changePassword,
};

export default authService;
