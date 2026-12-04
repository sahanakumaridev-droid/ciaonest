'use strict';

/**
 * Demo bookings, leads, and message threads for student + landlord.
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedEngagement(prisma) {
  const student = await prisma.user.findUnique({ where: { email: 'student@ciaonest.com' } });
  const landlord = await prisma.user.findUnique({ where: { email: 'landlord@ciaonest.com' } });
  if (!student || !landlord) {
    console.log('  ↷ Skipping engagement seed — demo users not found');
    return;
  }

  const property = await prisma.property.findFirst({
    where: { landlordId: landlord.id, status: 'ACTIVE' },
    orderBy: { id: 'asc' },
  });
  if (!property) {
    console.log('  ↷ Skipping engagement seed — no active property');
    return;
  }

  const existingBooking = await prisma.booking.findFirst({
    where: { studentId: student.id, propertyId: property.id },
  });
  if (!existingBooking) {
    await prisma.booking.create({
      data: {
        studentId: student.id,
        propertyId: property.id,
        status: 'VIEWING_SCHEDULED',
        label: 'Viewing scheduled',
        note: 'Saturday 11:00 AM — confirm with landlord',
        scheduledAt: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      },
    });
    console.log('  ✔ Demo booking created');
  } else {
    console.log('  ↷ Demo booking already exists');
  }

  const leadCount = await prisma.propertyLead.count({ where: { propertyId: property.id } });
  if (leadCount === 0) {
    await prisma.$transaction([
      prisma.propertyLead.create({
        data: {
          propertyId: property.id,
          studentId: student.id,
          channel: 'WHATSAPP',
          status: 'NEW',
        },
      }),
      prisma.propertyLead.create({
        data: {
          propertyId: property.id,
          channel: 'VIEW',
          status: 'NEW',
          guestName: 'Guest Visitor',
        },
      }),
      prisma.property.update({
        where: { id: property.id },
        data: { leadCount: { increment: 2 } },
      }),
    ]);
    console.log('  ✔ Demo leads created');
  } else {
    console.log('  ↷ Demo leads already exist');
  }

  let thread = await prisma.messageThread.findFirst({
    where: {
      propertyId: property.id,
      AND: [
        { participants: { some: { userId: student.id } } },
        { participants: { some: { userId: landlord.id } } },
      ],
    },
    include: { participants: true },
  });

  if (!thread) {
    thread = await prisma.messageThread.create({
      data: {
        propertyId: property.id,
        participants: {
          create: [
            { userId: student.id, unreadCount: 0 },
            { userId: landlord.id, unreadCount: 1 },
          ],
        },
      },
    });

    await prisma.message.createMany({
      data: [
        {
          threadId: thread.id,
          senderId: student.id,
          body: 'Hi, is this room still available from September?',
        },
        {
          threadId: thread.id,
          senderId: landlord.id,
          body: 'Yes, the room is available. Would you like to visit this weekend?',
        },
      ],
    });

    console.log('  ✔ Demo message thread created');
  } else {
    console.log('  ↷ Demo message thread already exists');
  }
}

module.exports = { seedEngagement };
