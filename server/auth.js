import crypto from 'node:crypto';
import { execute, queryOne } from './db.js';

export const SESSION_COOKIE_NAME = 'udx_session';
const SESSION_TTL_HOURS = 12;

export function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password, storedHash) {
  const [salt, keyHex] = String(storedHash).split(':');
  if (!salt || !keyHex) return false;
  const keyBuf = Buffer.from(keyHex, 'hex');
  const derivedBuf = crypto.scryptSync(password, salt, 64);
  if (keyBuf.length !== derivedBuf.length) return false;
  return crypto.timingSafeEqual(keyBuf, derivedBuf);
}

export function hashToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex');
}

export function generateSessionToken() {
  return crypto.randomBytes(32).toString('hex');
}

export async function cleanupExpiredSessions() {
  await execute(
    'UPDATE sessions SET is_active = FALSE, logged_out_at = COALESCE(logged_out_at, NOW()) WHERE is_active = TRUE AND expires_at <= NOW()'
  );
}

export async function getActiveSessionFromRequest(req) {
  const rawToken = req.cookies?.[SESSION_COOKIE_NAME];
  if (!rawToken || typeof rawToken !== 'string') return null;

  await cleanupExpiredSessions();
  const tokenHash = hashToken(rawToken);
  return queryOne(
    `SELECT s.id AS session_id, s.user_id, s.created_at AS session_created_at, s.expires_at,
            u.full_name, u.email, u.phone, u.created_at AS user_created_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = $1 AND s.is_active = TRUE AND s.expires_at > NOW()`,
    [tokenHash]
  );
}

export function getCookieOptions(req) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  return {
    httpOnly: true,
    sameSite: 'lax',
    secure: Boolean(isHttps),
    path: '/',
    maxAge: SESSION_TTL_HOURS * 60 * 60 * 1000
  };
}

export function setNoCacheHeaders(res) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
}

export async function requireAuth(req, res, next) {
  try {
    setNoCacheHeaders(res);
    const session = await getActiveSessionFromRequest(req);
    if (!session) {
      res.clearCookie(SESSION_COOKIE_NAME, { path: '/' });
      return res.status(401).json({
        error: 'UNAUTHORIZED',
        message: 'Authentication required. Please log in to access the dashboard.'
      });
    }

    req.user = {
      id: session.user_id,
      fullName: session.full_name,
      email: session.email,
      phone: session.phone,
      createdAt: session.user_created_at
    };
    req.session = {
      id: session.session_id,
      createdAt: session.session_created_at,
      expiresAt: session.expires_at
    };
    next();
  } catch (err) {
    next(err);
  }
}
