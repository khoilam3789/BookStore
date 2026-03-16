import { FormEvent, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface Product {
  id: number;
  title: string;
  category: string;
  sku: string;
  image_url: string | null;
  price: number;
  latest_import_cost: number | null;
  stock: number;
  is_active: boolean;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface ProductsPageProps {
  products: {
    data: Product[];
    links: PaginationLink[];
  };
}

const formatMoney = (value: number): string =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND', maximumFractionDigits: 0 }).format(value);

export default function ProductsIndex({ products }: ProductsPageProps) {
  const [editing, setEditing] = useState<Product | null>(null);
  const createForm = useForm({
    title: '',
    category: 'Khac',
    sku: '',
    image_url: '',
  });

  const editForm = useForm({
    title: '',
    category: '',
    sku: '',
    image_url: '',
    price: '',
    is_active: true,
  });

  const submitCreate = (event: FormEvent) => {
    event.preventDefault();
    createForm.post('/admin/products', {
      onSuccess: () => createForm.reset(),
    });
  };

  const startEdit = (product: Product) => {
    setEditing(product);
    editForm.setData({
      title: product.title,
      category: product.category,
      sku: product.sku,
      image_url: product.image_url || '',
      price: String(product.price),
      is_active: product.is_active,
    });
  };

  const submitEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;

    editForm.put(`/admin/products/${editing.id}`, {
      onSuccess: () => {
        setEditing(null);
      },
    });
  };

  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý sách</h1>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => router.visit('/admin/inventory/imports')}
            className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800"
          >
            Sang trang Nhập kho/Điều chỉnh
          </button>
        </div>

        <form onSubmit={submitCreate} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Thêm sách mới</h2>
          <p className="mt-2 text-xs font-semibold text-slate-600">
            Tạo sách chỉ tạo danh mục, mặc định chưa bán và chưa có giá bán. Tồn kho ban đầu luôn bằng 0 và phải nhập tại mục Nhập kho/Điều chỉnh.
          </p>
          {Object.keys(createForm.errors).length > 0 && (
            <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
              {Object.values(createForm.errors)[0]}
            </div>
          )}
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
            <input placeholder="Tên sách" value={createForm.data.title} onChange={(e) => createForm.setData('title', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="Thể loại" value={createForm.data.category} onChange={(e) => createForm.setData('category', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="SKU" value={createForm.data.sku} onChange={(e) => createForm.setData('sku', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <input placeholder="URL ảnh" value={createForm.data.image_url} onChange={(e) => createForm.setData('image_url', e.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <p className="mt-3 text-xs font-semibold text-amber-700">Sau khi tạo, sách ở trạng thái chưa bán. Muốn bật bán: phải nhập kho có giá nhập hợp lệ và thiết lập giá bán ở phần chỉnh sửa sách.</p>
          <button type="submit" disabled={createForm.processing} className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">
            Tạo sách
          </button>
        </form>

        {editing && (
          <form onSubmit={submitEdit} className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
            <h2 className="text-lg font-black text-blue-900">Chỉnh sửa sách #{editing.id}</h2>
            <p className="mt-1 text-xs font-semibold text-blue-800">
              Giá nhập gần nhất: {editing.latest_import_cost !== null ? formatMoney(editing.latest_import_cost) : 'Chưa có dữ liệu nhập kho'}
            </p>
            {Object.keys(editForm.errors).length > 0 && (
              <div className="mt-3 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700">
                {Object.values(editForm.errors)[0]}
              </div>
            )}
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              <input placeholder="Tên sách" value={editForm.data.title} onChange={(e) => editForm.setData('title', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="Thể loại" value={editForm.data.category} onChange={(e) => editForm.setData('category', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="SKU" value={editForm.data.sku} onChange={(e) => editForm.setData('sku', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="URL ảnh" value={editForm.data.image_url} onChange={(e) => editForm.setData('image_url', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input placeholder="Giá" value={editForm.data.price} onChange={(e) => editForm.setData('price', e.target.value)} className="rounded-lg border border-blue-200 px-3 py-2 text-sm" />
              <input value={String(editing.stock)} disabled className="rounded-lg border border-blue-200 bg-blue-100 px-3 py-2 text-sm text-blue-700" />
              <label className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-sm">
                <input type="checkbox" checked={editForm.data.is_active} onChange={(e) => editForm.setData('is_active', e.target.checked)} />
                Đang hoạt động
              </label>
            </div>
            <p className="mt-3 text-xs font-semibold text-blue-700">Tồn kho chỉ được thay đổi tại mục Nhập kho/Điều chỉnh để đảm bảo lịch sử kho.</p>
            <p className="mt-1 text-xs font-semibold text-blue-700">Bật bán chỉ hợp lệ khi sách đã có tồn kho và có ít nhất 1 phiếu nhập có giá nhập hợp lệ; giá bán không được thấp hơn giá nhập gần nhất.</p>
            <div className="mt-4 flex gap-2">
              <button type="submit" disabled={editForm.processing} className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-bold text-white">
                Lưu thay đổi
              </button>
              <button type="button" onClick={() => setEditing(null)} className="rounded-lg border border-blue-300 px-4 py-2 text-sm font-semibold text-blue-700">
                Hủy
              </button>
            </div>
          </form>
        )}

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">Tên</th>
                  <th className="px-2 py-2">Thể loại</th>
                  <th className="px-2 py-2">SKU</th>
                  <th className="px-2 py-2">Giá</th>
                  <th className="px-2 py-2">Tồn kho</th>
                  <th className="px-2 py-2">Trạng thái</th>
                  <th className="px-2 py-2">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {products.data.map((product) => (
                  <tr key={product.id} className="border-b border-slate-100">
                    <td className="px-2 py-2">{product.id}</td>
                    <td className="px-2 py-2 font-semibold">{product.title}</td>
                    <td className="px-2 py-2">{product.category}</td>
                    <td className="px-2 py-2">{product.sku}</td>
                    <td className="px-2 py-2">{product.price > 0 ? formatMoney(product.price) : 'Chưa đặt'}</td>
                    <td className="px-2 py-2">{product.stock}</td>
                    <td className="px-2 py-2">{product.is_active ? 'active' : 'inactive'}</td>
                    <td className="px-2 py-2">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => router.visit(`/admin/inventory/imports?product_id=${product.id}`)}
                          className="rounded-md border border-emerald-300 px-2 py-1 text-xs font-semibold text-emerald-700"
                        >
                          Nhập kho
                        </button>
                        <button type="button" onClick={() => startEdit(product)} className="rounded-md border border-blue-300 px-2 py-1 text-xs font-semibold text-blue-700">Sửa</button>
                        <button type="button" onClick={() => router.delete(`/admin/products/${product.id}`)} className="rounded-md border border-rose-300 px-2 py-1 text-xs font-semibold text-rose-700">Xóa</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {products.links.map((link) => (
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
