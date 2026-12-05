import { Router } from 'express';
import * as c from '../controllers/tripController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect, authorize('traveller'));
router.route('/').get(c.listTrips).post(c.createTrip);
router.route('/:id').get(c.getTrip).put(c.updateTrip).delete(c.deleteTrip);
router.post('/:id/items', c.addItem);
router.put('/:id/reorder', c.reorderItems);
router.route('/:id/items/:itemId').put(c.updateItem).delete(c.deleteItem);
export default router;
