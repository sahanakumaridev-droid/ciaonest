'use strict';

/**
 * @param {string} token
 * @param {'LANDLORD'|'STUDENT'|'ADMIN'|undefined} roleHint
 * @param {string} userRole
 */
function buildPasswordResetUrl(token, roleHint, userRole) {
  const effective = roleHint ?? userRole;
  const adminApp = (process.env.ADMIN_APP_URL ?? 'http://localhost:5173').replace(/\/$/, '');
  const landlordApp = (process.env.LANDLORD_APP_URL ?? 'http://localhost:5174').replace(/\/$/, '');
  const studentApp = (process.env.STUDENT_APP_URL ?? 'http://localhost:3000').replace(/\/$/, '');

  if (effective === 'ADMIN') {
    return `${adminApp}/reset-password?token=${token}`;
  }
  if (effective === 'LANDLORD' || userRole === 'LANDLORD') {
    return `${landlordApp}/reset-password?token=${token}`;
  }
  return `${studentApp}/reset-password?token=${token}`;
}

module.exports = { buildPasswordResetUrl };
