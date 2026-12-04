import { mapStudentUser } from './user.mapper.js';

const GENDER_UI_TO_API = {
  boys: 'MALE',
  girls: 'FEMALE',
  coed: 'MIXED',
  all: null,
};

const GENDER_API_TO_UI = {
  MALE: 'boys',
  FEMALE: 'girls',
  MIXED: 'coed',
};

/**
 * Map GET /students/me profile to dashboard user shape.
 *
 * @param {object|null} api
 */
export function mapStudentProfile(api) {
  if (!api) return null;

  const uni = api.university;
  const userShape = {
    id: api.userId,
    email: api.user?.email ?? '',
    role: 'STUDENT',
    status: api.user?.status,
    studentProfile: {
      fullName: api.fullName,
      phone: api.phone,
      universityId: api.universityId,
      university: uni,
      program: api.program,
      year: api.yearOfStudy,
      yearOfStudy: api.yearOfStudy,
      city: api.city,
      preferredAreas: api.preferredAreas ?? [],
      budgetMin: api.budgetMin,
      budgetMax: api.budgetMax,
      genderPreference: api.genderPreference,
      avatarUrl: api.avatarUrl,
      referralCode: api.referralCode,
      referralPoints: api.referralPoints,
      notificationPrefs: api.notificationPrefs,
    },
    createdAt: api.user?.createdAt ?? api.createdAt,
  };

  const mapped = mapStudentUser(userShape);
  if (!mapped) return null;

  return {
    ...mapped,
    universityId: api.universityId ?? null,
    genderPreference: GENDER_API_TO_UI[api.genderPreference] ?? 'all',
    notificationPrefs: api.notificationPrefs ?? {
      email: true,
      sms: false,
      messages: true,
      priceDrops: true,
    },
    referralPoints: Number(api.referralPoints ?? 0),
    _rawProfile: api,
  };
}

/**
 * @param {object} form — profile form state
 */
export function profileFormToPatch(form) {
  const patch = {
    fullName: form.fullName?.trim(),
    phone: form.phone?.trim() || null,
    universityId: form.universityId ? Number(form.universityId) : null,
    program: form.program?.trim() || null,
    yearOfStudy: form.year?.trim() || null,
    city: form.city?.trim() || null,
    budgetMin: form.budgetMin != null ? Number(form.budgetMin) : null,
    budgetMax: form.budgetMax != null ? Number(form.budgetMax) : null,
    genderPreference: GENDER_UI_TO_API[form.genderPreference] ?? null,
  };

  if (form.notificationPrefs) {
    patch.notificationPrefs = form.notificationPrefs;
  }

  return patch;
}

export default mapStudentProfile;
