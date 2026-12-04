'use strict';

const bcrypt = require('bcryptjs');

const DEMO_PASSWORD = '123456';
const BCRYPT_ROUNDS = parseInt(process.env.BCRYPT_ROUNDS ?? '12', 10);

const DEMO_USERS = [
  {
    email: 'student@ciaonest.com',
    role: 'STUDENT',
    fullName: 'Demo Student',
    phone: '+923001111111',
    city: 'Islamabad',
    universitySlug: 'nust',
    referralCode: 'CN-STUDENT01',
  },
  {
    email: 'landlord@ciaonest.com',
    role: 'LANDLORD',
    fullName: 'Demo Landlord',
    phone: '+923002222222',
    city: 'Islamabad',
    businessName: 'CiaoNest Hostels',
    verificationStatus: 'APPROVED',
  },
  {
    email: 'admin@ciaonest.com',
    role: 'ADMIN',
    fullName: 'Demo Admin',
  },
];

/**
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedUsers(prisma) {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, BCRYPT_ROUNDS);

  for (const demo of DEMO_USERS) {
    const existing = await prisma.user.findUnique({ where: { email: demo.email } });
    if (existing) {
      console.log(`  ↷ User already exists: ${demo.email}`);
      continue;
    }

    await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          email: demo.email,
          passwordHash,
          role: demo.role,
          status: 'ACTIVE',
          emailVerified: true,
        },
      });

      if (demo.role === 'STUDENT') {
        const university = demo.universitySlug
          ? await tx.university.findUnique({ where: { slug: demo.universitySlug } })
          : null;

        await tx.studentProfile.create({
          data: {
            userId: user.id,
            fullName: demo.fullName,
            phone: demo.phone ?? null,
            city: demo.city ?? null,
            universityId: university?.id ?? null,
            referralCode: demo.referralCode,
          },
        });
      }

      if (demo.role === 'LANDLORD') {
        await tx.landlordProfile.create({
          data: {
            userId: user.id,
            fullName: demo.fullName,
            phone: demo.phone ?? null,
            city: demo.city ?? null,
            businessName: demo.businessName ?? null,
            verificationStatus: demo.verificationStatus ?? 'PENDING',
            cnicStatus: demo.verificationStatus === 'APPROVED' ? 'APPROVED' : 'PENDING',
            verifiedAt: demo.verificationStatus === 'APPROVED' ? new Date() : null,
          },
        });
      }
    });

    console.log(`  ✔ User created: ${demo.email} (${demo.role})`);
  }
}

module.exports = { seedUsers, DEMO_PASSWORD };
