const bcrypt = require("bcryptjs");
const User = require("../models/User");
const asyncHandler = require("../utils/asyncHandler");
const ApiError = require("../utils/ApiError");
const generateToken = require("../utils/generateToken");

/**
 * POST /api/v1/auth/signup
 * Creates the account and logs the user in immediately — no OTP step.
 */
const signup = asyncHandler(async (req, res) => {
  const { fullName, phone, password } = req.body;
  if (!fullName || !phone || !password) throw new ApiError(400, "fullName, phone and password are required");
  if (password.length < 6) throw new ApiError(400, "Password must be at least 6 characters");

  const existing = await User.findOne({ phone });
  if (existing) throw new ApiError(409, "An account with this phone number already exists");

  const passwordHash = await bcrypt.hash(password, 10);

  const user = await User.create({
    fullName,
    phone,
    passwordHash,
    isPhoneVerified: true, // no OTP gateway connected — accounts are trusted on creation
  });

  res.status(201).json({
    success: true,
    message: "Account created successfully",
    user: user.toSafeObject(),
    token: generateToken(user._id),
  });
});

/**
 * POST /api/v1/auth/login
 * Body: { phone, password }
 */
const login = asyncHandler(async (req, res) => {
  const { phone, password } = req.body;
  if (!phone || !password) throw new ApiError(400, "phone and password are required");

  const user = await User.findOne({ phone }).select("+passwordHash");
  if (!user) throw new ApiError(401, "Invalid phone number or password");

  const match = await user.comparePassword(password);
  if (!match) throw new ApiError(401, "Invalid phone number or password");

  res.json({ success: true, user: user.toSafeObject(), token: generateToken(user._id) });
});

/**
 * POST /api/v1/auth/reset-password
 * Body: { phone, newPassword }
 *
 * NOTE: with no OTP/email verification wired up, this resets a password
 * knowing only the phone number — there is no proof of ownership. This is
 * an intentional, explicit tradeoff for launching without an SMS/email
 * provider. Before real users rely on this, add a verification step
 * (email link or OTP) here.
 */
const resetPassword = asyncHandler(async (req, res) => {
  const { phone, newPassword } = req.body;
  if (!phone || !newPassword) throw new ApiError(400, "phone and newPassword are required");
  if (newPassword.length < 6) throw new ApiError(400, "Password must be at least 6 characters");

  const user = await User.findOne({ phone });
  if (!user) throw new ApiError(404, "No account found with this phone number");

  user.passwordHash = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.json({ success: true, message: "Password reset successfully. Please log in." });
});

/** GET /api/v1/auth/me (protected) */
const getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeObject() });
});

module.exports = { signup, login, resetPassword, getMe };