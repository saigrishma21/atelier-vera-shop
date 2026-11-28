import crypto from 'node:crypto';
import { Router } from 'express';
import { execute, queryAll, runTransaction } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', (req, res) => {
  const orders = queryAll(
    'SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC',
    [req.user.id]
  );

  const enriched = orders.map((order) => ({
    ...order,
    items: queryAll('SELECT * FROM order_items WHERE order_id = ?', [order.id])
  }));

  return res.json({ orders: enriched });
});

router.post('/', (req, res) => {
  const shippingAddress = String(req.body?.shippingAddress || '').trim();
  if (shippingAddress.length < 5) {
    return res.status(400).json({
      error: 'VALIDATION_ERROR',
      message: 'Please enter a valid shipping address (at least 5 characters).'
    });
  }

  const cartItems = queryAll(
    `SELECT c.id, c.product_id, c.variant, c.quantity, p.name, p.category, p.price
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ?`,
    [req.user.id]
  );

  if (cartItems.length === 0) {
    return res.status(400).json({ error: 'EMPTY_CART', message: 'Your shopping bag is empty.' });
  }

  const totalAmount = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const orderNumber = `VERA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

  const createdOrderId = runTransaction(() => {
    const orderResult = execute(
      'INSERT INTO orders (user_id, order_number, total_amount, status, shipping_address) VALUES (?, ?, ?, ?, ?)',
      [req.user.id, orderNumber, totalAmount, 'Confirmed', shippingAddress]
    );
    const orderId = orderResult.lastInsertRowid;

    for (const item of cartItems) {
      execute(
        `INSERT INTO order_items (order_id, product_id, product_name, category, variant, unit_price, quantity)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [orderId, item.product_id, item.name, item.category, item.variant, item.price, item.quantity]
      );
    }

    execute('DELETE FROM cart_items WHERE user_id = ?', [req.user.id]);
    return orderId;
  });

  return res.status(201).json({
    message: 'Order placed and saved to database!',
    order: {
      id: createdOrderId,
      order_number: orderNumber,
      total_amount: totalAmount,
      status: 'Confirmed',
      shipping_address: shippingAddress
    }
  });
});

export default router;

