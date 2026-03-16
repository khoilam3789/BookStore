import { ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import CartDrawer from '@/Components/CartDrawer';
import { useCartStore } from '@/store/useCartStore';

interface StorefrontLayoutProps {
  children: ReactNode;
  categories?: string[];
  selectedCategory?: string;
  onCategoryChange?: (category: string) => void;
  onSearchChange?: (keyword: string) => void;
  initialSearch?: string;
}

interface AuthUser {
  id: number;
  name: string;
  email: string;
  role?: 'admin' | 'order_staff';
}

interface PageProps extends Record<string, unknown> {
  auth: {
    user: AuthUser | null;
  };
}

export default function StorefrontLayout({
  children,
  categories = [],
  selectedCategory = 'All',
  onCategoryChange,
  onSearchChange,
  initialSearch = '',
}: StorefrontLayoutProps) {
  const { auth } = usePage<PageProps>().props;
  const [search, setSearch] = useState(initialSearch || '');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const accountMenuRef = useRef<HTMLDivElement | null>(null);
  const itemCount = useCartStore((state) => state.itemCount());

  const mergedCategories = useMemo(() => {
    const cleaned = categories.filter((item) => item && item.trim().length > 0);
    return ['All', ...cleaned];
  }, [categories]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (!accountMenuRef.current) {
        return;
      }

      if (!accountMenuRef.current.contains(event.target as Node)) {
        setIsAccountMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans">
      <header className="sticky top-0 z-40 bg-white shadow-md">
        {/* Main Header */}
        <div className="bg-[#004694] text-white">
          <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-6 px-4 py-6 sm:px-6 lg:px-8">
            <a href="/" className="shrink-0 flex items-center gap-3">
              <img
                src="/images/Logo.png"
                alt="BookStore"
                className="h-14 w-auto rounded-md bg-white p-1 shadow-md"
              />
            </a>

            <div className="flex-1 max-w-3xl mx-auto">
              <div className="relative flex w-full shadow-lg rounded-md overflow-hidden">
                <input
                  type="search"
                  value={search}
                  onChange={(event) => {
                    const value = event.target.value;
                    setSearch(value);
                    onSearchChange?.(value);
                  }}
                  placeholder="Tìm kiếm tựa sách, tác giả, nhà xuất bản..."
                  className="w-full border-0 bg-white px-5 py-3.5 text-sm text-slate-900 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-secondary focus:border-transparent"
                />
                <button className="flex items-center justify-center bg-blue-600 px-8 text-white transition hover:bg-blue-700">
                  <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <circle cx="11" cy="11" r="8" />
                    <path d="M21 21l-4.3-4.3" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="flex items-center gap-6 shrink-0">
              <div ref={accountMenuRef} className="relative">
                <button
                  type="button"
                  onClick={() => setIsAccountMenuOpen((current) => !current)}
                  className="relative group flex flex-col items-center justify-center text-white hover:text-yellow-400 transition"
                  aria-label="Mở menu tài khoản"
                >
                  <div className="relative mb-1">
                    <svg viewBox="0 0 24 24" className="h-7 w-7" stroke="currentColor" strokeWidth="1.8" fill="none">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M4 21a8 8 0 0116 0" />
                    </svg>
                  </div>
                  <span className="text-[10px] uppercase font-semibold">Tài khoản</span>
                </button>

                {isAccountMenuOpen && (
                  <div className="absolute right-0 top-full mt-2 w-56 rounded-lg border border-slate-200 bg-white p-2 text-slate-900 shadow-xl">
                    {auth.user ? (
                      <>
                        <div className="mb-2 rounded-md bg-slate-50 px-3 py-2">
                          <p className="text-sm font-semibold text-slate-900">{auth.user.name}</p>
                          <p className="text-xs text-slate-500">{auth.user.email}</p>
                        </div>

                        {auth.user.role === 'admin' && (
                          <Link
                            href="/admin"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Trang quản lí
                          </Link>
                        )}

                        {auth.user.role === 'order_staff' && (
                          <Link
                            href="/admin/orders"
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                          >
                            Đơn hàng
                          </Link>
                        )}

                        <Link
                          href="/logout"
                          method="post"
                          as="button"
                          onClick={() => setIsAccountMenuOpen(false)}
                          className="mt-1 block w-full rounded-md px-3 py-2 text-left text-sm font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          Đăng xuất
                        </Link>
                      </>
                    ) : (
                      <Link
                        href="/login"
                        onClick={() => setIsAccountMenuOpen(false)}
                        className="block rounded-md px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100"
                      >
                        Đăng nhập
                      </Link>
                    )}
                  </div>
                )}
              </div>

               <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="relative group flex flex-col items-center justify-center text-white hover:text-yellow-400 transition"
                  aria-label="Mở giỏ hàng"
                >
                  <div className="relative mb-1">
                    <svg viewBox="0 0 24 24" className="h-7 w-7" stroke="currentColor" strokeWidth="1.8" fill="none">
                      <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
                      <circle cx="9" cy="21" r="1" />
                      <circle cx="20" cy="21" r="1" />
                    </svg>
                    {itemCount > 0 && (
                      <span className="absolute -right-2 -top-2 inline-flex h-5 w-5 items-center justify-center rounded-full bg-yellow-400 text-[10px] font-bold text-[#004694] shadow-sm">
                        {itemCount}
                      </span>
                    )}
                  </div>
                  <span className="text-[10px] uppercase font-semibold">Giỏ hàng</span>
               </button>
            </div>
          </div>

          {mergedCategories.length > 1 && (
            <div className="border-t border-white/20 bg-[#003a7a]">
              <div className="mx-auto w-full max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
                <div className="hidden items-center gap-2 md:flex">
                  {mergedCategories.map((category) => {
                    const isActive = selectedCategory === category;

                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => onCategoryChange?.(category)}
                        className={`rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wide transition ${
                          isActive
                            ? 'bg-yellow-400 text-[#003a7a]'
                            : 'bg-white/10 text-white hover:bg-white/20'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>

                <div className="md:hidden">
                  <select
                    value={selectedCategory}
                    onChange={(event) => onCategoryChange?.(event.target.value)}
                    className="w-full rounded-md border border-white/30 bg-white/10 px-3 py-2 text-sm font-semibold text-white"
                  >
                    {mergedCategories.map((category) => (
                      <option key={category} value={category} className="text-slate-900">
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>


      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">{children}</main>

      {/* Footer Strip Placeholder */}
      <footer className="bg-white border-t border-slate-200 mt-12 py-8 text-center text-sm text-slate-500">
        <p>© 2026 Nhà sách Phương Nam Clone. All rights reserved.</p>
      </footer>

      <CartDrawer open={isCartOpen} onOpenChange={setIsCartOpen} />
    </div>
  );
}
