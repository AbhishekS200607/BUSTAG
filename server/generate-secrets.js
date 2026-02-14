import crypto from 'crypto';

console.log('='.repeat(50));
console.log('🔐 Secret Generator for Smart Luggage System');
console.log('='.repeat(50));
console.log('\nCopy these to your server/.env file:\n');

console.log('JWT_SECRET=' + crypto.randomBytes(32).toString('hex'));
console.log('SYNC_TOKEN=' + crypto.randomBytes(32).toString('hex'));
console.log('TRIP_SECRET=' + crypto.randomBytes(32).toString('hex'));

console.log('\n' + '='.repeat(50));
console.log('⚠️  NEVER commit these secrets to Git!');
console.log('='.repeat(50));
