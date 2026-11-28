import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Database, Package, RefreshCw, ShieldCheck, Sparkles, Watch, Footprints } from 'lucide-react';
import { apiRequest } from '../api/client';
import { useAuth } from '../context/AuthContext';
import Sidebar from '../components/Sidebar';
import Header from '../components/Header';
import ProductCard from '../components/ProductCard';
import CartDrawer from '../components/CartDrawer';

const CATEGORY_META = {
  watches: {
    title: 'Luxury Watches',
    subtitle: 'Swiss-grade chronographs, moonphase classics, and tourbillons',
    bannerIcon: Watch,
    highlight: 'Precision Horology Collection'
  },
  shoes: {
    title: 'Designer Shoes',
    subtitle: 'Hand-lasted Italian suede boots, loafers, and engineered runners',
    bannerIcon: Footprints,
    highlight: 'Artisanal Footwear Edit'
  },
  dresses: {
    title: 'Couture Dresses',
    subtitle: 'Mulberry silk gowns, Belgian linen midis, and sculpted evening wear',
    bannerIcon: Sparkles,
    highlight: 'Atelier Runway Silhouette'
  },
  all: {
    title: 'All Collections',
    subtitle: 'Complete curated catalog across Watches, Shoes & Dresses',
    bannerIcon: Sparkles,
    highlight: 'Full Atelier Archive'
  },
  orders: {
    title: 'My Orders',
    subtitle: 'Confirmed purchases stored securely in your account database',
    bannerIcon: Package,
    highlight: 'Verified Order Ledger'
  },
  database: {
    title: 'Database Records',
    subtitle: 'Live PostgreSQL database snapshot for users, proctored sessions, cart & orders',
    bannerIcon: Database,
    highlight: 'PostgreSQL Persistence Proof'
  }
};

