'use strict';

const TESTIMONIALS = [
  {
    name: 'Ahmed Raza',
    universityLabel: 'NUST Islamabad',
    avatarInitials: 'AR',
    rating: 5,
    sortOrder: 1,
    body:
      'CiaoNest made finding a hostel near NUST incredibly easy. The verified listings gave me confidence, and the AI recommendations were spot-on for my budget. Moved in within a week!',
  },
  {
    name: 'Fatima Khan',
    universityLabel: 'COMSATS Islamabad',
    avatarInitials: 'FK',
    rating: 5,
    sortOrder: 2,
    body:
      'As a female student, safety was my top priority. The detailed reviews and verified landlord badges helped me find a secure girls hostel near COMSATS. Highly recommend!',
  },
  {
    name: 'Bilal Hussain',
    universityLabel: 'FAST Islamabad',
    avatarInitials: 'BH',
    rating: 4,
    sortOrder: 3,
    body:
      'The complaint resolution system is a game-changer. I had an issue with misleading photos, submitted a complaint, and the admin resolved it within 48 hours. This platform truly cares.',
  },
  {
    name: 'Aisha Malik',
    universityLabel: 'Bahria University',
    avatarInitials: 'AM',
    rating: 5,
    sortOrder: 4,
    body:
      'I was struggling to find accommodation near Bahria through Facebook groups. CiaoNest filtered results by university and budget, and I found my perfect room on day one!',
  },
  {
    name: 'Usman Tariq',
    universityLabel: 'Air University',
    avatarInitials: 'UT',
    rating: 5,
    sortOrder: 5,
    body:
      'The AI recommendation engine is incredibly accurate. It matched me with a hostel that had everything I needed — WiFi, mess, and security — all within my budget range near Air University.',
  },
  {
    name: 'Sana Zahid',
    universityLabel: 'IIUI Islamabad',
    avatarInitials: 'SZ',
    rating: 4,
    sortOrder: 6,
    body:
      'Moving from Lahore to Islamabad was stressful, but CiaoNest simplified everything. The verified photos and honest reviews helped me book a room before I even visited the city!',
  },
];

/**
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function seedTestimonials(prisma) {
  for (const item of TESTIMONIALS) {
    const existing = await prisma.homeTestimonial.findFirst({
      where: { name: item.name, universityLabel: item.universityLabel },
    });

    if (existing) {
      await prisma.homeTestimonial.update({
        where: { id: existing.id },
        data: {
          body: item.body,
          rating: item.rating,
          avatarInitials: item.avatarInitials,
          sortOrder: item.sortOrder,
          isActive: true,
        },
      });
    } else {
      await prisma.homeTestimonial.create({
        data: {
          ...item,
          isActive: true,
        },
      });
    }
  }

  console.log(`  ✔ ${TESTIMONIALS.length} home testimonials`);
}

module.exports = { seedTestimonials };
