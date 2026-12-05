import { Router } from 'express';
import { updateMe, getSaved, toggleSaved, listUsers, adminUpdateUser, adminDeleteUser } from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = Router();
router.use(protect);
router.put('/me', updateMe);
router.get('/me/saved', authorize('traveller'), getSaved);
router.post('/me/saved/:destinationId', authorize('traveller'), toggleSaved);

router.get('/', authorize('admin'), listUsers);
router.patch('/:id', authorize('admin'), adminUpdateUser);
router.delete('/:id', authorize('admin'), adminDeleteUser);
export default router;
