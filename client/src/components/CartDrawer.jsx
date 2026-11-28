import { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X, CheckCircle2 } from 'lucide-react';

export default function CartDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
  onCheckout
}) {
  const [address, setAddress] = useState('');
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState('');
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  if (!open) return null;

  const handleCheckout = async (e) => {
    e.preventDefault();
    setError('');
    setPlacing(true);
    try {
      const res = await onCheckout(address);
      setOrderConfirmation(res.order);
      setAddress('');
    } catch (err) {
      setError(err.message || 'Could not place order');
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-sm" onClick={onClose} />

      <div className="relative z-10 w-full max-w-md bg-[#0b0f19] border-l border-white/10 h-full flex flex-col shadow-2xl">
        <div className="p-6 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-amber-400" />
            <h2 className="font-serif-display text-xl font-semibold text-white">
              Your Shopping Bag ({cart.totalItems})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {orderConfirmation && (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-4 text-sm text-emerald-200">
              <div className="flex items-center gap-2 font-semibold text-emerald-300">
                <CheckCircle2 className="w-5 h-5" />
                Order Confirmed: {orderConfirmation.order_number}
              </div>
              <p className="text-xs text-emerald-200/80 mt-1">
                Total ${Number(orderConfirmation.total_amount).toLocaleString()} saved to your account orders in the database.
              </p>
            </div>
          )}

          {cart.items.length === 0 ? (
            <div className="h-64 flex flex-col items-center justify-center text-center text-slate-400">
              <ShoppingBag className="w-12 h-12 text-slate-600 mb-3" />
              <div className="font-medium text-slate-300">Your bag is empty</div>
              <p className="text-xs text-slate-500 mt-1 max-w-xs">
                Explore Watches, Shoes, or Dresses from the left navigation bar and add pieces to your bag.
              </p>
            </div>
          ) : (
            cart.items.map((item) => (
              <div
                key={item.id}
                className="rounded-2xl bg-slate-900/80 border border-white/10 p-3.5 flex gap-3.5"
              >
                <img
                  src={item.image_url}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover bg-slate-950 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-white truncate">{item.name}</div>
                  <div className="text-xs text-slate-400 mt-0.5">{item.variant}</div>
                  <div className="text-sm font-bold text-amber-300 mt-1">
                    ${(item.price * item.quantity).toLocaleString()}
                  </div>

                  <div className="mt-2.5 flex items-center justify-between">
                    <div className="inline-flex items-center gap-1 rounded-lg bg-slate-950 border border-white/10 p-0.5">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-semibold text-white">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => onRemove(item.id)}
                      className="p-1.5 rounded-lg text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                      title="Remove item"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.items.length > 0 && (
          <form onSubmit={handleCheckout} className="p-6 border-t border-white/10 bg-slate-950/60 space-y-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-400">Subtotal</span>
              <span className="text-xl font-bold text-white">${cart.subtotal.toLocaleString()}</span>
            </div>

            {error && <div className="text-xs text-rose-400">{error}</div>}

            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">
                Delivery Address
              </label>
              <input
                type="text"
                required
                minLength={5}
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="221B Baker Street, New York, NY"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:border-amber-400/60"
              />
            </div>

            <button
              type="submit"
              disabled={placing}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-500/20 transition cursor-pointer disabled:opacity-60"
            >
              {placing ? 'Confirming Order...' : `Checkout • $${cart.subtotal.toLocaleString()}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

