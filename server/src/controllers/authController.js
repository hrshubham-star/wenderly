import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { requireFields } from '../utils/helpers.js';

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });

const sendAuth = (res, status, user) =>
  res.status(status).json({ success: true, token: signToken(user), user });

// POST /api/auth/register
export const register = asyncHandler(async (req, res) => {
  requireFields(req.body, ['name', 'email', 'password']);
  const { name, email, password, phone, companyName } = req.body;
  // Users may only self-register as traveller or provider – never admin.
  const role = req.body.role === 'provider' ? 'provider' : 'traveller';

  if (password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');
  if (role === 'provider' && !companyName?.trim()) throw new ApiError(400, 'Company name is required for travel partners');

  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) throw new ApiError(409, 'An account with this email already exists');

  const user = await User.create({ name, email, password, role, phone, companyName });
  sendAuth(res, 201, user);
});

// POST /api/auth/login
export const login = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email', 'password']);
  const user = await User.findOne({ email: req.body.email.toLowerCase().trim() }).select('+password');
  if (!user || !(await user.matchPassword(req.body.password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) throw new ApiError(403, 'Your account has been deactivated. Contact support.');
  sendAuth(res, 200, user);
});

// GET /api/auth/me
export const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user });
});

// POST /api/auth/logout – JWT is stateless, the client deletes its token.
export const logout = (req, res) => res.json({ success: true, message: 'Logged out' });

// POST /api/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  requireFields(req.body, ['email']);
  const user = await User.findOne({ email: req.body.email.toLowerCase().trim() });
  const response = { success: true, message: 'If that email exists, a reset link has been generated.' };

  if (user) {
    const token = user.createResetToken();
    await user.save({ validateBeforeSave: false });
    // DEMO MODE: no email service is configured, so the token is returned
    // in the response and shown on screen. In a real system it would be emailed.
    response.resetToken = token;
  }
  res.json(response);
});

// POST /api/auth/reset-password/:token
export const resetPassword = asyncHandler(async (req, res) => {
  requireFields(req.body, ['password']);
  if (req.body.password.length < 6) throw new ApiError(400, 'Password must be at least 6 characters');

  const hashed = crypto.createHash('sha256').update(req.params.token).digest('hex');
  const user = await User.findOne({
    resetPasswordToken: hashed,
    resetPasswordExpires: { $gt: Date.now() },
  });
  if (!user) throw new ApiError(400, 'Reset link is invalid or has expired');

  user.password = req.body.password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();
  sendAuth(res, 200, user);
});

// PUT /api/auth/change-password
export const changePassword = asyncHandler(async (req, res) => {
  requireFields(req.body, ['currentPassword', 'newPassword']);
  const user = await User.findById(req.user._id).select('+password');
  if (!(await user.matchPassword(req.body.currentPassword))) throw new ApiError(400, 'Current password is incorrect');
  if (req.body.newPassword.length < 6) throw new ApiError(400, 'New password must be at least 6 characters');
  user.password = req.body.newPassword;
  await user.save();
  res.json({ success: true, message: 'Password updated' });
});
