import { Router } from 'express';
import { getServices, getServiceById, createService } from '../controllers/serviceController.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/', getServices);
router.get('/:id', getServiceById);
router.post('/', protect, authorizeRoles('provider', 'admin'), createService);

export default router;
