import { Router } from 'express';
import {
  createBooking,
  getMyBookings,
  getBookingByIdOrTracking,
  updateBookingStatus,
  submitBookingReview,
} from '../controllers/bookingController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);
router.post('/', createBooking);
router.get('/my', getMyBookings);
router.get('/:id', getBookingByIdOrTracking);
router.patch('/:id/status', updateBookingStatus);
router.post('/:id/review', submitBookingReview);

export default router;
