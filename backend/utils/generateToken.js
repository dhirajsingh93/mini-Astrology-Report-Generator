const jwt = require('jsonwebtoken');

const COOKIE_NAME = 'token';

/**
 * Generates a signed JWT for the given user ID and attaches it as an HTTP-only cookie.
 */
const generateTokenAndSetCookie = (res, userId) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is not configured.');
  }

  const token = jwt.sign({ userId }, secret, {
    expiresIn: '7d',
  });

  const isCrossSiteHttps =
    process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    secure: isCrossSiteHttps,
    sameSite: isCrossSiteHttps ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });

  return token;
};

const clearAuthCookie = (res) => {
  const isCrossSiteHttps =
    process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: isCrossSiteHttps,
    sameSite: isCrossSiteHttps ? 'none' : 'lax',
    path: '/',
  });
};

module.exports = {
  COOKIE_NAME,
  generateTokenAndSetCookie,
  clearAuthCookie,
};
