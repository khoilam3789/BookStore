import { FormEvent, useMemo } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface Filters {
  filter_type: 'day' | 'month';
  date: string;
  month: string;
}

interface Summary {
  orders_count: number;
  revenue: number;
  cost: number;
  profit: number;
  profit_margin: number;
  average_order_value: number;
}

interface PeriodStat {
  label: string;
  revenue: number;
  cost: number;
  profit: number;
  orders: number;
}

interface RevenueOrder {
  id: number;
  receiver_name: string;
  status: string;
  total_amount: number;
  discount_amount: number;
  final_amount: number;
  cost_amount: number;
  profit_amount: number;
  created_at: string | null;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface RevenuePageProps {
  filters: Filters;
  summary: Summary;
  periodStats: PeriodStat[];
  orders: {
    data: RevenueOrder[];
    links: PaginationLink[];
  };
}

const money = (value: number): string =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

export default function RevenueIndex({ filters, summary, periodStats, orders }: RevenuePageProps) {
  const form = useForm({
    filter_type: filters.filter_type,
    date: filters.date,
    month: filters.month,
  });

  const maxRevenue = useMemo(() => {
    return periodStats.reduce((max, item) => Math.max(max, item.revenue), 0);
  }, [periodStats]);

  const submitFilter = (event: FormEvent) => {
    event.preventDefault();
    router.get('/admin/revenue', form.data, {
      preserveState: true,
      preserveScroll: true,
      replace: true,
    });
  };

  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý doanh thu và lợi nhuận</h1>

        <form onSubmit={submitFilter} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Bộ lọc thống kê</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-4">
            <select
              value={form.data.filter_type}
              onChange={(e) => form.setData('filter_type', e.target.value as 'day' | 'month')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="day">Theo ngày</option>
              <option value="month">Theo tháng</option>
            </select>

            <input
              type="date"
              value={form.data.date}
              onChange={(e) => form.setData('date', e.target.value)}
              disabled={form.data.filter_type !== 'day'}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />

            <input
              type="month"
              value={form.data.month}
              onChange={(e) => form.setData('month', e.target.value)}
              disabled={form.data.filter_type !== 'month'}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100"
            />

            <button type="submit" className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">
              Áp dụng bộ lọc
            </button>
          </div>
        </form>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Số đơn hoàn thành</p>
            <p className="mt-2 text-3xl font-black text-slate-900">{summary.orders_count}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Tổng doanh thu</p>
            <p className="mt-2 text-2xl font-black text-emerald-700">{money(summary.revenue)}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Tổng giá vốn</p>
            <p className="mt-2 text-2xl font-black text-amber-700">{money(summary.cost)}</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Lợi nhuận gộp</p>
            <p className="mt-2 text-2xl font-black text-blue-700">{money(summary.profit)}</p>
            <p className="mt-1 text-xs font-semibold text-blue-600">Biên lợi nhuận: {summary.profit_margin.toFixed(1)}%</p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <p className="text-sm font-semibold text-slate-500">Giá trị đơn trung bình</p>
            <p className="mt-2 text-2xl font-black text-slate-900">{money(summary.average_order_value)}</p>
          </article>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Biến động doanh thu và lợi nhuận</h2>
          <p className="mt-1 text-xs font-semibold text-slate-500">Cột xanh đậm: doanh thu, cột xanh nhạt: lợi nhuận gộp.</p>
          <div className="mt-4 overflow-x-auto">
            <div className="flex min-w-[640px] items-end gap-2">
              {periodStats.map((item) => {
                const heightPercent = maxRevenue > 0 ? (item.revenue / maxRevenue) * 100 : 0;
                const profitHeightPercent = maxRevenue > 0 ? (item.profit / maxRevenue) * 100 : 0;
                return (
                  <div key={item.label} className="flex-1 min-w-[40px]">
                    <div className="relative h-44 rounded-md bg-slate-100 p-1">
                      <div className="absolute inset-x-2 bottom-1 rounded bg-blue-300" style={{ height: `${Math.max(profitHeightPercent, 2)}%` }} />
                      <div className="absolute inset-x-3 bottom-1 rounded bg-blue-600" style={{ height: `${Math.max(heightPercent, 2)}%` }} />
                    </div>
                    <p className="mt-1 text-center text-[11px] font-semibold text-slate-600">{item.label}</p>
                    <p className="text-center text-[10px] text-slate-500">{item.orders} đơn</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Đơn hoàn thành trong kỳ lọc</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-2 py-2">Mã đơn</th>
                  <th className="px-2 py-2">Người nhận</th>
                  <th className="px-2 py-2">Trạng thái</th>
                  <th className="px-2 py-2">Tổng đơn</th>
                  <th className="px-2 py-2">Giảm giá</th>
                  <th className="px-2 py-2">Thanh toán</th>
                  <th className="px-2 py-2">Giá vốn</th>
                  <th className="px-2 py-2">Lợi nhuận</th>
                  <th className="px-2 py-2">Thời gian</th>
                </tr>
              </thead>
              <tbody>
                {orders.data.map((order) => (
                  <tr key={order.id} className="border-b border-slate-100">
                    <td className="px-2 py-2 font-semibold">#{order.id}</td>
                    <td className="px-2 py-2">{order.receiver_name}</td>
                    <td className="px-2 py-2">{order.status}</td>
                    <td className="px-2 py-2">{money(order.total_amount)}</td>
                    <td className="px-2 py-2">{money(order.discount_amount)}</td>
                    <td className="px-2 py-2 font-bold text-emerald-700">{money(order.final_amount)}</td>
                    <td className="px-2 py-2 text-amber-700">{money(order.cost_amount)}</td>
                    <td className="px-2 py-2 font-bold text-blue-700">{money(order.profit_amount)}</td>
                    <td className="px-2 py-2">{order.created_at ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {orders.links.map((link) => (
              <button
                key={`${link.label}-${link.url}`}
                type="button"
                disabled={!link.url}
                onClick={() => link.url && router.visit(link.url)}
                className={`rounded-md border px-3 py-1.5 text-xs font-semibold ${link.active ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-300 bg-white text-slate-700'} disabled:opacity-50`}
                dangerouslySetInnerHTML={{ __html: link.label }}
              />
            ))}
          </div>
        </div>
      </section>
    </AdminLayout>
  );
}
