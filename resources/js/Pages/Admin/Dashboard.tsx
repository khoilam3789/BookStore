import AdminLayout from '@/Components/Layouts/AdminLayout';
import { 
  Book, BookOpen, ShoppingBag, Clock, 
  Ticket, Tag, Users, ShieldCheck,
  Activity, MoreHorizontal, Eye, ExternalLink,
  TrendingDown, TrendingUp, ChevronRight
} from 'lucide-react';
import { Link } from '@inertiajs/react';

interface Stats {
  books: number;
  activeBooks: number;
  orders: number;
  pendingOrders: number;
  vouchers: number;
  activeVouchers: number;
  users: number;
  admins: number;
  activityLogs: number;
}

interface RecentOrder {
  id: number;
  receiver_name: string;
  final_amount: number;
  status: string;
  created_at: string;
}

interface DashboardProps {
  stats: Stats;
  recentOrders: RecentOrder[];
  lowStockBooks: Array<{
    id: number;
    title: string;
    sku: string;
    stock: number;
  }>;
}

const money = (value: number): string =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

const getStatusBadge = (status: string) => {
  switch (status.toLowerCase()) {
    case 'pending':
    case 'chờ xử lý':
      return <span className="inline-flex items-center gap-1.5 rounded-full bg-highlight/10 px-2.5 py-1 text-xs font-semibold text-highlight"><span className="h-1.5 w-1.5 rounded-full bg-highlight"></span>Chờ xử lý</span>;
    case 'completed':
    case 'hoàn thành':
      return <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-semibold text-emerald-700"><span className="h-1.5 w-1.5 rounded-full bg-emerald-600"></span>Hoàn thành</span>;
    case 'cancelled':
    case 'đã hủy':
      return <span className="inline-flex items-center gap-1.5 rounded-full bg-accent/10 px-2.5 py-1 text-xs font-semibold text-accent"><span className="h-1.5 w-1.5 rounded-full bg-accent"></span>Đã hủy</span>;
    default:
      return <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700"><span className="h-1.5 w-1.5 rounded-full bg-slate-500"></span>{status}</span>;
  }
};

