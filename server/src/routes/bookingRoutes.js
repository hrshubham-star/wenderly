import { Router } from 'express';
import * as c from '../controllers/bookingController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.post('/', authorize('traveller'), c.createBooking);
router.get('/mine', authorize('traveller'), c.myBookings);
router.get('/manage', authorize('provider', 'admin'), c.manageBookings);
router.get('/:id', c.getBooking);
router.post('/:id/pay', authorize('traveller'), c.payBooking);
router.patch('/:id/cancel', authorize('traveller'), c.cancelBooking);
router.patch('/:id/status', authorize('provider', 'admin'), c.updateBookingStatus);
export default router;
