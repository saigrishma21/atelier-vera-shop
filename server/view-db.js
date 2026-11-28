import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initDatabase, queryAll } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  await initDatabase();
  const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'shop.sqlite');

  console.log('\n=== ATELIER VÉRA — SQLite Database Snapshot ===');
  console.log('Database File:', dbPath);

  console.log('\n--- 1. REGISTERED USERS (users) ---');
  const users = queryAll(
    'SELECT id, full_name, email, phone, substr(password_hash, 1, 24) || "..." AS password_hash_preview, created_at FROM users ORDER BY id DESC'
  );
  console.table(users);

  console.log('\n--- 2. PROCTORED SESSIONS (sessions) ---');
  const sessions = queryAll(
    'SELECT id, user_id, is_active, created_at, expires_at, logged_out_at FROM sessions ORDER BY id DESC'
  );
  console.table(sessions);

  console.log('\n--- 3. SHOPPING BAG ITEMS (cart_items) ---');
  const cartItems = queryAll(
    `SELECT c.id, u.email AS user_email, p.name AS product, c.variant, c.quantity, c.created_at
     FROM cart_items c
     JOIN users u ON u.id = c.user_id
     JOIN products p ON p.id = c.product_id
     ORDER BY c.id DESC`
  );
  console.table(cartItems);

  console.log('\n--- 4. ORDERS (orders) ---');
  const orders = queryAll(
    `SELECT o.id, o.order_number, u.email AS user_email, o.total_amount, o.status, o.shipping_address, o.created_at
     FROM orders o
     JOIN users u ON u.id = o.user_id
     ORDER BY o.id DESC`
  );
  console.table(orders);

  console.log('\n--- 5. PRODUCT CATALOG SUMMARY (products) ---');
  const productCounts = queryAll('SELECT category, COUNT(*) AS product_count FROM products GROUP BY category');
  console.table(productCounts);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});

