import { useEffect, useRef, useState } from 'react';
import { Link } from '@inertiajs/react';
import { Product, useCartStore } from '@/store/useCartStore';

interface ProductCardProps {
  product: Product;
}

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);

export default function ProductCard({ product }: ProductCardProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const isOutOfStock = product.stock <= 0 || !product.is_active;
  const coverLabel = product.title.slice(0, 1).toUpperCase();
  const [justAdded, setJustAdded] = useState(false);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) {
        window.clearTimeout(resetTimerRef.current);
      }
    };
  }, []);

  const handleAddToCart = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    addToCart(product, 1);
    setJustAdded(true);

    if (resetTimerRef.current !== null) {
      window.clearTimeout(resetTimerRef.current);
    }

    resetTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 900);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white transition hover:border-secondary hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)]">
      {/* Badges */}
      <div className="absolute left-2 top-2 z-10 flex flex-col gap-1.5">
        {isOutOfStock ? (
          <span className="rounded bg-slate-500 px-2 py-0.5 text-[10px] font-bold text-white uppercase shadow-sm">
            Hết Hàng
          </span>
        ) : (
          <span className="rounded bg-blue-600 px-2 py-0.5 text-[10px] font-bold text-white uppercase shadow-sm shadow-blue-500/20">
            -20%
          </span>
        )}
      </div>

      <Link href={`/products/${product.id}`} className="block relative">
        <div className="relative aspect-[3/4] w-full overflow-hidden bg-gradient-to-br from-slate-100 to-slate-200 p-5 flex items-center justify-center">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.title}
              className="h-full w-full rounded-md object-cover"
              loading="lazy"
            />
          ) : (
            <div className="flex h-[80%] w-[70%] items-center justify-center rounded-r-md rounded-l-sm bg-white shadow-[2px_4px_12px_rgba(0,0,0,0.15)] relative">
              <div className="absolute left-1 top-0 bottom-0 w-[1px] bg-slate-200/50"></div>
              <div className="absolute left-2 top-0 bottom-0 w-[1px] bg-slate-200/30"></div>
              <span className="text-7xl font-black text-slate-300 select-none group-hover:scale-110 transition-transform duration-500 ease-out">{coverLabel}</span>
            </div>
          )}
        </div>
        
        {/* Quick actions overlay - appears on hover */}
        <div className="absolute inset-0 bg-primary/0 transition-colors duration-300 group-hover:bg-primary/5 flex items-center justify-center opacity-0 group-hover:opacity-100">
           <div className="bg-white text-secondary font-bold text-xs px-4 py-2 rounded-full shadow-lg border border-secondary/20 translate-y-4 group-hover:translate-y-0 transition-all duration-300">
              Chi tiết
           </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4 bg-white z-10">
        <div className="flex-1 space-y-1">
          <Link href={`/products/${product.id}`} className="block">
             <h3 className="line-clamp-2 text-sm font-semibold text-slate-800 leading-snug group-hover:text-secondary transition-colors" title={product.title}>
               {product.title}
             </h3>
          </Link>
          <p className="text-xs text-slate-500 line-clamp-1">{product.author || 'Đang cập nhật'}</p>
        </div>

        <div className="mt-3 flex flex-col mb-4">
          <div className="flex items-center gap-2">
            <span className="text-base font-black text-secondary">{formatCurrency(product.price)}</span>
            <span className="text-xs font-semibold text-slate-400 line-through">{formatCurrency(product.price * 1.25)}</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          className={`mt-auto w-full rounded border-2 py-1.5 text-xs font-bold transition flex items-center justify-center gap-2 ${
            isOutOfStock
              ? 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
              : justAdded
              ? 'border-emerald-600 bg-emerald-600 text-white scale-[1.02]'
              : 'border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white'
          }`}
        >
          {justAdded ? (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M5 13l4 4L19 7" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
          )}
          {justAdded ? 'Đã thêm vào giỏ' : 'Ghi nhận giỏ'}
        </button>
      </div>
    </article>
  );
}
