import 'dotenv/config';
import { getPool, getSafeDatabaseTarget, initDatabase, queryAll } from './db.js';

async function main() {
  await initDatabase();
  const dbTarget = getSafeDatabaseTarget();

  console.log('\n=== ATELIER VÉRA — PostgreSQL Database Snapshot ===');
  console.log('Database Target:', dbTarget);

  console.log('\n--- 1. REGISTERED USERS (users) ---');
  const users = await queryAll(
    "SELECT id, full_name, email, phone, LEFT(password_hash, 24) || '...' AS password_hash_preview, created_at FROM users ORDER BY id DESC"
  );
  console.table(users);

  console.log('\n--- 2. PROCTORED SESSIONS (sessions) ---');
  const sessions = await queryAll(
    'SELECT id, user_id, is_active, created_at, expires_at, logged_out_at FROM sessions ORDER BY id DESC'
  );
  console.table(sessions);

  console.log('\n--- 3. SHOPPING BAG ITEMS (cart_items) ---');
  const cartItems = await queryAll(
    `SELECT c.id, u.email AS user_email, p.name AS product, c.variant, c.quantity, c.created_at
     FROM cart_items c
     JOIN users u ON u.id = c.user_id
     JOIN products p ON p.id = c.product_id
     ORDER BY c.id DESC`
  );
  console.table(cartItems);

  console.log('\n--- 4. ORDERS (orders) ---');
  const orders = await queryAll(
    `SELECT o.id, o.order_number, u.email AS user_email, o.total_amount, o.status, o.shipping_address, o.created_at
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.id DESC`
  );
  console.table(orders);

  console.log('\n--- 5. PRODUCT CATALOG SUMMARY (products) ---');
  const productCounts = await queryAll('SELECT category, COUNT(*)::int AS product_count FROM products GROUP BY category');
  console.table(productCounts);

  await getPool().end();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
