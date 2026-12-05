import { Router } from 'express';
import { listPackages, managePackages, getPackage, getAvailability, createPackage, updatePackage, deletePackage } from '../controllers/packageController.js';
import { protect, authorize, optionalAuth } from '../middleware/auth.js';

const router = Router();
router.get('/', listPackages);
router.get('/manage', protect, authorize('provider', 'admin'), managePackages); // must be before /:id
router.get('/:id', optionalAuth, getPackage);
router.get('/:id/availability', getAvailability);
router.post('/', protect, authorize('provider', 'admin'), createPackage);
router.put('/:id', protect, authorize('provider', 'admin'), updatePackage);
router.delete('/:id', protect, authorize('provider', 'admin'), deletePackage);
export default router;
