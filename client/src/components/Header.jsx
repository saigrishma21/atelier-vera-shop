import { LogOut, Menu, Search, ShoppingBag, ShieldCheck } from 'lucide-react';

export default function Header({
  title,
  subtitle,
  search,
  onSearchChange,
  sort,
  onSortChange,
  showFilters,
  cartCount,
  onOpenCart,
  onOpenMobileNav,
  onLogout,
  loggingOut
}) {
  return (
    <header className="sticky top-0 z-20 bg-[#07090f]/90 backdrop-blur-xl border-b border-white/10 px-4 sm:px-8 py-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        {/* Left: Mobile toggle + Section Title */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileNav}
            className="lg:hidden p-2.5 rounded-xl bg-white/5 border border-white/10 text-slate-200 hover:bg-white/10"
            aria-label="Open navigation"
          >
            <Menu className="w-5 h-5" />
          </button>
          <div>
            <h1 className="font-serif-display text-2xl sm:text-3xl font-semibold text-white leading-tight">
              {title}
            </h1>
            <p className="text-xs sm:text-sm text-slate-400">{subtitle}</p>
          </div>
        </div>

        {/* Right: Search, Cart & TOP-RIGHT LOGOUT BUTTON */}
        <div className="flex items-center gap-3 ml-auto">
          {showFilters && (
            <div className="hidden md:flex items-center gap-2">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Search pieces..."
                  className="w-52 pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => onSortChange(e.target.value)}
                className="py-2 px-3 rounded-xl bg-slate-900/90 border border-white/10 text-sm text-slate-200 focus:outline-none focus:border-amber-400/60 cursor-pointer"
              >
                <option value="featured">Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>
            </div>
          )}

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs font-medium">
            <ShieldCheck className="w-4 h-4" />
            Protected
          </div>

          <button
            type="button"
            onClick={onOpenCart}
            className="relative flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-sm font-medium text-white transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4 text-amber-400" />
            <span className="hidden sm:inline">Bag</span>
            {cartCount > 0 && (
              <span className="min-w-5 h-5 px-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {/* Top-right Logout Button */}
          <button
            type="button"
            onClick={onLogout}
            disabled={loggingOut}
            data-testid="logout-button"
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-rose-500/15 hover:bg-rose-500 border border-rose-500/40 text-rose-200 hover:text-white text-sm font-semibold transition cursor-pointer disabled:opacity-60"
          >
            <LogOut className="w-4 h-4" />
            <span>{loggingOut ? 'Logging out...' : 'Logout'}</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Bar */}
      {showFilters && (
        <div className="mt-3 flex md:hidden items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search pieces..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900/90 border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/60"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value)}
            className="py-2 px-2.5 rounded-xl bg-slate-900/90 border border-white/10 text-xs text-slate-200"
          >
            <option value="featured">Featured</option>
            <option value="price_asc">Price ↑</option>
            <option value="price_desc">Price ↓</option>
            <option value="rating">Top Rated</option>
          </select>
        </div>
      )}
    </header>
  );
}

