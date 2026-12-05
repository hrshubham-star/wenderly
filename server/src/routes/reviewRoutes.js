import { Router } from 'express';
import { packageReviews, myReviews, allReviews, createReview, deleteReview } from '../controllers/reviewController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.get('/package/:packageId', packageReviews);
router.get('/mine', protect, authorize('traveller'), myReviews);
router.get('/', protect, authorize('admin'), allReviews);
router.post('/', protect, authorize('traveller'), createReview);
router.delete('/:id', protect, deleteReview);
export default router;
