import express from 'express';
import { rateLimit } from 'express-rate-limit';
import {
  register,
  login,
  getMe,
  forgotPassword,
  resetPassword,
  refreshAccessToken
} from '../controllers/auth.controller.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { success: false, message: 'Too many authentication attempts. Please try again later.' }
});

router.post('/register', authLimiter, register);
router.post('/login', authLimiter, login);
router.post('/forgot-password', authLimiter, forgotPassword);
router.post('/reset-password/:token', authLimiter, resetPassword);
router.post('/refresh', refreshAccessToken);
router.get('/me', protect, getMe);

export default router;
