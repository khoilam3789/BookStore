import { router } from '@inertiajs/react';
import { useCartStore } from '@/store/useCartStore';

interface CartDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);

export default function CartDrawer({ open, onOpenChange }: CartDrawerProps) {
  const items = useCartStore((state) => state.items);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const updateQuantity = useCartStore((state) => state.updateQuantity);
  const clearCart = useCartStore((state) => state.clearCart);
  const cartTotal = useCartStore((state) => state.cartTotal());
  const itemCount = useCartStore((state) => state.itemCount());

  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50">
      <button
        type="button"
        onClick={() => onOpenChange(false)}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        aria-label="Đóng giỏ hàng"
      />

      <aside className="absolute right-0 top-0 h-full w-full max-w-md border-l border-slate-200 bg-white shadow-2xl flex flex-col transform transition-transform duration-300">
        <div className="flex h-full flex-col">
          <div className="bg-[#004694] px-5 py-4 text-white flex items-center justify-between">
            <div>
              <h2 className="text-lg font-black uppercase tracking-wide">Giỏ hàng</h2>
              <p className="text-sm text-blue-100">{itemCount} sản phẩm</p>
            </div>
            <button
              type="button"
              onClick={() => onOpenChange(false)}
              className="rounded-lg p-2 text-white hover:bg-blue-800 transition"
              aria-label="Đóng"
            >
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-5 bg-slate-50">
            {items.length === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 shadow-sm">
                 <svg viewBox="0 0 24 24" className="mx-auto h-10 w-10 text-slate-300 mb-3" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M3 3h2l.5 2m0 0L7 14h10l2-7H5.5z" />
                    <circle cx="10" cy="19" r="1.5" />
                    <circle cx="17" cy="19" r="1.5" />
                 </svg>
                 Giỏ hàng đang trống.
              </div>
            ) : (
              items.map((item) => (
                <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm relative group overflow-hidden">
                  <div className="absolute top-0 left-0 w-1 h-full bg-secondary"></div>
                  <div className="flex items-start justify-between gap-3 pl-2">
                    <div className="flex-1 pr-2">
                      <h3 className="line-clamp-2 text-sm font-bold text-slate-800 leading-snug">{item.title}</h3>
                      <p className="mt-1 text-sm font-black text-secondary">{formatCurrency(item.price)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.id)}
                      className="text-slate-400 hover:text-blue-600 transition p-1"
                      aria-label="Xóa sản phẩm"
                    >
                      <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2">
                         <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  <div className="mt-4 flex items-center gap-2 pl-2">
                    <div className="flex items-center rounded-lg border border-slate-200 bg-slate-50">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center text-slate-500 hover:text-[#004694] transition"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          value={item.quantity}
                          min={1}
                          max={Math.max(item.stock, 1)}
                          onChange={(event) => updateQuantity(item.id, Number(event.target.value || 1))}
                          className="h-8 w-12 border-0 bg-transparent text-center text-sm font-semibold p-0 focus:ring-0"
                        />
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="flex h-8 w-8 items-center justify-center text-slate-500 hover:text-[#004694] transition"
                        >
                          +
                        </button>
                    </div>
                  </div>
                </article>
              ))
            )}
          </div>

          <div className="space-y-4 border-t border-slate-200 bg-white p-5 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
            <div className="flex items-center justify-between text-base">
              <span className="font-semibold text-slate-600">Tổng cộng</span>
              <span className="text-xl font-black text-blue-600">{formatCurrency(cartTotal)}</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={clearCart}
                disabled={items.length === 0}
                className="rounded-lg border-2 border-slate-200 px-4 py-3 text-sm font-bold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-200 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Xóa giỏ
              </button>

              <button
                type="button"
                disabled={items.length === 0}
                onClick={() => {
                  onOpenChange(false);
                  router.get('/checkout');
                }}
                className="rounded-lg bg-blue-600 px-4 py-3 text-sm font-black uppercase tracking-wide text-white shadow-md transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-600 focus:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-60"
              >
                Thanh toán
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
