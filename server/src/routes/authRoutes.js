import { Router } from 'express';
import rateLimit from 'express-rate-limit';
import { register, login, getMe, logout, forgotPassword, resetPassword, changePassword } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
// Basic brute-force protection on login/register/reset
const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 50, message: { success: false, message: 'Too many attempts, try again later' } });

router.post('/register', limiter, register);
router.post('/login', limiter, login);
router.post('/logout', protect, logout);
router.get('/me', protect, getMe);
router.post('/forgot-password', limiter, forgotPassword);
router.post('/reset-password/:token', limiter, resetPassword);
router.put('/change-password', protect, changePassword);
export default router;
