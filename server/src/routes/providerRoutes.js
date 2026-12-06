import { Router } from 'express';
import {
  getProviders,
  getProviderById,
  getMyProviderDashboard,
  updateMyProviderProfile,
  submitProviderOnboarding,
} from '../controllers/providerController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';
import { upload } from '../config/cloudinary.js';

const router = Router();

router.get('/', getProviders);
router.get('/me/dashboard', protect, authorizeRoles('provider'), getMyProviderDashboard);
router.patch('/me/profile', protect, authorizeRoles('provider'), updateMyProviderProfile);
router.post(
  '/me/onboarding',
  protect,
  authorizeRoles('provider'),
  upload.fields([
    { name: 'cnicFront', maxCount: 1 },
    { name: 'cnicBack', maxCount: 1 },
    { name: 'certificate', maxCount: 1 },
  ]),
  submitProviderOnboarding
);
router.get('/:id', getProviderById);

export default router;
