const { validationResult } = require('express-validator');
const User = require('../models/User');
const { generateTokenAndSetCookie, clearAuthCookie } = require('../utils/generateToken');

const formatValidationError = (req) => {
  const result = validationResult(req);
  if (result.isEmpty()) return null;

  const formatted = result.array().map((err) => ({
    field: err.path,
    message: err.msg,
  }));
  const error = new Error(formatted[0].message);
  error.statusCode = 400;
  error.errors = formatted;
  return error;
};

/**
 * POST /api/auth/register
 */
const register = async (req, res, next) => {
  try {
    const validationErr = formatValidationError(req);
    if (validationErr) return next(validationErr);

    const { name, email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists.',
      });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    generateTokenAndSetCookie(res, user._id);

    res.status(201).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/auth/login
 */
const login = async (req, res, next) => {
  try {
    const validationErr = formatValidationError(req);
    if (validationErr) return next(validationErr);

    const { email, password } = req.body;
    const normalizedEmail = email.trim().toLowerCase();

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    generateTokenAndSetCookie(res, user._id);

    res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        createdAt: user.createdAt,
      },
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/auth/me
 */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      createdAt: req.user.createdAt,
    },
  });
};

/**
 * POST /api/auth/logout
 */
const logout = async (_req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Signed out successfully.',
  });
};

module.exports = {
  register,
  login,
  getMe,
  logout,
};
