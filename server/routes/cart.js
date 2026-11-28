import { Router } from 'express';
import { execute, queryAll, queryOne } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

function getUserCart(userId) {
  const items = queryAll(
    `SELECT c.id, c.product_id, c.variant, c.quantity, c.created_at,
            p.name, p.brand, p.category, p.price, p.image_url, p.accent_color
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = ?
     ORDER BY c.created_at DESC`,
    [userId]
  );

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, subtotal, totalItems };
}

router.get('/', (req, res) => {
  return res.json(getUserCart(req.user.id));
});

router.post('/', (req, res) => {
  const productId = Number(req.body?.productId);
  const variant = String(req.body?.variant || '').trim();
  const quantity = Math.max(1, Math.min(20, Number(req.body?.quantity || 1)));

  const product = queryOne('SELECT * FROM products WHERE id = ?', [productId]);
  if (!product) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found.' });
  }

  const parsedVariants = JSON.parse(product.variants);
  const chosenVariant = variant && parsedVariants.includes(variant) ? variant : parsedVariants[0];

  const existing = queryOne(
    'SELECT id, quantity FROM cart_items WHERE user_id = ? AND product_id = ? AND variant = ?',
    [req.user.id, productId, chosenVariant]
  );

  if (existing) {
    execute('UPDATE cart_items SET quantity = ? WHERE id = ?', [
      Math.min(20, existing.quantity + quantity),
      existing.id
    ]);
  } else {
    execute(
      'INSERT INTO cart_items (user_id, product_id, variant, quantity) VALUES (?, ?, ?, ?)',
      [req.user.id, productId, chosenVariant, quantity]
    );
  }

  return res.status(201).json(getUserCart(req.user.id));
});

router.patch('/:itemId', (req, res) => {
  const itemId = Number(req.params.itemId);
  const quantity = Number(req.body?.quantity);

  const existing = queryOne('SELECT id FROM cart_items WHERE id = ? AND user_id = ?', [
    itemId,
    req.user.id
  ]);
  if (!existing) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Cart item not found.' });
  }

  if (!Number.isFinite(quantity) || quantity <= 0) {
    execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [itemId, req.user.id]);
  } else {
    execute('UPDATE cart_items SET quantity = ? WHERE id = ? AND user_id = ?', [
      Math.min(20, Math.floor(quantity)),
      itemId,
      req.user.id
    ]);
  }

  return res.json(getUserCart(req.user.id));
});

router.delete('/:itemId', (req, res) => {
  const itemId = Number(req.params.itemId);
  execute('DELETE FROM cart_items WHERE id = ? AND user_id = ?', [itemId, req.user.id]);
  return res.json(getUserCart(req.user.id));
});

export default router;

