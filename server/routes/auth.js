import { Router } from 'express';
import { execute, queryOne } from '../db.js';
import {
  SESSION_COOKIE_NAME,
  cleanupExpiredSessions,
  generateSessionToken,
  getActiveSessionFromRequest,
  getCookieOptions,
  hashPassword,
  hashToken,
  requireAuth,
  setNoCacheHeaders,
  verifyPassword
} from '../auth.js';

const router = Router();

router.post('/register', (req, res) => {
  setNoCacheHeaders(res);
  const existingSession = getActiveSessionFromRequest(req);
  if (existingSession) {
    return res.status(409).json({
      error: 'PROCTORED_SESSION_ACTIVE',
      message: 'Proctored rule: You already have an active session. Please log out before registering another account.'
    });
  }

  const fullName = String(req.body?.fullName || '').trim();
  const email = String(req.body?.email || '').trim().toLowerCase();
  const phone = String(req.body?.phone || '').trim();
  const password = String(req.body?.password || '');

  if (fullName.length < 2) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Full name must be at least 2 characters.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Please enter a valid email address.' });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Password must be at least 6 characters.' });
  }

  const existingUser = queryOne('SELECT id FROM users WHERE email = ?', [email]);
  if (existingUser) {
    return res.status(409).json({
      error: 'EMAIL_EXISTS',
      message: 'An account with this email is already registered. Please log in.'
    });
  }

  const passwordHash = hashPassword(password);
  const result = execute(
    'INSERT INTO users (full_name, email, phone, password_hash) VALUES (?, ?, ?, ?)',
    [fullName, email, phone, passwordHash]
  );

  return res.status(201).json({
    message: 'Registration successful! Your data has been saved. Please log in to continue.',
    user: {
      id: result.lastInsertRowid,
      fullName,
      email,
      phone
    }
  });
});

router.post('/login', (req, res) => {
  setNoCacheHeaders(res);
  cleanupExpiredSessions();

  const currentBrowserSession = getActiveSessionFromRequest(req);
  if (currentBrowserSession) {
    return res.status(409).json({
      error: 'PROCTORED_SESSION_ACTIVE',
      message: 'Proctored rule: You are already logged in. Log out first before logging in again.'
    });
  }

  const email = String(req.body?.email || '').trim().toLowerCase();
  const password = String(req.body?.password || '');

  if (!email || !password) {
    return res.status(400).json({ error: 'VALIDATION_ERROR', message: 'Email and password are required.' });
  }

  const user = queryOne('SELECT * FROM users WHERE email = ?', [email]);
  if (!user || !verifyPassword(password, user.password_hash)) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' });
  }

  // Proctored single-session enforcement at database level:
  // A user with an active session cannot log in again until they explicitly log out.
  const activeUserSession = queryOne(
    "SELECT id, created_at FROM sessions WHERE user_id = ? AND is_active = 1 AND expires_at > datetime('now')",
    [user.id]
  );
  if (activeUserSession) {
    return res.status(409).json({
      error: 'PROCTORED_SESSION_ACTIVE',
      message:
        'Proctored rule violation: This account already has an active session. You cannot log in again until you click Logout.'
    });
  }

  const rawToken = generateSessionToken();
  const tokenHash = hashToken(rawToken);
  const sessionInsert = execute(
    "INSERT INTO sessions (user_id, token_hash, is_active, expires_at) VALUES (?, ?, 1, datetime('now', '+12 hours'))",
    [user.id, tokenHash]
  );

  const sessionRecord = queryOne('SELECT id, created_at, expires_at FROM sessions WHERE id = ?', [
    sessionInsert.lastInsertRowid
  ]);

  res.cookie(SESSION_COOKIE_NAME, rawToken, getCookieOptions(req));

  return res.json({
    message: 'Login successful.',
    user: {
      id: user.id,
      fullName: user.full_name,
      email: user.email,
      phone: user.phone,
      createdAt: user.created_at
    },
    session: {
      id: sessionRecord.id,
      createdAt: sessionRecord.created_at,
      expiresAt: sessionRecord.expires_at
    }
  });
});

router.post('/logout', (req, res) => {
  setNoCacheHeaders(res);
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (rawToken && typeof rawToken === 'string') {
    const tokenHash = hashToken(rawToken);
    execute(
      "UPDATE sessions SET is_active = 0, logged_out_at = datetime('now') WHERE token_hash = ? AND is_active = 1",
      [tokenHash]
    );
  }
  res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
  return res.json({ message: 'Logged out successfully. You may now log in again.' });
});

router.get('/me', requireAuth, (req, res) => {
  return res.json({
    user: req.user,
    session: req.session
  });
});

export default router;

