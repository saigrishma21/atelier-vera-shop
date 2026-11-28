import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { queryAll } from '../db.js';
import { requireAuth } from '../auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();
router.use(requireAuth);

router.get('/', (_req, res) => {
  const dbPath = process.env.DB_PATH || path.join(__dirname, '..', '..', 'data', 'shop.sqlite');

  const users = queryAll(
    'SELECT id, full_name, email, phone, substr(password_hash, 1, 20) || "..." AS password_hash_preview, created_at FROM users ORDER BY id DESC'
  );

  const sessions = queryAll(
    `SELECT s.id, s.user_id, u.email AS user_email, s.is_active, s.created_at, s.expires_at, s.logged_out_at
     FROM sessions s
     JOIN users u ON u.id = s.user_id
     ORDER BY s.id DESC
     LIMIT 25`
  );

  const orders = queryAll(
    `SELECT o.id, o.order_number, u.email AS user_email, o.total_amount, o.status, o.shipping_address, o.created_at
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.id DESC
     LIMIT 25`
  );

  const cartItems = queryAll(
    `SELECT c.id, u.email AS user_email, p.name AS product_name, c.variant, c.quantity, c.created_at
     FROM cart_items c
     JOIN users u ON u.id = c.user_id
     JOIN products p ON p.id = c.product_id
     ORDER BY c.id DESC`
  );

  return res.json({
    dbPath,
    users,
    sessions,
    orders,
    cartItems
  });
});

export default router;

