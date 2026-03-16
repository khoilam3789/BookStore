import { useState } from 'react';
import StorefrontLayout from '@/Components/Layouts/StorefrontLayout';
import { Product, useCartStore } from '@/store/useCartStore';

interface ProductDetailProps {
  product: Product;
}

const formatCurrency = (value: number): string =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);

export default function ProductDetail({ product }: ProductDetailProps) {
  const addToCart = useCartStore((state) => state.addToCart);
  const [quantity, setQuantity] = useState(1);

  const inStock = product.stock > 0 && product.is_active;

  return (
    <StorefrontLayout categories={product.category ? [product.category] : []}>
      {/* Breadcrumb */}
      <nav className="mb-6 flex overflow-hidden rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-slate-600 shadow-sm md:px-5 md:py-3 text-sm">
         <ol className="flex items-center space-x-1 md:space-x-2">
            <li className="flex items-center">
               <a href="/" className="flex items-center font-semibold text-secondary hover:text-primary transition">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                     <path d="M10.707 2.293a1 1 0 00-1.414 0l-7 7a1 1 0 001.414 1.414L4 10.414V17a1 1 0 001 1h2a1 1 0 001-1v-2a1 1 0 011-1h2a1 1 0 011 1v2a1 1 0 001 1h2a1 1 0 001-1v-6.586l.293.293a1 1 0 001.414-1.414l-7-7z" />
                  </svg>
                  Trang chủ
               </a>
            </li>
            <li className="flex items-center">
               <span className="mx-2 text-slate-400">/</span>
               <span className="font-semibold text-slate-800 truncate" aria-current="page">{product.title}</span>
            </li>
         </ol>
      </nav>

      <div className="grid gap-8 lg:grid-cols-12 bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
        <div className="lg:col-span-5 w-full flex justify-center">
          <div className="relative w-full max-w-md aspect-[3/4] overflow-hidden rounded-xl bg-gradient-to-br from-slate-100 to-slate-200 border border-slate-200 p-8 shadow-inner flex items-center justify-center">
            {/* Badges */}
            <div className="absolute left-4 top-4 z-10 flex flex-col gap-2">
               {product.sku && (
                  <span className="rounded bg-slate-800 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-white shadow-sm">
                     SKU: {product.sku}
                  </span>
               )}
               {!inStock && (
                  <span className="rounded bg-slate-500 px-3 py-1.5 text-xs font-black uppercase tracking-wide text-white shadow-sm">
                     Hết Hàng
                  </span>
               )}
            </div>
            
            {product.image_url ? (
              <img
                src={product.image_url}
                alt={product.title}
                className="h-full w-full rounded-lg object-cover"
              />
            ) : (
              <div className="flex h-5/6 w-3/4 items-center justify-center rounded-r-xl rounded-l-md bg-white shadow-[0_10px_30px_rgba(0,0,0,0.2)] relative">
                <div className="absolute left-2 top-0 bottom-0 w-[2px] bg-slate-200/50"></div>
                <div className="absolute left-4 top-0 bottom-0 w-[1px] bg-slate-200/30"></div>
                <span className="text-9xl font-black text-slate-300 select-none">{product.title.slice(0, 1).toUpperCase()}</span>
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 flex flex-col pt-2">
          <div className="space-y-4 flex-1">
             <div className="flex items-center gap-2">
                <span className="inline-flex rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-primary">Sách Mới</span>
                {product.is_active && product.stock > 0 && (
                   <span className="inline-flex rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">Còn hàng</span>
                )}
             </div>

            <h1 className="text-3xl sm:text-4xl font-black text-slate-900 leading-tight">{product.title}</h1>
            
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-slate-600">
               <p>Tác giả: <span className="font-bold text-slate-800">{product.author || 'Đang cập nhật'}</span></p>
               <p>Nhà xuất bản: <span className="font-bold text-slate-800">NXB Tổng hợp</span></p>
               <p>Kích thước: <span className="font-bold text-slate-800">14 x 20.5 cm</span></p>
            </div>

            <div className="my-6 rounded-xl bg-slate-50 border border-slate-100 p-6">
                <div className="flex items-end gap-4 line-through text-slate-400 font-semibold mb-1">
                   {formatCurrency(product.price * 1.25)}
                </div>
                <div className="flex items-center gap-4">
                  <p className="text-4xl sm:text-5xl font-black text-blue-600">{formatCurrency(product.price)}</p>
                  <span className="rounded bg-blue-100 px-2.5 py-1 text-sm font-bold text-blue-600 border border-blue-200">-20%</span>
                </div>
            </div>

            <div className="space-y-3">
              <label htmlFor="qty" className="text-sm font-semibold text-slate-700 block">
                Số lượng
              </label>
              <div className="flex items-center">
                 <button 
                   className="flex h-11 w-11 items-center justify-center rounded-l-lg border border-slate-300 bg-slate-50 text-slate-500 hover:bg-slate-200 transition"
                   onClick={() => setQuantity(Math.max(1, quantity - 1))}
                   disabled={!inStock}
                 >
                    -
                 </button>
                 <input
                   id="qty"
                   type="number"
                   min={1}
                   max={Math.max(product.stock, 1)}
                   value={quantity}
                   onChange={(event) => {
                     const parsed = Number(event.target.value || 1);
                     if (!Number.isFinite(parsed)) {
                       setQuantity(1);
                       return;
                     }
                     const next = Math.max(1, Math.min(parsed, Math.max(product.stock, 1)));
                     setQuantity(next);
                   }}
                   disabled={!inStock}
                   className="h-11 w-16 border-y border-x-0 border-slate-300 text-center text-lg font-bold outline-none focus:border-secondary focus:ring-0 appearance-none m-0"
                 />
                 <button 
                   className="flex h-11 w-11 items-center justify-center rounded-r-lg border border-slate-300 bg-slate-50 text-slate-500 hover:bg-slate-200 transition"
                   onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                   disabled={!inStock}
                 >
                    +
                 </button>
                 <span className="ml-4 text-sm text-slate-500">{product.stock} sản phẩm có sẵn</span>
              </div>
            </div>
          </div>

          <div className="mt-8 flex gap-4">
            <button
              type="button"
              disabled={!inStock}
              onClick={() => addToCart(product, quantity)}
              className={`flex-1 rounded-xl px-6 py-4 text-sm sm:text-base font-black tracking-wide uppercase shadow-sm transition flex items-center justify-center gap-2 border-2 ${
                inStock
                  ? 'border-blue-600 text-blue-600 bg-white hover:bg-blue-600 hover:text-white'
                  : 'cursor-not-allowed border-slate-200 bg-slate-100 text-slate-400'
              }`}
            >
              <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                <circle cx="9" cy="21" r="1.5" />
                <circle cx="20" cy="21" r="1.5" />
              </svg>
              {inStock ? 'Thêm vào giỏ hàng' : 'Tạm hết hàng'}
            </button>
            
            <button
              type="button"
              disabled={!inStock}
              onClick={() => {
                 addToCart(product, quantity);
                 window.location.href = '/checkout';
              }}
              className={`flex-1 rounded-xl px-6 py-4 text-sm sm:text-base font-black tracking-wide uppercase shadow-md transition flex items-center justify-center gap-2 ${
                inStock
                  ? 'bg-blue-600 text-white hover:bg-blue-700 hover:shadow-lg hover:-translate-y-0.5'
                  : 'cursor-not-allowed bg-slate-200 text-slate-400'
              }`}
            >
              Mua ngay
            </button>
          </div>
        </div>
      </div>
      
      {/* Product Description Tabs Placeholder */}
      <div className="mt-8 bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm">
         <div className="flex border-b border-slate-200 mb-6 font-semibold overflow-x-auto hide-scrollbar">
            <button className="px-6 py-3 border-b-2 border-primary text-primary whitespace-nowrap">Giới Thiệu Sách</button>
            <button className="px-6 py-3 text-slate-500 hover:text-slate-800 transition whitespace-nowrap">Thông Tin Chi Tiết</button>
            <button className="px-6 py-3 text-slate-500 hover:text-slate-800 transition whitespace-nowrap">Đánh Giá (0)</button>
         </div>
         <div className="prose prose-sm sm:prose-base prose-slate max-w-none">
            <p>
               Nội dung giới thiệu chi tiết về tác phẩm {product.title}. Cuốn sách này mang đến cho bạn những trải nghiệm tri thức quý giá, với các thông tin cập nhật, chính xác và đầy nguồn cảm hứng.
            </p>
         </div>
      </div>
    </StorefrontLayout>
  );
}
