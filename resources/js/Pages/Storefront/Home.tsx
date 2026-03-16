import { useEffect, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import ProductCard from '@/Components/ProductCard';
import StorefrontLayout from '@/Components/Layouts/StorefrontLayout';
import BannerSlider from '@/Components/BannerSlider';
import { Product } from '@/store/useCartStore';

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface Pagination<T> {
  data: T[];
  links: PaginationLink[];
  total: number;
}

interface HomeProps {
  products: Pagination<Product>;
  categories: string[];
  filters: {
    search: string | null;
    category: string | null;
  };
}

export default function Home({ products, categories, filters }: HomeProps) {
  const [keyword, setKeyword] = useState(filters.search || '');
  const [category, setCategory] = useState(filters.category || 'All');

  // Debounce search typing
  useEffect(() => {
    const timer = setTimeout(() => {
      // Only push route if changed from init props to avoid infinite loop
      if (keyword !== (filters.search || '') || category !== (filters.category || 'All')) {
          router.get(
            '/',
            { search: keyword, category: category },
            { preserveState: true, preserveScroll: true, replace: true }
          );
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [keyword, category]);

  const resultCount = products.total;

  return (
    <StorefrontLayout
      categories={categories}
      selectedCategory={category}
      onCategoryChange={setCategory}
      onSearchChange={setKeyword}
      initialSearch={filters.search || ''}
    >
      <section className="space-y-8">
        <BannerSlider />
        
        {/* Section Title */}
        <div className="flex items-end justify-between border-b-2 border-primary pb-3 mt-12">
          <div className="flex items-center gap-3">
            <h2 className="text-2xl font-black uppercase tracking-tight text-primary">Sách nổi bật</h2>
            <div className="hidden sm:block rounded-full bg-blue-600 px-2 py-0.5 text-xs font-bold text-white uppercase ml-2 animate-pulse">
              Hot
            </div>
          </div>
          <span className="text-sm rounded-md bg-slate-100 px-3 py-1 font-semibold text-slate-500">{resultCount} kết quả</span>
        </div>

        {products.data.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-12 text-center text-slate-500">
            <svg viewBox="0 0 24 24" className="mx-auto h-12 w-12 text-slate-300 mb-4" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <p className="text-lg font-medium text-slate-700">Không tìm thấy sản phẩm.</p>
            <p className="mt-1">Vui lòng thử từ khóa hoặc danh mục khác.</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {products.data.map((product: Product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        {/* Pagination Block */}
        <div className="flex flex-wrap items-center justify-center gap-2 pt-8">
          {products.links.map((link) => (
            <Link
              key={`${link.label}-${link.url}`}
              href={link.url || '#'}
              className={`min-w-[40px] text-center rounded-md border px-3 py-2 text-sm font-semibold transition ${
                link.active
                  ? 'border-primary bg-primary text-white shadow-sm hover:bg-blue-800'
                  : 'border-slate-200 bg-white text-slate-700 hover:border-secondary hover:text-secondary hover:bg-slate-50'
              } ${!link.url ? 'pointer-events-none opacity-50 bg-slate-50 text-slate-400' : ''}`}
              dangerouslySetInnerHTML={{ __html: link.label }}
            />
          ))}
        </div>
      </section>
    </StorefrontLayout>
  );
}