export default function Dashboard({ stats, recentOrders, lowStockBooks }: DashboardProps) {
  const mainCards = [
    { 
      label: 'Tổng đơn hàng', 
      value: stats.orders, 
      icon: ShoppingBag, 
      color: 'bg-primary',
      iconColor: 'text-primary',
      bgColor: 'bg-primary/10',
      trend: { value: '+12.5%', isPositive: true }
    },
    { 
      label: 'Đơn chờ xử lý', 
      value: stats.pendingOrders, 
      icon: Clock, 
      color: 'bg-highlight',
      iconColor: 'text-highlight',
      bgColor: 'bg-highlight/10',
      trend: { value: 'Cần duyệt ngay', isPositive: false, isUrgent: true }
    },
    { 
      label: 'Tổng sách', 
      value: stats.books, 
      icon: Book, 
      color: 'bg-secondary',
      iconColor: 'text-secondary',
      bgColor: 'bg-secondary/10',
      trend: { value: '+3.2%', isPositive: true }
    },
    { 
      label: 'Khách hàng', 
      value: stats.users, 
      icon: Users, 
      color: 'bg-emerald-500',
      iconColor: 'text-emerald-500',
      bgColor: 'bg-emerald-500/10',
      trend: { value: '+8.1%', isPositive: true }
    },
  ];

  const secondaryCards = [
    { label: 'Sách đang bán', value: stats.activeBooks, icon: BookOpen },
    { label: 'Voucher tổng', value: stats.vouchers, icon: Ticket },
    { label: 'Voucher đang chạy', value: stats.activeVouchers, icon: Tag },
    { label: 'Tài khoản Admin', value: stats.admins, icon: ShieldCheck },
    { label: 'Lịch sử thao tác', value: stats.activityLogs, icon: Activity },
  ];

  return (
    <AdminLayout>
      <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900">Tổng quan quản trị</h1>
          <p className="text-sm text-slate-500">Xin chào, đây là tình hình kinh doanh hôm nay của bạn.</p>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/admin/orders" className="inline-flex items-center gap-2 rounded-lg bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm ring-1 ring-inset ring-slate-300 hover:bg-slate-50 transition-colors">
            Xử lý đơn hàng
          </Link>
          <button className="inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-primary/90 transition-colors">
            Tải báo cáo
          </button>
        </div>
      </div>

      <section className="space-y-8">
        {/* Main Stats Grid */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {mainCards.map((card, idx) => {
            const Icon = card.icon;
            return (
              <article key={idx} className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-sm ring-1 ring-slate-200 transition-all hover:shadow-md">
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gradient-to-br from-transparent to-slate-50 opacity-50 transition-transform group-hover:scale-110"></div>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-slate-500">{card.label}</p>
                    <p className="mt-2 text-3xl font-black tracking-tight text-slate-900">{card.value}</p>
                  </div>
                  <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${card.bgColor} ${card.iconColor}`}>
                    <Icon size={24} strokeWidth={2.5} />
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2 text-sm">
                  {card.trend && (
                    <span className={`flex items-center gap-1 font-semibold ${
                      card.trend.isUrgent ? 'text-accent' : 
                      card.trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
                    }`}>
                      {card.trend.isUrgent ? null : card.trend.isPositive ? <TrendingUp size={16} /> : <TrendingDown size={16} />}
                      {card.trend.value}
                    </span>
                  )}
                  {!card.trend?.isUrgent && <span className="text-slate-400">so với tháng trước</span>}
                </div>
              </article>
            );
          })}
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Recent Orders - Takes up 2 columns */}
          <div className="lg:col-span-2 overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="border-b border-slate-200 px-6 py-5 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black text-slate-900">Đơn hàng gần đây</h2>
                <p className="text-sm text-slate-500">Các giao dịch mua sách mới nhất</p>
              </div>
              <Link href="/admin/orders" className="text-sm font-semibold text-primary hover:text-primary/80 flex items-center gap-1">
                Xem tất cả <ExternalLink size={16} />
              </Link>
            </div>
            
            <div className="overflow-x-auto">
              {recentOrders.length > 0 ? (
                <table className="w-full text-left text-sm whitespace-nowrap">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="px-6 py-4 font-semibold">Mã đơn</th>
                      <th className="px-6 py-4 font-semibold">Khách hàng</th>
                      <th className="px-6 py-4 font-semibold text-right">Tổng tiền</th>
                      <th className="px-6 py-4 font-semibold">Trạng thái</th>
                      <th className="px-6 py-4 font-semibold">Thời gian</th>
                      <th className="px-6 py-4 font-semibold text-right">Thao tác</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="transition-colors hover:bg-slate-50/50 group">
                        <td className="px-6 py-4 font-bold text-slate-900">#{order.id}</td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-500 font-bold border border-slate-200">
                              {(order.receiver_name || 'U').charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-slate-700">{order.receiver_name || 'Khách vắng lai'}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-slate-900">{money(order.final_amount)}</td>
                        <td className="px-6 py-4">{getStatusBadge(order.status)}</td>
                        <td className="px-6 py-4 text-slate-500">{new Date(order.created_at).toLocaleDateString('vi-VN')}</td>
                        <td className="px-6 py-4 text-right">
                          <button className="text-slate-400 hover:text-primary transition-colors p-1.5 rounded-md hover:bg-primary/10">
                            <MoreHorizontal size={20} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <div className="flex flex-col items-center justify-center py-12">
                  <div className="h-16 w-16 rounded-full bg-slate-100 flex items-center justify-center mb-4">
                    <ShoppingBag size={32} className="text-slate-400" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">Chưa có đơn hàng nào</h3>
                  <p className="text-xs text-slate-500 mt-1">Đơn hàng mới sẽ được hiển thị tại đây.</p>
                </div>
              )}
            </div>
          </div>

          {/* Secondary Stats - 1 column */}
          <div className="space-y-6">
            <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-6 flex flex-col justify-between h-[180px] bg-gradient-to-br from-primary to-primary/80 text-white relative overflow-hidden">
              <div className="absolute -right-4 -bottom-4 h-32 w-32 rounded-full bg-white/10 blur-2xl"></div>
              <div className="absolute top-4 right-4 text-white/50">
                <Ticket size={48} />
              </div>
              <div>
                <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-1 text-xs font-semibold backdrop-blur-sm">
                  Cập nhật hệ thống
                </span>
                <h3 className="mt-4 text-xl font-black">Chương trình khuyến mãi</h3>
              </div>
              <Link href="/admin/vouchers" className="text-sm font-bold flex items-center gap-2 hover:gap-3 transition-all">
                Quản lý vouchers ngay <ChevronRight size={16} />
              </Link>
            </div>

            <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-6">
              <h2 className="text-lg font-black text-slate-900 mb-4">Hoạt động khác</h2>
              <ul className="space-y-4">
                {secondaryCards.map((card, idx) => {
                  const Icon = card.icon;
                  return (
                    <li key={idx} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-slate-600 transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                          <Icon size={18} />
                        </div>
                        <span className="text-sm font-semibold text-slate-700">{card.label}</span>
                      </div>
                      <span className="font-bold text-slate-900">{card.value}</span>
                    </li>
                  );
                })}
              </ul>
            </div>

            <div className="rounded-2xl bg-white shadow-sm ring-1 ring-slate-200 p-6">
              <h2 className="text-lg font-black text-slate-900 mb-1">Sách sắp hết hàng</h2>
              <p className="text-xs text-slate-500 mb-4">Cảnh báo tồn kho dưới 10 cuốn.</p>
              {lowStockBooks.length > 0 ? (
                <ul className="space-y-3">
                  {lowStockBooks.map((book) => (
                    <li key={book.id} className="flex items-start justify-between gap-3 rounded-lg border border-slate-100 px-3 py-2">
                      <div>
                        <p className="text-sm font-semibold text-slate-800 line-clamp-2">{book.title}</p>
                        <p className="text-xs text-slate-500">{book.sku}</p>
                      </div>
                      <span className="rounded-full bg-amber-100 px-2 py-1 text-xs font-bold text-amber-800">
                        {book.stock}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500">Hiện chưa có sách nào dưới ngưỡng tồn kho cảnh báo.</p>
              )}
            </div>
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}
