'use strict';

/**
 * Demo reviews, complaints, jobs, coupons, notifications.
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedPlatform(prisma) {
  const student = await prisma.user.findUnique({ where: { email: 'student@ciaonest.com' } });
  const landlord = await prisma.user.findUnique({ where: { email: 'landlord@ciaonest.com' } });
  const admin = await prisma.user.findUnique({ where: { email: 'admin@ciaonest.com' } });
  const property = await prisma.property.findFirst({
    where: { status: 'ACTIVE' },
    orderBy: { id: 'asc' },
  });
  const nust = await prisma.university.findUnique({ where: { slug: 'nust' } });

  if (!student || !landlord || !property) {
    console.log('  ↷ Skipping platform seed — missing users/property');
    return;
  }

  const reviewExists = await prisma.review.findFirst({
    where: { propertyId: property.id, studentId: student.id },
  });
  if (!reviewExists) {
    await prisma.review.create({
      data: {
        propertyId: property.id,
        studentId: student.id,
        status: 'APPROVED',
        overallRating: 5,
        cleanliness: 5,
        security: 5,
        internetQuality: 4,
        facilities: 5,
        location: 5,
        valueForMoney: 4,
        body: 'Clean rooms and great mess quality. Very close to campus.',
        landlordReply: 'Thank you for your feedback!',
        landlordReplyAt: new Date(),
        moderatedAt: new Date(),
      },
    });
    await prisma.property.update({
      where: { id: property.id },
      data: { averageRating: 5, reviewCount: 1 },
    });
    console.log('  ✔ Demo review created');
  }

  const complaintExists = await prisma.complaint.findFirst({
    where: { complainantId: student.id },
  });
  if (!complaintExists) {
    await prisma.complaint.create({
      data: {
        refNo: `CMP-${new Date().getFullYear()}-00001`,
        propertyId: property.id,
        complainantId: student.id,
        landlordId: landlord.id,
        subject: 'WiFi speed slower than listed',
        description: 'Internet drops frequently during peak hours in the evening.',
        type: 'PROPERTY',
        status: 'UNDER_REVIEW',
        priority: 'MEDIUM',
        city: property.city,
      },
    });
    console.log('  ✔ Demo complaint created');
  }

  const jobExists = await prisma.job.findFirst({ where: { title: 'Campus Ambassador — CiaoNest' } });
  if (!jobExists) {
    const deadline = new Date();
    deadline.setMonth(deadline.getMonth() + 2);
    await prisma.job.create({
      data: {
        title: 'Campus Ambassador — CiaoNest',
        company: 'CiaoNest Pakistan',
        description: 'Promote student housing on campus and help peers find verified listings.',
        requirements: 'Enrolled student, good communication skills.',
        jobType: 'CAMPUS_JOB',
        city: 'Islamabad',
        universityId: nust?.id ?? null,
        stipend: 'PKR 15,000/month',
        status: 'ACTIVE',
        deadline,
        createdById: admin?.id ?? null,
      },
    });
    console.log('  ✔ Demo job created');
  }

  const couponExists = await prisma.coupon.findUnique({ where: { code: 'NESTWELCOME' } });
  if (!couponExists) {
    const startsAt = new Date();
    const expiresAt = new Date();
    expiresAt.setMonth(expiresAt.getMonth() + 6);

    const coupon = await prisma.coupon.create({
      data: {
        code: 'NESTWELCOME',
        type: 'FLAT',
        discountValue: 2000,
        status: 'ACTIVE',
        usageLimit: 500,
        startsAt,
        expiresAt,
        createdById: admin?.id ?? null,
      },
    });

    if (nust) {
      await prisma.couponUniversity.create({
        data: { couponId: coupon.id, universityId: nust.id },
      });
    }
    console.log('  ✔ Demo coupon created');
  }

  const notifCount = await prisma.notification.count({ where: { userId: student.id } });
  if (notifCount === 0) {
    await prisma.notification.createMany({
      data: [
        {
          userId: student.id,
          title: 'New reply from landlord',
          body: 'Demo Landlord replied about Premium Suite near NUST',
          href: '/dashboard/messages',
        },
        {
          userId: student.id,
          title: 'Viewing reminder',
          body: 'Your viewing is coming up soon',
          href: '/dashboard/bookings',
        },
      ],
    });
    console.log('  ✔ Demo notifications created');
  }

  if (admin) {
    const adminNotifCount = await prisma.notification.count({ where: { userId: admin.id } });
    if (adminNotifCount === 0) {
      await prisma.notification.createMany({
        data: [
          {
            userId: admin.id,
            title: 'Welcome to CiaoNest Admin',
            body: 'Your notification inbox is connected. Actionable alerts sync from the dashboard.',
            href: '/dashboard',
            metadata: { alertKey: 'welcome', type: 'platform' },
          },
          {
            userId: admin.id,
            title: 'Listings pending approval',
            body: 'Review new landlord submissions in the properties queue.',
            href: '/properties/pending',
            metadata: { alertKey: 'properties-pending', type: 'property', prefKey: 'listings' },
          },
        ],
      });
      console.log('  ✔ Demo admin notifications created');
    }
  }

  if (landlord) {
    const landlordNotifCount = await prisma.notification.count({ where: { userId: landlord.id } });
    if (landlordNotifCount === 0) {
      await prisma.notification.createMany({
        data: [
          {
            userId: landlord.id,
            title: 'New lead on your listing',
            body: 'A student inquired via WhatsApp about your active property.',
            href: '/leads',
          },
          {
            userId: landlord.id,
            title: 'Review awaiting reply',
            body: 'You have an approved review that needs your public reply.',
            href: '/reviews',
          },
        ],
      });
      console.log('  ✔ Demo landlord notifications created');
    }
  }

  const referralInvite = await prisma.referral.findFirst({
    where: { referrerId: student.id, referredEmail: 'friend@example.com' },
  });
  if (!referralInvite) {
    const profile = await prisma.studentProfile.findUnique({ where: { userId: student.id } });
    await prisma.referral.create({
      data: {
        referrerId: student.id,
        referredEmail: 'friend@example.com',
        code: profile.referralCode,
      },
    });
    console.log('  ✔ Demo referral invite created');
  }
}

module.exports = { seedPlatform };
