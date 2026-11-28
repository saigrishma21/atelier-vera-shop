import crypto from 'node:crypto';
import { Router } from 'express';
import { queryAll, runTransaction } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const orders = await queryAll(
      'SELECT * FROM orders WHERE user_id = $1 ORDER BY created_at DESC, id DESC',
      [req.user.id]
    );

    const enriched = await Promise.all(
      orders.map(async (order) => ({
        ...order,
        total_amount: Number(order.total_amount),
        items: (await queryAll('SELECT * FROM order_items WHERE order_id = $1', [order.id])).map((item) => ({
          ...item,
          unit_price: Number(item.unit_price)
        }))
      }))
    );

    return res.json({ orders: enriched });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const shippingAddress = String(req.body?.shippingAddress || '').trim();
    if (shippingAddress.length < 5) {
      return res.status(400).json({
        error: 'VALIDATION_ERROR',
        message: 'Please enter a valid shipping address (at least 5 characters).'
      });
    }

    const cartItems = await queryAll(
      `SELECT c.id, c.product_id, c.variant, c.quantity, p.name, p.category, p.price
       FROM cart_items c
       JOIN products p ON p.id = c.product_id
       WHERE c.user_id = $1`,
      [req.user.id]
    );

    if (cartItems.length === 0) {
      return res.status(400).json({ error: 'EMPTY_CART', message: 'Your shopping bag is empty.' });
    }

    const totalAmount = cartItems.reduce((sum, item) => sum + Number(item.price) * item.quantity, 0);
    const orderNumber = `VERA-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

    const createdOrderId = await runTransaction(async (client) => {
      const orderResult = await client.query(
        'INSERT INTO orders (user_id, order_number, total_amount, status, shipping_address) VALUES ($1, $2, $3, $4, $5) RETURNING id',
        [req.user.id, orderNumber, totalAmount, 'Confirmed', shippingAddress]
      );
      const orderId = orderResult.rows[0].id;

      for (const item of cartItems) {
        await client.query(
          `INSERT INTO order_items (order_id, product_id, product_name, category, variant, unit_price, quantity)
           VALUES ($1, $2, $3, $4, $5, $6, $7)`,
          [orderId, item.product_id, item.name, item.category, item.variant, Number(item.price), item.quantity]
        );
      }

      await client.query('DELETE FROM cart_items WHERE user_id = $1', [req.user.id]);
      return orderId;
    });

    return res.status(201).json({
      message: 'Order placed and saved to PostgreSQL!',
      order: {
        id: createdOrderId,
        order_number: orderNumber,
        total_amount: totalAmount,
        status: 'Confirmed',
        shipping_address: shippingAddress
      }
    });
  } catch (err) {
    next(err);
  }
});

export default router;
