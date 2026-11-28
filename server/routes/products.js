import { Router } from 'express';
import { queryAll, queryOne } from '../db.js';
import { requireAuth } from '../auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', (req, res) => {
  const category = String(req.query.category || '').trim().toLowerCase();
  const search = String(req.query.search || '').trim().toLowerCase();
  const sort = String(req.query.sort || 'featured').trim().toLowerCase();

  let sql = 'SELECT * FROM products WHERE 1=1';
  const params = [];

  if (category && ['watches', 'shoes', 'dresses'].includes(category)) {
    sql += ' AND category = ?';
    params.push(category);
  }

  if (search) {
    sql += ' AND (LOWER(name) LIKE ? OR LOWER(brand) LIKE ? OR LOWER(description) LIKE ?)';
    const pattern = `%${search}%`;
    params.push(pattern, pattern, pattern);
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

  const rows = queryAll(sql, params).map((row) => ({
    ...row,
    variants: JSON.parse(row.variants)
  }));

  const counts = queryAll('SELECT category, COUNT(*) AS count FROM products GROUP BY category');
  const categoryCounts = counts.reduce((acc, row) => {
    acc[row.category] = row.count;
    return acc;
  }, {});

  return res.json({ products: rows, categoryCounts });
});

router.get('/:id', (req, res) => {
  const product = queryOne('SELECT * FROM products WHERE id = ?', [Number(req.params.id)]);
  if (!product) {
    return res.status(404).json({ error: 'NOT_FOUND', message: 'Product not found.' });
  }
  return res.json({
    product: {
      ...product,
      variants: JSON.parse(product.variants)
    }
  });
});

export default router;