export default function DashboardPage() {
  const { category = 'watches' } = useParams();
  const activeSection = CATEGORY_META[category] ? category : 'watches';

  const { user, logout, checkSession } = useAuth();
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [categoryCounts, setCategoryCounts] = useState({});
  const [orders, setOrders] = useState([]);
  const [dbSnapshot, setDbSnapshot] = useState(null);
  const [cart, setCart] = useState({ items: [], subtotal: 0, totalItems: 0 });
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('featured');
  const [loading, setLoading] = useState(true);
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const handleUnauthorized = useCallback(async () => {
    await checkSession();
    navigate('/login', { replace: true });
  }, [checkSession, navigate]);

  const fetchCart = useCallback(async () => {
    try {
      const data = await apiRequest('/api/cart');
      setCart(data);
    } catch (err) {
      if (err.status === 401) handleUnauthorized();
    }
  }, [handleUnauthorized]);

  const fetchContent = useCallback(async () => {
    setLoading(true);
    try {
      if (activeSection === 'orders') {
        const [ordersData, productsMeta] = await Promise.all([
          apiRequest('/api/orders'),
          apiRequest('/api/products')
        ]);
        setOrders(ordersData.orders || []);
        setCategoryCounts(productsMeta.categoryCounts || {});
      } else if (activeSection === 'database') {
        const [snapshotData, productsMeta] = await Promise.all([
          apiRequest('/api/db-overview'),
          apiRequest('/api/products')
        ]);
        setDbSnapshot(snapshotData);
        setCategoryCounts(productsMeta.categoryCounts || {});
      } else {
        const params = new URLSearchParams();
        if (activeSection !== 'all') params.set('category', activeSection);
        if (search.trim()) params.set('search', search.trim());
        if (sort) params.set('sort', sort);

        const data = await apiRequest(`/api/products?${params.toString()}`);
        setProducts(data.products || []);
        setCategoryCounts(data.categoryCounts || {});
      }
    } catch (err) {
      if (err.status === 401) handleUnauthorized();
    } finally {
      setLoading(false);
    }
  }, [activeSection, search, sort, handleUnauthorized]);

  useEffect(() => {
    fetchCart();
  }, [fetchCart]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const handleAddToCart = async (productId, variant) => {
    try {
      const updated = await apiRequest('/api/cart', {
        method: 'POST',
        body: JSON.stringify({ productId, variant, quantity: 1 })
      });
      setCart(updated);
    } catch (err) {
      if (err.status === 401) handleUnauthorized();
    }
  };

  const handleUpdateQty = async (itemId, quantity) => {
    try {
      const updated = await apiRequest(`/api/cart/${itemId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity })
      });
      setCart(updated);
    } catch (err) {
      if (err.status === 401) handleUnauthorized();
    }
  };

  const handleRemoveCartItem = async (itemId) => {
    try {
      const updated = await apiRequest(`/api/cart/${itemId}`, { method: 'DELETE' });
      setCart(updated);
    } catch (err) {
      if (err.status === 401) handleUnauthorized();
    }
  };

  const handleCheckout = async (shippingAddress) => {
    const res = await apiRequest('/api/orders', {
      method: 'POST',
      body: JSON.stringify({ shippingAddress })
    });
    await fetchCart();
    if (activeSection === 'orders') {
      await fetchContent();
    }
    return res;
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await logout();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  };

  const meta = CATEGORY_META[activeSection];
  const BannerIcon = meta.bannerIcon;

  return (
    <div className="min-h-screen bg-[#07090f] text-slate-100 flex">
      {/* Left Navigation Sidebar */}
      <Sidebar
        user={user}
        categoryCounts={categoryCounts}
        mobileOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <Header
          title={meta.title}
          subtitle={meta.subtitle}
          search={search}
          onSearchChange={setSearch}
          sort={sort}
          onSortChange={setSort}
          showFilters={activeSection !== 'orders' && activeSection !== 'database'}
          cartCount={cart.totalItems}
          onOpenCart={() => setCartOpen(true)}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />

        <main className="flex-1 p-4 sm:p-8 space-y-6">
          {/* Editorial Category Hero Banner */}
          <div className="rounded-3xl bg-gradient-to-r from-slate-900 via-[#111728] to-slate-900 border border-white/10 p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start sm:items-center gap-4">
              <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/30 flex items-center justify-center shrink-0">
                <BannerIcon className="w-6 h-6 text-amber-400" />
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-[0.2em] text-amber-300 font-semibold">
                  {meta.highlight}
                </div>
                <div className="text-sm sm:text-base text-slate-200 mt-0.5">
                  Signed in as <span className="font-semibold text-white">{user?.fullName}</span> ({user?.email})
                </div>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-950/70 border border-white/10 text-xs text-slate-300 self-start sm:self-auto">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span>Single-session proctored mode enabled</span>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="h-96 rounded-3xl bg-slate-900/60 border border-white/5 animate-pulse"
                />
              ))}
            </div>
          ) : activeSection === 'orders' ? (
            orders.length === 0 ? (
              <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-12 text-center">
                <Package className="w-12 h-12 text-slate-600 mx-auto mb-3" />
                <h3 className="font-serif-display text-xl text-white">No orders placed yet</h3>
                <p className="text-sm text-slate-400 mt-1">
                  Browse Watches, Shoes, or Dresses and place an order from your Shopping Bag.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div
                    key={order.id}
                    className="rounded-3xl bg-slate-900/75 border border-white/10 p-6"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
                      <div>
                        <div className="text-xs uppercase tracking-widest text-amber-300 font-semibold">
                          {order.order_number}
                        </div>
                        <div className="text-sm text-slate-300 mt-1">
                          Ship to: <span className="text-white">{order.shipping_address}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs font-semibold">
                          {order.status}
                        </span>
                        <div className="text-xl font-bold text-white mt-1">
                          ${Number(order.total_amount).toLocaleString()}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
                      {order.items.map((item) => (
                        <div
                          key={item.id}
                          className="rounded-xl bg-slate-950/70 border border-white/5 px-4 py-3 flex items-center justify-between text-sm"
                        >
                          <div>
                            <div className="font-medium text-white">{item.product_name}</div>
                            <div className="text-xs text-slate-400">
                              {item.variant} × {item.quantity}
                            </div>
                          </div>
                          <div className="font-semibold text-amber-300">
                            ${(item.unit_price * item.quantity).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )
          ) : activeSection === 'database' ? (
            <div className="space-y-6">
              <div className="rounded-2xl bg-slate-900/80 border border-white/10 p-4 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs text-slate-300">
                  <span className="text-slate-400">PostgreSQL Database: </span>
                  <code className="px-2 py-1 rounded bg-slate-950 text-amber-300 font-mono">
                    {dbSnapshot?.dbPath || 'PostgreSQL (connected)'}
                  </code>
                </div>
                <button
                  type="button"
                  onClick={fetchContent}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400/15 hover:bg-amber-400/25 border border-amber-400/35 text-amber-300 text-xs font-semibold cursor-pointer transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Refresh Snapshot
                </button>
              </div>

              {/* Users Table */}
              <div className="rounded-3xl bg-slate-900/75 border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                  <h3 className="font-serif-display text-lg text-white">
                    Registered Users ({dbSnapshot?.users?.length || 0})
                  </h3>
                  <span className="text-xs text-slate-400">Table: users</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3">ID</th>
                        <th className="px-5 py-3">Full Name</th>
                        <th className="px-5 py-3">Email</th>
                        <th className="px-5 py-3">Phone</th>
                        <th className="px-5 py-3">Scrypt Password Hash</th>
                        <th className="px-5 py-3">Registered At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-200">
                      {(dbSnapshot?.users || []).map((u) => (
                        <tr key={u.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3 font-mono text-amber-300">#{u.id}</td>
                          <td className="px-5 py-3 font-medium text-white">{u.full_name}</td>
                          <td className="px-5 py-3">{u.email}</td>
                          <td className="px-5 py-3 text-slate-400">{u.phone || '—'}</td>
                          <td className="px-5 py-3 font-mono text-[11px] text-emerald-300">
                            {u.password_hash_preview}
                          </td>
                          <td className="px-5 py-3 text-slate-400">{u.created_at}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Sessions Table */}
              <div className="rounded-3xl bg-slate-900/75 border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                  <h3 className="font-serif-display text-lg text-white">
                    Proctored Login Sessions ({dbSnapshot?.sessions?.length || 0})
                  </h3>
                  <span className="text-xs text-slate-400">Table: sessions</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3">Session ID</th>
                        <th className="px-5 py-3">User Email</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Login Time</th>
                        <th className="px-5 py-3">Logout Time</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-200">
                      {(dbSnapshot?.sessions || []).map((s) => (
                        <tr key={s.id} className="hover:bg-white/[0.02]">
                          <td className="px-5 py-3 font-mono text-amber-300">#{s.id}</td>
                          <td className="px-5 py-3">{s.user_email}</td>
                          <td className="px-5 py-3">
                            {s.is_active ? (
                              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 font-semibold">
                                ACTIVE (1)
                              </span>
                            ) : (
                              <span className="px-2.5 py-0.5 rounded-full bg-slate-700/40 border border-white/10 text-slate-400">
                                LOGGED OUT (0)
                              </span>
                            )}
                          </td>
                          <td className="px-5 py-3 text-slate-300">{s.created_at}</td>
                          <td className="px-5 py-3 text-slate-400">{s.logged_out_at || 'Still active'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Orders Table */}
              <div className="rounded-3xl bg-slate-900/75 border border-white/10 overflow-hidden">
                <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
                  <h3 className="font-serif-display text-lg text-white">
                    Saved Orders ({dbSnapshot?.orders?.length || 0}) & Bag Items ({dbSnapshot?.cartItems?.length || 0})
                  </h3>
                  <span className="text-xs text-slate-400">Tables: orders, cart_items</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-950/70 text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="px-5 py-3">Order #</th>
                        <th className="px-5 py-3">User Email</th>
                        <th className="px-5 py-3">Total</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3">Shipping Address</th>
                        <th className="px-5 py-3">Created At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5 text-slate-200">
                      {(dbSnapshot?.orders || []).length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-5 py-5 text-center text-slate-500">
                            No orders placed yet. Add an item to Bag and checkout to populate orders.
                          </td>
                        </tr>
                      ) : (
                        dbSnapshot.orders.map((o) => (
                          <tr key={o.id} className="hover:bg-white/[0.02]">
                            <td className="px-5 py-3 font-mono text-amber-300">{o.order_number}</td>
                            <td className="px-5 py-3">{o.user_email}</td>
                            <td className="px-5 py-3 font-semibold">${Number(o.total_amount).toLocaleString()}</td>
                            <td className="px-5 py-3 text-emerald-300">{o.status}</td>
                            <td className="px-5 py-3 text-slate-300">{o.shipping_address}</td>
                            <td className="px-5 py-3 text-slate-400">{o.created_at}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl bg-slate-900/60 border border-white/10 p-12 text-center">
              <div className="font-serif-display text-xl text-white">No matching pieces found</div>
              <p className="text-sm text-slate-400 mt-1">Try clearing your search filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                />
              ))}
            </div>
          )}
        </main>
      </div>

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemove={handleRemoveCartItem}
        onCheckout={handleCheckout}
      />
    </div>
  );
}

