import { Router } from 'express';
import { execute, queryAll, queryOne } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

async function getUserCart(userId) {
  const rows = await queryAll(
    `SELECT c.id, c.product_id, c.variant, c.quantity, c.created_at,
            p.name, p.brand, p.category, p.price, p.image_url, p.accent_color
     FROM cart_items c
     JOIN products p ON p.id = c.product_id
     WHERE c.user_id = $1
     ORDER BY c.created_at DESC`,
    [userId]
  );

  const items = rows.map((row) => ({ ...row, price: Number(row.price) }));
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  return { items, subtotal, totalItems };
}

router.get('/', async (req, res, next) => {
  try {
    return res.json(await getUserCart(req.user.id));
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const productId = Number(req.body?.productId);
    const variant = String(req.body?.variant || '').trim();
    const quantity = Math.max(1, Math.min(20, Number(req.body?.quantity || 1)));

    const product = await queryOne('SELECT * FROM products WHERE id = $1', [productId]);
    if (!product) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found.' });
    }

    const parsedVariants = Array.isArray(product.variants)
      ? product.variants
      : JSON.parse(product.variants);
    const chosenVariant = variant && parsedVariants.includes(variant) ? variant : parsedVariants[0];

    const existing = await queryOne(
      'SELECT id, quantity FROM cart_items WHERE user_id = $1 AND product_id = $2 AND variant = $3',
      [req.user.id, productId, chosenVariant]
    );

    if (existing) {
      await execute('UPDATE cart_items SET quantity = $1 WHERE id = $2', [
        Math.min(20, existing.quantity + quantity),
        existing.id
      ]);
    } else {
      await execute(
        'INSERT INTO cart_items (user_id, product_id, variant, quantity) VALUES ($1, $2, $3, $4)',
        [req.user.id, productId, chosenVariant, quantity]
      );
    }

    return res.status(201).json(await getUserCart(req.user.id));
  } catch (err) {
    next(err);
  }
});

router.patch('/:itemId', async (req, res, next) => {
  try {
    const itemId = Number(req.params.itemId);
    const quantity = Number(req.body?.quantity);

    const existing = await queryOne('SELECT id FROM cart_items WHERE id = $1 AND user_id = $2', [
      itemId,
      req.user.id
    ]);
    if (!existing) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Cart item not found.' });
    }

    if (!Number.isFinite(quantity) || quantity <= 0) {
      await execute('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [itemId, req.user.id]);
    } else {
      await execute('UPDATE cart_items SET quantity = $1 WHERE id = $2 AND user_id = $3', [
        Math.min(20, Math.floor(quantity)),
        itemId,
        req.user.id
      ]);
    }

    return res.json(await getUserCart(req.user.id));
  } catch (err) {
    next(err);
  }
});

router.delete('/:itemId', async (req, res, next) => {
  try {
    const itemId = Number(req.params.itemId);
    await execute('DELETE FROM cart_items WHERE id = $1 AND user_id = $2', [itemId, req.user.id]);
    return res.json(await getUserCart(req.user.id));
  } catch (err) {
    next(err);
  }
});

export default router;
