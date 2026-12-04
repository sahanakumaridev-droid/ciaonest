import { describe, it, expect } from 'vitest';
import { mapStudentProfile, profileFormToPatch } from './student.mapper.js';

const sampleApiProfile = {
  id: 10,
  userId: 1,
  fullName: 'Ayyan',
  phone: '+923001234567',
  universityId: 2,
  program: 'BS Computer Science',
  yearOfStudy: '2nd year',
  city: 'Islamabad',
  budgetMin: 15000,
  budgetMax: 25000,
  genderPreference: 'MALE',
  referralCode: 'REF123',
  referralPoints: 0,
  university: { id: 2, name: 'NUST', shortName: 'NUST' },
  user: { email: 'ayyan@test.com', status: 'ACTIVE' },
};

describe('mapStudentProfile', () => {
  it('maps GET /students/me payload to dashboard form fields', () => {
    const mapped = mapStudentProfile(sampleApiProfile);

    expect(mapped).not.toBeNull();
    expect(mapped.fullName).toBe('Ayyan');
    expect(mapped.phone).toBe('+923001234567');
    expect(mapped.program).toBe('BS Computer Science');
    expect(mapped.year).toBe('2nd year');
    expect(mapped.city).toBe('Islamabad');
    expect(mapped.universityId).toBe(2);
    expect(mapped.university).toBe('NUST');
    expect(mapped.budget).toEqual([15000, 25000]);
    expect(mapped.genderPreference).toBe('boys');
  });

  it('returns null for empty input', () => {
    expect(mapStudentProfile(null)).toBeNull();
  });
});

describe('profileFormToPatch', () => {
  it('round-trips form values to PATCH payload', () => {
    const patch = profileFormToPatch({
      fullName: 'Ayyan',
      phone: '+923001234567',
      universityId: '2',
      program: 'BS Computer Science',
      year: '2nd year',
      city: 'Islamabad',
      genderPreference: 'boys',
      budgetMin: 15000,
      budgetMax: 25000,
    });

    expect(patch).toEqual({
      fullName: 'Ayyan',
      phone: '+923001234567',
      universityId: 2,
      program: 'BS Computer Science',
      yearOfStudy: '2nd year',
      city: 'Islamabad',
      budgetMin: 15000,
      budgetMax: 25000,
      genderPreference: 'MALE',
    });
  });
});
