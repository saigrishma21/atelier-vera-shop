import { Router } from 'express';
import { queryAll, queryOne } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();
router.use(requireAuth);

function normalizeProduct(row) {
  return {
    ...row,
    price: Number(row.price),
    original_price: row.original_price ? Number(row.original_price) : null,
    variants: Array.isArray(row.variants) ? row.variants : JSON.parse(row.variants)
  };
}

router.get('/', async (req, res, next) => {
  try {
    const category = String(req.query.category || '').trim().toLowerCase();
    const search = String(req.query.search || '').trim().toLowerCase();
    const sort = String(req.query.sort || 'featured').trim().toLowerCase();

    let sql = 'SELECT * FROM products WHERE 1=1';
    const params = [];

    if (category && ['watches', 'shoes', 'dresses'].includes(category)) {
      params.push(category);
      sql += ` AND category = $${params.length}`;
    }

    if (search) {
      params.push(`%${search}%`);
      const idx = params.length;
      sql += ` AND (LOWER(name) LIKE $${idx} OR LOWER(brand) LIKE $${idx} OR LOWER(description) LIKE $${idx})`;
    }

    if (sort === 'price_asc') {
      sql += ' ORDER BY price ASC';
    } else if (sort === 'price_desc') {
      sql += ' ORDER BY price DESC';
    } else if (sort === 'rating') {
      sql += ' ORDER BY rating DESC, reviews_count DESC';
    } else {
      sql += ' ORDER BY id ASC';
    }

    const rows = (await queryAll(sql, params)).map(normalizeProduct);
    const counts = await queryAll('SELECT category, COUNT(*)::int AS count FROM products GROUP BY category');
    const categoryCounts = counts.reduce((acc, row) => {
      acc[row.category] = row.count;
      return acc;
    }, {});

    return res.json({ products: rows, categoryCounts });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await queryOne('SELECT * FROM products WHERE id = $1', [Number(req.params.id)]);
    if (!product) {
      return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found.' });
    }
    return res.json({ product: normalizeProduct(product) });
  } catch (err) {
    next(err);
  }
});

export default router;
