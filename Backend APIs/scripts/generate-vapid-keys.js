'use strict';

/**
 * Generate VAPID keys for Web Push. Run once and add to backend/.env
 *   node scripts/generate-vapid-keys.js
 */

const webpush = require('web-push');

const keys = webpush.generateVAPIDKeys();

console.log('\nAdd these to backend/.env:\n');
console.log(`VAPID_PUBLIC_KEY=${keys.publicKey}`);
console.log(`VAPID_PRIVATE_KEY=${keys.privateKey}`);
console.log('VAPID_SUBJECT=mailto:admin@ciaonest.com');
console.log('LANDLORD_APP_URL=http://localhost:5174\n');
