import { PropsWithChildren, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { 
  LayoutDashboard, 
  Book, 
  ShoppingCart, 
  DollarSign, 
  Ticket, 
  PackagePlus,
  Users, 
  History, 
  LogOut, 
  Menu,
  X,
  Bell,
  ChevronRight
} from 'lucide-react';

interface AuthUser {
  id: number;
  name: string;
  email: string;
  is_admin: boolean;
  role: 'admin' | 'order_staff' | 'customer';
}

interface PageProps extends Record<string, unknown> {
  auth: {
    user: AuthUser | null;
  };
  flash: {
    success?: string;
    error?: string;
  };
}

interface NavItem {
  href: string;
  label: string;
  icon: typeof LayoutDashboard;
  exact?: boolean;
  roles: AuthUser['role'][];
}

const navItems: NavItem[] = [
  { href: '/admin', label: 'Tổng quan', icon: LayoutDashboard, exact: true, roles: ['admin'] },
  { href: '/admin/products', label: 'Sách', icon: Book, roles: ['admin'] },
  { href: '/admin/inventory/imports', label: 'Nhập kho', icon: PackagePlus, roles: ['admin'] },
  { href: '/admin/orders', label: 'Đơn hàng', icon: ShoppingCart, roles: ['admin', 'order_staff'] },
  { href: '/admin/revenue', label: 'Doanh thu', icon: DollarSign, roles: ['admin'] },
  { href: '/admin/vouchers', label: 'Voucher', icon: Ticket, roles: ['admin'] },
  { href: '/admin/users', label: 'Người dùng', icon: Users, roles: ['admin'] },
  { href: '/admin/logs', label: 'Lịch sử thao tác', icon: History, roles: ['admin'] },
];

export default function AdminLayout({ children }: PropsWithChildren) {
  const { auth, flash } = usePage<PageProps>().props;
  const { url } = usePage();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const userRole = auth.user?.role ?? 'customer';
  const visibleNavItems = navItems.filter((item) => item.roles.includes(userRole));
  const adminHomeHref = userRole === 'order_staff' ? '/admin/orders' : '/admin';

  // Generate breadcrumb from url
  const getBreadcrumb = () => {
    const segments = url.split('?')[0].split('/').filter(Boolean);
    if (segments.length <= 1) return 'Tổng quan';
    const currentItem = visibleNavItems.find(item => item.href === `/${segments[0]}/${segments[1]}`);
    return currentItem ? currentItem.label : 'Chi tiết';
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white shadow-sm">
        <div className="mx-auto flex h-16 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="-ml-2 rounded-md p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
            >
              {isSidebarOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
            <Link href={adminHomeHref} className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary font-bold text-white">
                B
              </div>
              <span className="hidden text-xl font-black tracking-tight text-slate-900 sm:block">
                Admin <span className="text-primary">Panel</span>
              </span>
            </Link>
            
            <div className="ml-8 hidden items-center gap-2 text-sm text-slate-500 lg:flex">
              <Link href={adminHomeHref} className="transition-colors hover:text-primary">Admin</Link>
              <ChevronRight size={14} />
              <span className="font-semibold text-slate-900">{getBreadcrumb()}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            <button className="relative rounded-full p-2 text-slate-500 transition-colors hover:bg-slate-100">
              <Bell size={20} />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent"></span>
            </button>
            
            <div className="hidden h-6 w-px bg-slate-200 sm:block"></div>
            
            <div className="group relative flex cursor-pointer items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-full border border-primary/20 bg-primary/10 font-bold text-primary">
                {auth.user?.name.charAt(0).toUpperCase()}
              </div>
              <span className="hidden text-sm font-semibold text-slate-700 transition-colors group-hover:text-primary sm:block">
                {auth.user?.name}
              </span>
            </div>
            
            <div className="hidden h-6 w-px bg-slate-200 sm:block"></div>
            
            <div className="hidden items-center gap-2 sm:flex">
              <Link href="/" className="text-sm font-semibold text-slate-600 transition-colors hover:text-primary">
                Về Store
              </Link>
              <Link href="/logout" method="post" as="button" className="rounded-full p-2 text-slate-500 transition-colors hover:bg-accent/10 hover:text-accent" title="Đăng xuất">
                <LogOut size={20} />
              </Link>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside className={`
          absolute inset-y-0 left-0 z-30 w-64 transform border-r border-slate-200 bg-white transition-transform duration-300 ease-in-out lg:static lg:translate-x-0
          ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        `}>
          <div className="h-full overflow-y-auto px-3 py-6">
            <nav className="space-y-1">
              <div className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                Menu Quản Lý
              </div>
              {visibleNavItems.map((item) => {
                const isActive = item.exact 
                  ? url === item.href || url === item.href + '/' 
                  : url.startsWith(item.href);
                const Icon = item.icon;
                
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`
                      group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-semibold transition-all duration-200
                      ${isActive 
                        ? 'bg-primary text-white shadow-md shadow-primary/20' 
                        : 'text-slate-600 hover:bg-primary/5 hover:text-primary'
                      }
                    `}
                  >
                    <Icon size={20} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-primary'} />
                    {item.label}
                  </Link>
                );
              })}
            </nav>
            
            {/* Quick Actions at bottom of sidebar */}
            {userRole === 'admin' && (
              <div className="mt-8 px-3">
                <div className="rounded-xl border border-primary/10 bg-primary/5 p-4 text-center">
                  <div className="mx-auto mb-2 flex h-10 w-10 items-center justify-center rounded-full bg-primary/20 text-primary">
                    <Ticket size={20} />
                  </div>
                  <h4 className="text-sm font-bold text-slate-800">Tạo Khuyến mãi</h4>
                  <p className="mt-1 text-xs text-slate-500">Tạo voucher mới cho chiến dịch.</p>
                  <Link href="/admin/vouchers" className="mt-3 block w-full rounded-md bg-primary py-2 text-xs font-bold text-white shadow-sm transition hover:bg-primary/90">
                    Quản lý Voucher
                  </Link>
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Overlay for mobile */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 z-20 bg-slate-900/50 backdrop-blur-sm lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          ></div>
        )}

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">
            {flash.success && (
              <div className="flex items-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 shadow-sm">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-100">
                  <span className="text-emerald-600">✓</span>
                </div>
                {flash.success}
              </div>
            )}
            {flash.error && (
              <div className="flex items-center gap-3 rounded-xl border border-accent/20 bg-accent/5 px-4 py-3 text-sm font-semibold text-accent shadow-sm">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent/10">
                  <span className="text-accent">!</span>
                </div>
                {flash.error}
              </div>
            )}
            
            {/* Page content */}
            <div className="animate-in fade-in duration-500">
              {children}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
