import { Router } from 'express';
import { getSafeDatabaseTarget, queryAll } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (_req, res, next) => {
  try {
    const dbPath = getSafeDatabaseTarget();

    const users = await queryAll(
      "SELECT id, full_name, email, phone, LEFT(password_hash, 20) || '...' AS password_hash_preview, created_at FROM users ORDER BY id DESC"
    );

    const sessions = await queryAll(
      `SELECT s.id, s.user_id, u.email AS user_email, s.is_active, s.created_at, s.expires_at, s.logged_out_at
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       ORDER BY s.id DESC
       LIMIT 25`
    );

    const orders = await queryAll(
      `SELECT o.id, o.order_number, u.email AS user_email, o.total_amount, o.status, o.shipping_address, o.created_at
       FROM orders o
       JOIN users u ON u.id = o.user_id
       ORDER BY o.id DESC
       LIMIT 25`
    );

    const cartItems = await queryAll(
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
  } catch (err) {
    next(err);
  }
});

export default router;
