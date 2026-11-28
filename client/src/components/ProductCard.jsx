import { useState } from 'react';
import { Check, Plus, Star, Watch, Footprints, Sparkles } from 'lucide-react';

function CategoryFallback({ category, accentColor }) {
  const Icon = category === 'watches' ? Watch : category === 'shoes' ? Footprints : Sparkles;
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center gap-2 text-white/80"
      style={{
        background: `radial-gradient(circle at 30% 25%, ${accentColor}55, #0f172a 80%)`
      }}
    >
      <Icon className="w-14 h-14 text-amber-300/90" strokeWidth={1.5} />
      <span className="text-[11px] uppercase tracking-[0.25em] text-slate-300">{category}</span>
    </div>
  );
}

export default function ProductCard({ product, onAddToCart }) {
  const [selectedVariant, setSelectedVariant] = useState(product.variants[0]);
  const [imgError, setImgError] = useState(false);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);

  const handleAdd = async () => {
    setAdding(true);
    try {
      await onAddToCart(product.id, selectedVariant);
      setAdded(true);
      setTimeout(() => setAdded(false), 1400);
    } finally {
      setAdding(false);
    }
  };

  const discount =
    product.original_price && product.original_price > product.price
      ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
      : 0;

  return (
    <div className="group rounded-3xl bg-slate-900/75 border border-white/10 hover:border-amber-400/40 overflow-hidden flex flex-col transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/5">
      {/* Product Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-slate-950">
        {imgError ? (
          <CategoryFallback category={product.category} accentColor={product.accent_color} />
        ) : (
          <img
            src={product.image_url}
            alt={product.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />

        <div className="absolute top-3 left-3 flex items-center gap-2">
          {product.badge && (
            <span className="px-2.5 py-1 rounded-full bg-slate-950/85 backdrop-blur-md border border-amber-400/30 text-amber-300 text-[11px] font-semibold tracking-wide">
              {product.badge}
            </span>
          )}
          {discount > 0 && (
            <span className="px-2 py-1 rounded-full bg-emerald-500/90 text-slate-950 text-[11px] font-bold">
              -{discount}%
            </span>
          )}
        </div>

        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs">
          <span className="uppercase tracking-widest text-slate-300 font-semibold text-[10px]">
            {product.brand}
          </span>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-slate-950/80 text-amber-300 font-medium">
            <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
            {product.rating.toFixed(1)}
            <span className="text-slate-400">({product.reviews_count})</span>
          </span>
        </div>
      </div>

      {/* Product Body */}
      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-serif-display text-lg font-semibold text-white leading-snug">
            {product.name}
          </h3>
          <p className="text-xs text-slate-400 mt-1.5 line-clamp-2 leading-relaxed">
            {product.description}
          </p>

          {/* Variants */}
          <div className="mt-4">
            <div className="text-[11px] text-slate-500 uppercase tracking-wider mb-1.5">
              Select Option
            </div>
            <div className="flex flex-wrap gap-1.5">
              {product.variants.map((variant) => (
                <button
                  key={variant}
                  type="button"
                  onClick={() => setSelectedVariant(variant)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                    selectedVariant === variant
                      ? 'bg-amber-400/15 border-amber-400 text-amber-300'
                      : 'bg-slate-950/70 border-white/10 text-slate-400 hover:text-white'
                  }`}
                >
                  {variant}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Price + Add to Bag */}
        <div className="mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
          <div>
            <div className="text-xl font-bold text-white">${product.price.toLocaleString()}</div>
            {product.original_price && (
              <div className="text-xs text-slate-500 line-through">
                ${product.original_price.toLocaleString()}
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={adding}
            onClick={handleAdd}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer ${
              added
                ? 'bg-emerald-500 text-slate-950'
                : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-md shadow-amber-500/15'
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                Added
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                {adding ? 'Adding...' : 'Add to Bag'}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

