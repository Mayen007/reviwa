import express from 'express';
import {
  getUserProfile,
  updateUserProfile,
  getLeaderboard,
  changePassword,
  uploadAvatar,
  exportUserData,
  deleteAccount
} from '../controllers/user.controller.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/leaderboard', getLeaderboard);
router.get('/:id', getUserProfile);

// Protected routes
router.patch('/me/password', protect, changePassword);
router.post('/me/avatar', protect, upload.single('avatar'), uploadAvatar);
router.get('/me/export', protect, exportUserData);
router.delete('/me', protect, deleteAccount);
router.patch('/:id', protect, updateUserProfile);

export default router;
