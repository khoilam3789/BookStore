import { FormEvent } from 'react';
import { router, useForm, usePage } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface BookOption {
  id: number;
  title: string;
  sku: string;
  stock: number;
  price: number;
}

interface InventoryRow {
  id: number;
  type: 'import' | 'adjustment' | 'restock' | 'export';
  quantity: number;
  unit_cost: number | null;
  supplier_name: string | null;
  note: string | null;
  created_at: string | null;
  product: {
    id: number;
    title: string;
    sku: string;
  } | null;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface ImportsPageProps {
  books: BookOption[];
  transactions: {
    data: InventoryRow[];
    links: PaginationLink[];
  };
}

const money = (value: number): string =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

const typeLabel = (type: string): string => {
  if (type === 'import') return 'Nhập kho';
  if (type === 'adjustment') return 'Điều chỉnh';
  if (type === 'restock') return 'Hoàn kho';
  return 'Xuất kho';
};

export default function InventoryImports({ books, transactions }: ImportsPageProps) {
  const page = usePage();
  const hasBooks = books.length > 0;
  const productIdFromQuery = new URLSearchParams(page.url.split('?')[1] || '').get('product_id');
  const hasQueryProduct = productIdFromQuery !== null && books.some((book) => String(book.id) === productIdFromQuery);
  const defaultProductId = hasQueryProduct
    ? productIdFromQuery!
    : (books[0]?.id ? String(books[0].id) : '');

  const form = useForm({
    product_id: defaultProductId,
    type: 'import' as 'import' | 'adjustment',
    quantity: '1',
    unit_cost: '',
    supplier_name: '',
    note: '',
  });

  const selectedBook = books.find((book) => String(book.id) === form.data.product_id) || null;

  const submitForm = (event: FormEvent) => {
    event.preventDefault();
    form.post('/admin/inventory/imports');
  };

  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Nhập kho và điều chỉnh tồn</h1>

        <form onSubmit={submitForm} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Tạo phiếu nhập kho</h2>
          <p className="mt-2 text-xs font-semibold text-slate-600">
            Luồng chuẩn: 1) Tạo sách ở Quản lý sách (tồn = 0), 2) Nhập kho tại đây, 3) Hệ thống mới cho phép bán theo tồn thực tế.
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => router.visit('/admin/products')}
              className="rounded-md border border-slate-300 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700"
            >
              Quay lại Quản lý sách
            </button>
          </div>
          {!hasBooks && (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-800">
              Chưa có sách để nhập kho. Vui lòng tạo sách trước ở trang Quản lý sách.
            </p>
          )}
          {selectedBook && (
            <div className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800">
              Đang nhập cho: {selectedBook.title} ({selectedBook.sku}) | Tồn hiện tại: {selectedBook.stock} | Giá bán hiện tại: {selectedBook.price > 0 ? money(selectedBook.price) : 'Chưa đặt'}
            </div>
          )}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            <select
              value={form.data.product_id}
              onChange={(e) => form.setData('product_id', e.target.value)}
              disabled={!hasBooks}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {books.map((book) => (
                <option key={book.id} value={book.id}>{book.title} ({book.sku}) - tồn: {book.stock}</option>
              ))}
            </select>

            <select
              value={form.data.type}
              onChange={(e) => form.setData('type', e.target.value as 'import' | 'adjustment')}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              <option value="import">Nhập kho</option>
              <option value="adjustment">Điều chỉnh tồn kho</option>
            </select>

            <input
              type="number"
              value={form.data.quantity}
              onChange={(e) => form.setData('quantity', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Số lượng (âm/dương cho điều chỉnh)"
            />

            <input
              type="number"
              value={form.data.unit_cost}
              onChange={(e) => form.setData('unit_cost', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Giá nhập (tùy chọn)"
            />

            <input
              value={form.data.supplier_name}
              onChange={(e) => form.setData('supplier_name', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Nhà cung cấp"
            />

            <input
              value={form.data.note}
              onChange={(e) => form.setData('note', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
              placeholder="Ghi chú"
            />
          </div>

          <button type="submit" className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white" disabled={form.processing || !hasBooks}>
            Ghi nhận phiếu
          </button>
        </form>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Lịch sử nhập kho / điều chỉnh</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-2 py-2">Thời gian</th>
                  <th className="px-2 py-2">Sản phẩm</th>
                  <th className="px-2 py-2">Loại</th>
                  <th className="px-2 py-2">Số lượng</th>
                  <th className="px-2 py-2">Giá nhập</th>
                  <th className="px-2 py-2">Nhà cung cấp</th>
                  <th className="px-2 py-2">Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {transactions.data.map((row) => (
                  <tr key={row.id} className="border-b border-slate-100">
                    <td className="px-2 py-2">{row.created_at ?? '-'}</td>
                    <td className="px-2 py-2 font-semibold">{row.product?.title ?? '-'} ({row.product?.sku ?? '-'})</td>
                    <td className="px-2 py-2">{typeLabel(row.type)}</td>
                    <td className="px-2 py-2 font-bold">{row.quantity > 0 ? `+${row.quantity}` : row.quantity}</td>
                    <td className="px-2 py-2">{row.unit_cost !== null ? money(row.unit_cost) : '-'}</td>
                    <td className="px-2 py-2">{row.supplier_name ?? '-'}</td>
                    <td className="px-2 py-2">{row.note ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {transactions.links.map((link) => (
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
