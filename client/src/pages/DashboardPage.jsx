import { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Package, ShieldCheck, Sparkles, Watch, Footprints } from 'lucide-react';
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
          showFilters={activeSection !== 'orders'}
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

