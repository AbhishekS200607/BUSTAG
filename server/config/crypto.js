import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const TRIP_SECRET = process.env.TRIP_SECRET;
const SYNC_TOKEN = process.env.SYNC_TOKEN;

export const generateQRToken = (pnr, seat, tripId) => {
  const payload = `${pnr}:${seat}:${tripId}`;
  const token = crypto.createHmac('sha256', TRIP_SECRET).update(payload).digest('hex');
  return {
    token,
    timestamp: Date.now(),
    trip_id: tripId
  };
};

export const verifyQRToken = (token, pnr, seat, tripId, timestamp) => {
  const maxAge = 24 * 60 * 60 * 1000; // 24 hours
  if (Date.now() - timestamp > maxAge) return false;
  
  const payload = `${pnr}:${seat}:${tripId}`;
  const expectedToken = crypto.createHmac('sha256', TRIP_SECRET).update(payload).digest('hex');
  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expectedToken));
};

export const signSyncRow = (bagQrId, timestamp) => {
  const payload = `${bagQrId}:${timestamp}`;
  return crypto.createHmac('sha256', SYNC_TOKEN).update(payload).digest('hex');
};

export const verifySyncRow = (bagQrId, timestamp, signature) => {
  const expectedSignature = signSyncRow(bagQrId, timestamp);
  return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expectedSignature));
};
