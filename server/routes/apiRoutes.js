import express from 'express';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import { conductorLogin, generatePassengerToken } from '../controllers/authController.js';
import { addLuggage, updateStatus, getManifest } from '../controllers/luggageController.js';
import { syncData } from '../controllers/syncController.js';
import { getPassengerQR, getBagStatus, reportIssue, updateBagCount } from '../controllers/passengerController.js';
import rateLimit from 'express-rate-limit';

const router = express.Router();

// Rate limiter for passenger endpoints (increased for testing)
const passengerLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 100, // Increased from 5 to 100
  message: { error: 'Too many requests, please wait a minute' }
});

// Auth Routes
router.post('/auth/conductor/login', conductorLogin);
router.post('/auth/passenger/token', generatePassengerToken); // Removed rate limit

// Conductor Routes (Protected)
router.post('/luggage/add', authenticateToken, requireRole('conductor'), addLuggage);
router.put('/luggage/update-status', authenticateToken, requireRole('conductor'), updateStatus);
router.get('/luggage/manifest/:tripId', authenticateToken, getManifest); // Allow both conductor and passenger
router.post('/luggage/sync', authenticateToken, requireRole('conductor'), syncData);

// Passenger Routes (Protected + Rate Limited)
router.get('/passenger/qr/:pnr', authenticateToken, requireRole('passenger'), passengerLimiter, getPassengerQR);
router.get('/passenger/bag-status/:ticketId', authenticateToken, requireRole('passenger'), passengerLimiter, getBagStatus);
router.post('/passenger/report-issue', authenticateToken, requireRole('passenger'), reportIssue);
router.post('/passenger/update-bag-count', authenticateToken, requireRole('passenger'), updateBagCount);

export default router;
