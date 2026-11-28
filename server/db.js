import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import initSqlJs from 'sql.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'data', 'shop.sqlite');

let db = null;
let inTransaction = false;

function persistDatabase() {
  if (!db || inTransaction) return;
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const data = db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

export async function initDatabase() {
  if (db) return db;

  const SQL = await initSqlJs();
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  db.run('PRAGMA foreign_keys = ON;');

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      full_name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      expires_at TEXT NOT NULL,
      logged_out_at TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      category TEXT NOT NULL CHECK(category IN ('watches', 'shoes', 'dresses')),
      brand TEXT NOT NULL,
      price REAL NOT NULL,
      original_price REAL,
      rating REAL NOT NULL DEFAULT 4.8,
      reviews_count INTEGER NOT NULL DEFAULT 42,
      badge TEXT DEFAULT '',
      description TEXT NOT NULL,
      variants TEXT NOT NULL,
      image_url TEXT NOT NULL,
      accent_color TEXT NOT NULL DEFAULT '#c8a265'
    );

    CREATE TABLE IF NOT EXISTS cart_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      variant TEXT NOT NULL,
      quantity INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(user_id, product_id, variant),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      order_number TEXT NOT NULL UNIQUE,
      total_amount REAL NOT NULL,
      status TEXT NOT NULL DEFAULT 'Confirmed',
      shipping_address TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      category TEXT NOT NULL,
      variant TEXT NOT NULL,
      unit_price REAL NOT NULL,
      quantity INTEGER NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
    );
  `);

  seedProducts();
  persistDatabase();
  return db;
}

function seedProducts() {
  const countRow = queryOne('SELECT COUNT(*) AS count FROM products');
  if (countRow && countRow.count > 0) return;

  const catalog = [
    // WATCHES (6 items)
    {
      name: 'Chronomaster Heritage 40',
      category: 'watches',
      brand: 'VÉRA HOROLOGY',
      price: 1290,
      original_price: 1490,
      rating: 4.9,
      reviews_count: 184,
      badge: 'Bestseller',
      description: 'Automatic Swiss-grade mechanical movement housed in brushed 316L rose-gold stainless steel with sapphire crystal.',
      variants: JSON.stringify(['40mm Rose Gold', '40mm Obsidian Steel', '42mm Silver']),
      image_url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      accent_color: '#d4af37'
    },
    {
      name: 'Nocturne Skeleton Tourbillon',
      category: 'watches',
      brand: 'MAISON KRONOS',
      price: 2150,
      original_price: 2450,
      rating: 5.0,
      reviews_count: 92,
      badge: 'Limited',
      description: 'Open-worked exhibition dial revealing precision balance wheel geometry with Italian alligator leather strap.',
      variants: JSON.stringify(['Midnight Black', 'Champagne Dial']),
      image_url: 'https://images.unsplash.com/photo-1524592094714-0f0654e20314?auto=format&fit=crop&w=800&q=80',
      accent_color: '#1e293b'
    },
    {
      name: 'Riviera Diver 200M',
      category: 'watches',
      brand: 'NAUTILUS ATELIER',
      price: 890,
      original_price: 1050,
      rating: 4.8,
      reviews_count: 146,
      badge: 'New Arrival',
      description: 'Ceramic unidirectional bezel, Super-LumiNova indices, and 200m water resistance engineered for coastal elegance.',
      variants: JSON.stringify(['Emerald Bezel', 'Deep Navy', 'Slate Titanium']),
      image_url: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?auto=format&fit=crop&w=800&q=80',
      accent_color: '#0f766e'
    },
    {
      name: 'Minimalist Bauhaus 38',
      category: 'watches',
      brand: 'NORDIC TIME',
      price: 420,
      original_price: 495,
      rating: 4.7,
      reviews_count: 231,
      badge: 'Editor Pick',
      description: 'Ultra-slim 6.8mm case profile with domed mineral glass and quick-release Milanese mesh bracelet.',
      variants: JSON.stringify(['Ivory / Gold', 'Charcoal / Mesh', 'Pearl / Tan']),
      image_url: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?auto=format&fit=crop&w=800&q=80',
      accent_color: '#b45309'
    },
    {
      name: 'Lunar Phase Classic',
      category: 'watches',
      brand: 'CELESTIA GENÈVE',
      price: 1640,
      original_price: 1890,
      rating: 4.9,
      reviews_count: 77,
      badge: 'Signature',
      description: 'Astronomical moonphase complication at 6 o’clock paired with thermally blued hands and guilloché dial.',
      variants: JSON.stringify(['Silver Sunburst', 'Midnight Blue']),
      image_url: 'https://images.unsplash.com/photo-1539874754764-5a96559165b0?auto=format&fit=crop&w=800&q=80',
      accent_color: '#312e81'
    },
    {
      name: 'Apex Titanium Chrono',
      category: 'watches',
      brand: 'VÉRA HOROLOGY',
      price: 1120,
      original_price: 1300,
      rating: 4.8,
      reviews_count: 119,
      badge: 'Sport Luxe',
      description: 'Grade-5 brushed titanium chronograph with tachymeter scale and micro-adjust butterfly clasp.',
      variants: JSON.stringify(['Graphite Titanium', 'Arctic Silver']),
      image_url: 'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80',
      accent_color: '#475569'
    },

    // SHOES (6 items)
    {
      name: 'Milano Suede Chelsea Boot',
      category: 'shoes',
      brand: 'VALENTI MILANO',
      price: 360,
      original_price: 420,
      rating: 4.9,
      reviews_count: 208,
      badge: 'Bestseller',
      description: 'Hand-lasted Italian calfskin suede with Goodyear-welted leather sole and memory-cushioned footbed.',
      variants: JSON.stringify(['EU 40 / Espresso', 'EU 41 / Espresso', 'EU 42 / Sand', 'EU 43 / Black']),
      image_url: 'https://images.unsplash.com/photo-1638247025967-b4e38f787b76?auto=format&fit=crop&w=800&q=80',
      accent_color: '#78350f'
    },
    {
      name: 'AeroStride Knit Runner',
      category: 'shoes',
      brand: 'KINETIX LAB',
      price: 215,
      original_price: 260,
      rating: 4.8,
      reviews_count: 342,
      badge: 'Trending',
      description: 'Featherweight breathable fly-knit upper fused with dual-density nitrogen foam cushioning for all-day stride.',
      variants: JSON.stringify(['US 8 / Cloud White', 'US 9 / Obsidian', 'US 10 / Sage', 'US 11 / Onyx']),
      image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      accent_color: '#dc2626'
    },
    {
      name: 'Court Royale Leather Sneaker',
      category: 'shoes',
      brand: 'ATELIER SOLE',
      price: 280,
      original_price: 325,
      rating: 4.9,
      reviews_count: 175,
      badge: 'Classic',
      description: 'Full-grain Tuscan tumbled leather low-top with tonal stitched cup sole and suede heel tab.',
      variants: JSON.stringify(['US 7 / Chalk', 'US 8 / Chalk', 'US 9 / Triple Black', 'US 10 / Cream']),
      image_url: 'https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80',
      accent_color: '#d97706'
    },
    {
      name: 'Solstice Satin Stiletto Heel',
      category: 'shoes',
      brand: 'MAISON LUMIÈRE',
      price: 395,
      original_price: 460,
      rating: 4.9,
      reviews_count: 118,
      badge: 'Evening',
      description: 'Architectural 90mm sculpted heel wrapped in silk satin with crystal-pavé ankle strap.',
      variants: JSON.stringify(['EU 37 / Champagne', 'EU 38 / Noir', 'EU 39 / Ruby']),
      image_url: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=800&q=80',
      accent_color: '#be123c'
    },
    {
      name: 'Amalfi Penny Loafer',
      category: 'shoes',
      brand: 'VALENTI MILANO',
      price: 330,
      original_price: 380,
      rating: 4.8,
      reviews_count: 134,
      badge: 'New Arrival',
      description: 'Unlined supple nubuck loafer with hand-stitched apron toe and flexible Blake-stitched sole.',
      variants: JSON.stringify(['EU 40 / Cognac', 'EU 41 / Navy', 'EU 42 / Cognac']),
      image_url: 'https://images.unsplash.com/photo-1614252369475-531eba835eb1?auto=format&fit=crop&w=800&q=80',
      accent_color: '#9a3412'
    },
    {
      name: 'Vanguard Trail Moc',
      category: 'shoes',
      brand: 'KINETIX LAB',
      price: 245,
      original_price: 290,
      rating: 4.7,
      reviews_count: 89,
      badge: 'Edition',
      description: 'Weather-sealed waxed canvas & leather hybrid sneaker with Vibram lugged traction outsole.',
      variants: JSON.stringify(['US 9 / Olive', 'US 10 / Sand', 'US 11 / Charcoal']),
      image_url: 'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80',
      accent_color: '#15803d'
    },

    // DRESSES (6 items)
    {
      name: 'Aurelia Bias-Cut Silk Gown',
      category: 'dresses',
      brand: 'ATELIER VÉRA',
      price: 540,
      original_price: 640,
      rating: 5.0,
      reviews_count: 162,
      badge: 'Bestseller',
      description: '100% 22-momme mulberry silk charmeuse cut on the bias for a fluid, luminous drape with cowl neckline.',
      variants: JSON.stringify(['XS / Champagne', 'S / Champagne', 'M / Emerald', 'L / Midnight']),
      image_url: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?auto=format&fit=crop&w=800&q=80',
      accent_color: '#047857'
    },
    {
      name: 'Riviera Linen Midi Dress',
      category: 'dresses',
      brand: 'SOLAIRE PARIS',
      price: 265,
      original_price: 310,
      rating: 4.8,
      reviews_count: 214,
      badge: 'Summer Edit',
      description: 'Breathable Belgian flax linen midi dress featuring corseted waist darts, concealed pockets, and covered buttons.',
      variants: JSON.stringify(['XS / Ivory', 'S / Terracotta', 'M / Ivory', 'L / Sage']),
      image_url: 'https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?auto=format&fit=crop&w=800&q=80',
      accent_color: '#c2410c'
    },
    {
      name: 'Noir Velvet Column Dress',
      category: 'dresses',
      brand: 'MAISON LUMIÈRE',
      price: 480,
      original_price: 560,
      rating: 4.9,
      reviews_count: 98,
      badge: 'Evening',
      description: 'Plush silk-blend velvet silhouette with architectural off-shoulder wrap and subtle back vent.',
      variants: JSON.stringify(['XS / Noir', 'S / Noir', 'M / Burgundy', 'L / Noir']),
      image_url: 'https://images.unsplash.com/photo-1566174053879-31528523f8ae?auto=format&fit=crop&w=800&q=80',
      accent_color: '#881337'
    },
    {
      name: 'Botanica Pleated Chiffon',
      category: 'dresses',
      brand: 'SOLAIRE PARIS',
      price: 320,
      original_price: 380,
      rating: 4.8,
      reviews_count: 141,
      badge: 'New Arrival',
      description: 'Sunburst accordion-pleated georgette skirt paired with delicate flutter sleeves and removable satin sash.',
      variants: JSON.stringify(['S / Blush Rose', 'M / Sky Mist', 'L / Blush Rose']),
      image_url: 'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?auto=format&fit=crop&w=800&q=80',
      accent_color: '#db2777'
    },
    {
      name: 'Sculpted Knit Blazer Dress',
      category: 'dresses',
      brand: 'ATELIER VÉRA',
      price: 390,
      original_price: 450,
      rating: 4.9,
      reviews_count: 112,
      badge: 'Signature',
      description: 'Double-breasted tailored crepe blazer dress with sharp satin peak lapels and horn-finished buttons.',
      variants: JSON.stringify(['XS / Charcoal', 'S / Ivory', 'M / Charcoal', 'L / Navy']),
      image_url: 'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?auto=format&fit=crop&w=800&q=80',
      accent_color: '#334155'
    },
    {
      name: 'Amalfi Tiered Maxi Dress',
      category: 'dresses',
      brand: 'BELLINI RESORT',
      price: 295,
      original_price: 345,
      rating: 4.7,
      reviews_count: 163,
      badge: 'Resort',
      description: 'Tiered organic cotton-poplin maxi with smocked bodice, adjustable tie straps, and breezy movement.',
      variants: JSON.stringify(['XS / Cobalt', 'S / Sunlit Gold', 'M / Cobalt', 'L / White']),
      image_url: 'https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=800&q=80',
      accent_color: '#2563eb'
    }
  ];

  const stmt = db.prepare(`
    INSERT INTO products (name, category, brand, price, original_price, rating, reviews_count, badge, description, variants, image_url, accent_color)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const item of catalog) {
    stmt.run([
      item.name,
      item.category,
      item.brand,
      item.price,
      item.original_price,
      item.rating,
      item.reviews_count,
      item.badge,
      item.description,
      item.variants,
      item.image_url,
      item.accent_color
    ]);
  }
  stmt.free();
}

export function queryAll(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }
  stmt.free();
  return rows;
}

export function queryOne(sql, params = []) {
  const rows = queryAll(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

export function execute(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.run(params);
  stmt.free();
  const lastIdRow = queryOne('SELECT last_insert_rowid() AS id');
  const changes = db.getRowsModified();
  persistDatabase();
  return {
    lastInsertRowid: lastIdRow ? lastIdRow.id : null,
    changes
  };
}

export function runTransaction(fn) {
  inTransaction = true;
  db.run('BEGIN TRANSACTION;');
  try {
    const result = fn();
    db.run('COMMIT;');
    inTransaction = false;
    persistDatabase();
    return result;
  } catch (err) {
    try {
      db.run('ROLLBACK;');
    } finally {
      inTransaction = false;
    }
    throw err;
  }
}
