'use strict';

const { seedReference } = require('./reference.seed');
const { seedTestimonials } = require('./testimonials.seed');
const { seedUsers, DEMO_PASSWORD } = require('./users.seed');
const { seedProperties } = require('./properties.seed');
const { seedEngagement } = require('./engagement.seed');
const { seedPlatform } = require('./platform.seed');
const { seedOpportunities } = require('./opportunities.seed');
const { seedSeo } = require('./seo.seed');
const { seedWhatsappSource } = require('./whatsapp-source.seed');

/**
 * Main database seed — idempotent (skips existing users by email).
 * @param {import('@prisma/client').PrismaClient} prisma
 */
async function runSeeds(prisma) {
  console.log('Seeding reference data…');
  await seedReference(prisma);

  console.log('Seeding home testimonials…');
  await seedTestimonials(prisma);

  console.log('Seeding demo users…');
  await seedUsers(prisma);

  console.log('Seeding demo properties…');
  await seedProperties(prisma);

  console.log('Seeding demo engagement (bookings, leads, messages)…');
  await seedEngagement(prisma);

  console.log('Seeding platform data (reviews, complaints, jobs, coupons)…');
  await seedPlatform(prisma);

  console.log('Seeding student opportunities…');
  await seedOpportunities(prisma);

  console.log('Seeding SEO page metadata (student site)…');
  await seedSeo(prisma);

  console.log('Seeding WhatsApp Business housing + student records (local)…');
  await seedWhatsappSource(prisma);

  console.log('\nDemo accounts (password for all):', DEMO_PASSWORD);
  console.log('  student@ciaonest.com  — STUDENT');
  console.log('  landlord@ciaonest.com — LANDLORD');
  console.log('  admin@ciaonest.com    — ADMIN\n');
}

module.exports = { runSeeds };
