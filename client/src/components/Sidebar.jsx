import { Watch, Footprints, Sparkles, LayoutGrid, Package, ShieldCheck, Database, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

const NAV_ITEMS = [
  { to: '/dashboard/watches', label: 'Watches', sub: 'Swiss & Heritage', icon: Watch, key: 'watches' },
  { to: '/dashboard/shoes', label: 'Shoes', sub: 'Boots & Sneakers', icon: Footprints, key: 'shoes' },
  { to: '/dashboard/dresses', label: 'Dresses', sub: 'Silk & Couture', icon: Sparkles, key: 'dresses' },
  { to: '/dashboard/all', label: 'All Collections', sub: 'Full Boutique', icon: LayoutGrid, key: 'all' },
  { to: '/dashboard/orders', label: 'My Orders', sub: 'Purchase History', icon: Package, key: 'orders' },
  { to: '/dashboard/database', label: 'Database Records', sub: 'Live PostgreSQL Proof', icon: Database, key: 'database' }
];

export default function Sidebar({ user, categoryCounts = {}, mobileOpen, onClose }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-72 shrink-0 bg-[#0b0f19] border-r border-white/10 flex flex-col justify-between transition-transform duration-300 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          {/* Brand Header */}
          <div className="h-20 px-5 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/[0.04] border border-white/10 p-1.5 flex items-center justify-center shrink-0">
                <img
                  src="/logo.png"
                  alt="Brand Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <div className="font-serif-display text-xl font-semibold tracking-tight text-white leading-tight">
                  ATELIER <span className="text-amber-400">VÉRA</span>
                </div>
                <div className="text-[10px] tracking-[0.2em] uppercase text-slate-400 mt-0.5">
                  Curated Luxury Store
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigation Menu */}
          <div className="px-4 py-6">
            <div className="px-3 mb-3 text-[11px] font-semibold uppercase tracking-widest text-slate-500">
              Shop Categories
            </div>
            <nav className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const count =
                  item.key === 'all'
                    ? Object.values(categoryCounts).reduce((a, b) => a + b, 0)
                    : categoryCounts[item.key];

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={onClose}
                    className={({ isActive }) =>
                      `group flex items-center justify-between px-3.5 py-3 rounded-2xl transition-all ${
                        isActive
                          ? 'bg-gradient-to-r from-amber-400/20 to-amber-500/5 border border-amber-400/35 text-white shadow-sm'
                          : 'border border-transparent text-slate-400 hover:text-white hover:bg-white/[0.04]'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3.5">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center transition ${
                              isActive
                                ? 'bg-amber-400 text-slate-950'
                                : 'bg-slate-900 text-slate-400 group-hover:text-amber-300'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="text-sm font-semibold leading-tight">{item.label}</div>
                            <div className="text-[11px] text-slate-500">{item.sub}</div>
                          </div>
                        </div>
                        {typeof count === 'number' && count > 0 && (
                          <span
                            className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              isActive
                                ? 'bg-amber-400/20 text-amber-300'
                                : 'bg-white/5 text-slate-400'
                            }`}
                          >
                            {count}
                          </span>
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>
        </div>

        {/* User & Proctored Session Status */}
        <div className="p-4 border-t border-white/10">
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 p-4">
            <div className="flex items-center gap-2 text-[11px] font-semibold text-emerald-400 uppercase tracking-wider mb-2.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <ShieldCheck className="w-3.5 h-3.5" />
              Proctored Session Active
            </div>
            <div className="text-sm font-semibold text-white truncate">{user?.fullName}</div>
            <div className="text-xs text-slate-400 truncate mt-0.5">{user?.email}</div>
            <div className="mt-2.5 pt-2.5 border-t border-white/5 text-[11px] text-slate-500">
              Re-login blocked until you click Logout.
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

