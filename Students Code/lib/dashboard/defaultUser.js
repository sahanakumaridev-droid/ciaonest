/** @typedef {import('./types').StudentUser} StudentUser */

function randomId() {
  return `stu_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * @param {{ email: string; fullName?: string; phone?: string; university?: string }} data
 * @returns {StudentUser}
 */
export function createUserFromSignIn(data) {
  const email = data.email.trim().toLowerCase();
  const nameFromEmail = email.split("@")[0]?.replace(/[._]/g, " ") ?? "Student";
  const fullName =
    data.fullName?.trim() ||
    nameFromEmail.charAt(0).toUpperCase() + nameFromEmail.slice(1);

  return {
    id: randomId(),
    email,
    fullName,
    phone: data.phone?.trim() || "",
    university: data.university?.trim() || "",
    program: "",
    year: "",
    city: "Islamabad",
    preferredAreas: [],
    budget: [3000, 60000],
    genderPreference: "all",
    avatarUrl: null,
    createdAt: new Date().toISOString(),
    referralCode: `CN-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
  };
}

/**
 * @param {{ email: string; fullName: string; phone?: string; university?: string }} data
 * @returns {StudentUser}
 */
export function createUserFromSignUp(data) {
  return createUserFromSignIn(data);
}
