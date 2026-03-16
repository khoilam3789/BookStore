import { FormEvent, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface Voucher {
  id: number;
  code: string;
  is_active: boolean;
  discount_amount: number;
  min_order_value: number;
  usage_limit: number | null;
  used_count: number;
  start_at: string | null;
  expire_at: string | null;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface VoucherPageProps {
  vouchers: {
    data: Voucher[];
    links: PaginationLink[];
  };
}

export default function VouchersIndex({ vouchers }: VoucherPageProps) {
  const [editing, setEditing] = useState<Voucher | null>(null);
  const createForm = useForm({
    code: '',
    discount_amount: '',
    min_order_value: '',
    usage_limit: '',
    start_at: '',
    expire_at: '',
    is_active: true,
  });

  const editForm = useForm({
    code: '',
    discount_amount: '',
    min_order_value: '',
    usage_limit: '',
    start_at: '',
    expire_at: '',
    is_active: true,
  });

  const submitCreate = (event: FormEvent) => {
    event.preventDefault();
    createForm.post('/admin/vouchers', {
      onSuccess: () => createForm.reset(),
    });
  };

  const startEdit = (voucher: Voucher) => {
    setEditing(voucher);
    editForm.setData({
      code: voucher.code,
      discount_amount: String(voucher.discount_amount),
      min_order_value: String(voucher.min_order_value),
      usage_limit: voucher.usage_limit ? String(voucher.usage_limit) : '',
      start_at: voucher.start_at ? voucher.start_at.slice(0, 16) : '',
      expire_at: voucher.expire_at ? voucher.expire_at.slice(0, 16) : '',
      is_active: voucher.is_active,
    });
  };

  const submitEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;

    editForm.put(`/admin/vouchers/${editing.id}`, {
      onSuccess: () => setEditing(null),
    });
  };

  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý voucher</h1>

        <form onSubmit={submitCreate} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Tạo voucher</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            <input placeholder="Mã" value={createForm.data.code} onChange={(e) => createForm.setData('code', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Số tiền giảm" value={createForm.data.discount_amount} onChange={(e) => createForm.setData('discount_amount', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Đơn tối thiểu" value={createForm.data.min_order_value} onChange={(e) => createForm.setData('min_order_value', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Giới hạn lượt dùng" value={createForm.data.usage_limit} onChange={(e) => createForm.setData('usage_limit', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="datetime-local" value={createForm.data.start_at} onChange={(e) => createForm.setData('start_at', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input type="datetime-local" value={createForm.data.expire_at} onChange={(e) => createForm.setData('expire_at', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <label className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <input type="checkbox" checked={createForm.data.is_active} onChange={(e) => createForm.setData('is_active', e.target.checked)} />
              Kích hoạt
            </label>
          </div>
          <button type="submit" className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">Lưu voucher</button>
        </form>

        {editing && (
          <form onSubmit={submitEdit} className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
            <h2 className="text-lg font-black text-blue-900">Chỉnh sửa voucher #{editing.id}</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              <input placeholder="Mã" value={editForm.data.code} onChange={(e) => editForm.setData('code', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="Số tiền giảm" value={editForm.data.discount_amount} onChange={(e) => editForm.setData('discount_amount', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="Đơn tối thiểu" value={editForm.data.min_order_value} onChange={(e) => editForm.setData('min_order_value', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="Giới hạn lượt dùng" value={editForm.data.usage_limit} onChange={(e) => editForm.setData('usage_limit', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input type="datetime-local" value={editForm.data.start_at} onChange={(e) => editForm.setData('start_at', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input type="datetime-local" value={editForm.data.expire_at} onChange={(e) => editForm.setData('expire_at', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <label className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm">
                <input type="checkbox" checked={editForm.data.is_active} onChange={(e) => editForm.setData('is_active', e.target.checked)} />
                Kích hoạt
              </label>
            </div>
            <div className="mt-4 flex gap-2">
              <button type="submit" className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">Lưu</button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-semibold text-blue-700">Hủy</button>
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-2 py-2">Mã</th>
                  <th className="px-2 py-2">Giảm</th>
                  <th className="px-2 py-2">Đơn tối thiểu</th>
                  <th className="px-2 py-2">Giới hạn</th>
                  <th className="px-2 py-2">Đã dùng</th>
                  <th className="px-2 py-2">Trạng thái</th>
                  <th className="px-2 py-2">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {vouchers.data.map((voucher) => (
                  <tr key={voucher.id} className="border-b border-slate-100">
                    <td className="px-2 py-2 font-semibold">{voucher.code}</td>
                    <td className="px-2 py-2">{voucher.discount_amount}</td>
                    <td className="px-2 py-2">{voucher.min_order_value}</td>
                    <td className="px-2 py-2">{voucher.usage_limit ?? '-'}</td>
                    <td className="px-2 py-2">{voucher.used_count}</td>
                    <td className="px-2 py-2">{voucher.is_active ? 'active' : 'inactive'}</td>
                    <td className="px-2 py-2">
                      <div className="flex gap-2">
                        <button type="button" onClick={() => startEdit(voucher)} className="rounded-md border border-blue-300 px-2 py-1 text-xs font-semibold text-blue-700">Sửa</button>
                        <button type="button" onClick={() => router.delete(`/admin/vouchers/${voucher.id}`)} className="rounded-md border border-rose-300 px-2 py-1 text-xs font-semibold text-rose-700">Xóa</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {vouchers.links.map((link) => (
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
