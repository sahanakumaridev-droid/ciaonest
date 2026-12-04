export const UNIVERSITIES = [
  "NUST - National University of Sciences & Technology",
  "FAST - National University of Computer & Emerging Sciences",
  "COMSATS University Islamabad",
  "Bahria University Islamabad",
  "Air University Islamabad",
  "IIU - International Islamic University Islamabad",
  "Quaid-i-Azam University",
  "NUML - National University of Modern Languages",
  "IST - Institute of Space Technology",
  "CAPITAL University of Science & Technology",
];

export const ROOM_TYPES = [
  { id: "all", label: "All types" },
  { id: "shared", label: "Shared room" },
  { id: "private", label: "Private room" },
  { id: "apartment", label: "Apartment" },
  { id: "hostel", label: "Hostel" },
];

export const GENDER_OPTIONS = [
  { id: "all", label: "Any" },
  { id: "boys", label: "Boys" },
  { id: "girls", label: "Girls" },
  { id: "coed", label: "Co-ed" },
];

export const FACILITY_FILTERS = [
  "WiFi",
  "Mess / Meal Service",
  "AC",
  "CCTV",
  "Security Guard",
  "Attached Bathroom",
  "Study Room",
  "Gym",
  "Parking",
  "Generator Backup",
  "Laundry",
  "Kitchen Access",
  "Power Backup (UPS)",
  "Nearby Public Transport",
];

export const SORT_OPTIONS = [
  { id: "recommended", label: "Recommended" },
  { id: "price-asc", label: "Price: low to high" },
  { id: "price-desc", label: "Price: high to low" },
  { id: "rating", label: "Top rated" },
  { id: "newest", label: "Newest" },
];

export const BUDGET_MIN = 3000;
export const BUDGET_MAX = 60000;

/** Full range = no budget filter applied */
export const DEFAULT_BUDGET = [BUDGET_MIN, BUDGET_MAX];

export function isBudgetFiltered(budget) {
  return budget[0] > BUDGET_MIN || budget[1] < BUDGET_MAX;
}

export function parseBudgetParam(value) {
  if (value === null || value === "") return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}
