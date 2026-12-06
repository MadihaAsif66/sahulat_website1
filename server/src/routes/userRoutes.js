import { Router } from 'express';
import {
  updateProfile,
  addSavedAddress,
  deleteSavedAddress,
  getNotifications,
  markNotificationRead,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.patch('/profile', updateProfile);
router.post('/addresses', addSavedAddress);
router.delete('/addresses/:addressId', deleteSavedAddress);
router.get('/notifications', getNotifications);
router.patch('/notifications/:id/read', markNotificationRead);

export default router;
