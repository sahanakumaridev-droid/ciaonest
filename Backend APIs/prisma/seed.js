'use strict';

require('dotenv').config();

const prisma = require('../src/config/database');
const { runSeeds } = require('./seeds/index');

async function main() {
  await runSeeds(prisma);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
