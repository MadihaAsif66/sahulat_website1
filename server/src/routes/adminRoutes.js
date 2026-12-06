
import { Router } from 'express';

import {
  getAdminStats,
  getAdminCustomers,
  getAdminProviders,
  updateProviderVerification,
  getAdminServices,
  updateServiceStatus,
  getAdminBookings,
  getAdminReviews,
} from '../controllers/adminController.js';

import {
  protect,
  authorizeRoles,
} from '../middleware/authMiddleware.js';

const router = Router();

// All admin routes require an authenticated admin account.
router.use(protect, authorizeRoles('admin'));

router.get('/stats', getAdminStats);

router.get('/customers', getAdminCustomers);

router.get('/providers', getAdminProviders);
router.patch('/providers/:id/verification', updateProviderVerification);

router.get('/services', getAdminServices);
router.patch('/services/:id/status', updateServiceStatus);

router.get('/bookings', getAdminBookings);

router.get('/reviews', getAdminReviews);

export default router;
