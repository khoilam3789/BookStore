import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface OrderItem {
  title: string | null;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  receiver_name: string;
  shipping_address: string;
  total_amount: number;
  discount_amount: number;
  final_amount: number;
  status: string;
  created_at: string;
  items: OrderItem[];
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface OrdersPageProps {
  orders: {
    data: Order[];
    links: PaginationLink[];
  };
}

const money = (value: number): string =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

const statusLabel = (status: string): string => {
  if (status === 'pending') return 'Chờ xử lý';
  if (status === 'processing') return 'Đang xử lý';
  if (status === 'completed') return 'Đã hoàn thành';
  if (status === 'cancelled') return 'Đã hủy';
  return status;
};

const statusBadgeClass = (status: string): string => {
  if (status === 'pending') return 'bg-amber-100 text-amber-800';
  if (status === 'processing') return 'bg-blue-100 text-blue-800';
  if (status === 'completed') return 'bg-emerald-100 text-emerald-800';
  if (status === 'cancelled') return 'bg-rose-100 text-rose-800';
  return 'bg-slate-100 text-slate-700';
};

const selectOptions = (status: string): string[] => {
  if (status === 'pending') return ['pending', 'processing', 'cancelled'];
  if (status === 'processing') return ['processing', 'cancelled'];
  if (status === 'cancelled') return ['cancelled'];
  return ['completed'];
};

export default function OrdersIndex({ orders }: OrdersPageProps) {
  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý đơn hàng</h1>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="space-y-4">
            {orders.data.map((order) => (
              <article key={order.id} className="rounded-lg border border-slate-200 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">Đơn #{order.id}</h2>
                    <p className="text-sm text-slate-600">Người nhận: {order.receiver_name}</p>
                    <p className="text-sm text-slate-600">Địa chỉ: {order.shipping_address}</p>
                    <p className="text-sm text-slate-500">{order.created_at}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${statusBadgeClass(order.status)}`}>
                      {statusLabel(order.status)}
                    </span>

                    {order.status !== 'completed' ? (
                      <select
                        value={order.status}
                        onChange={(event) => {
                          const nextStatus = event.target.value;
                          if (nextStatus === order.status) {
                            return;
                          }

                          router.put(`/admin/orders/${order.id}/status`, {
                            status: nextStatus,
                          });
                        }}
                        className="rounded-md border border-slate-300 px-2 py-1.5 text-sm"
                      >
                        {selectOptions(order.status).map((status) => (
                          <option key={status} value={status}>{status}</option>
                        ))}
                      </select>
                    ) : (
                      <span className="rounded-md border border-emerald-300 bg-emerald-50 px-2 py-1.5 text-sm font-semibold text-emerald-700">
                        Đã khóa trạng thái
                      </span>
                    )}

                    {order.status === 'processing' && (
                      <button
                        type="button"
                        onClick={() => {
                          router.put(`/admin/orders/${order.id}/status`, {
                            status: 'completed',
                          });
                        }}
                        className="rounded-md bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        Xác nhận đã hoàn thành
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 overflow-x-auto">
                  <table className="min-w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 text-left text-slate-500">
                        <th className="px-2 py-1">Sản phẩm</th>
                        <th className="px-2 py-1">SL</th>
                        <th className="px-2 py-1">Đơn giá</th>
                      </tr>
                    </thead>
                    <tbody>
                      {order.items.map((item, index) => (
                        <tr key={`${order.id}-${index}`} className="border-b border-slate-100">
                          <td className="px-2 py-1">{item.title}</td>
                          <td className="px-2 py-1">{item.quantity}</td>
                          <td className="px-2 py-1">{money(item.price)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="mt-3 flex flex-wrap gap-4 text-sm">
                  <span>Tổng: <strong>{money(order.total_amount)}</strong></span>
                  <span>Giảm: <strong>{money(order.discount_amount)}</strong></span>
                  <span>Thanh toán: <strong>{money(order.final_amount)}</strong></span>
                </div>
              </article>
            ))}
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
