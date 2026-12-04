/** @typedef {import('./types').StudentDashboardData} StudentDashboardData */

/** Local-only dashboard state (compare list, last search). */
export function createInitialStudentData() {
  return {
    comparePropertyIds: [],
    lastSearch: {
      university: "",
      universityId: "",
      area: "",
      budgetMin: 10000,
      budgetMax: 30000,
    },
  };
}
