import { FormEvent, useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface UserItem {
  id: number;
  name: string;
  email: string;
  role: string;
  is_admin: boolean;
  orders_count: number;
  created_at: string | null;
}

type StaffRole = 'admin' | 'order_staff';

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface UsersPageProps {
  roles: StaffRole[];
  users: {
    data: UserItem[];
    links: PaginationLink[];
  };
}

const roleLabel = (role: string): string => {
  if (role === 'admin') return 'Admin';
  if (role === 'order_staff') return 'Nhân viên đơn hàng';
  return 'Không dùng';
};

export default function UsersIndex({ users, roles }: UsersPageProps) {
  const [editing, setEditing] = useState<UserItem | null>(null);
  const createForm = useForm({
    name: '',
    email: '',
    role: 'order_staff' as StaffRole,
    password: '',
  });

  const editForm = useForm({
    name: '',
    email: '',
    role: 'order_staff' as StaffRole,
    password: '',
  });

  const submitCreate = (event: FormEvent) => {
    event.preventDefault();
    createForm.post('/admin/users', {
      onSuccess: () => createForm.reset('name', 'email', 'password'),
    });
  };

  const startEdit = (user: UserItem) => {
    setEditing(user);
    const safeRole: StaffRole = user.role === 'admin' ? 'admin' : 'order_staff';
    editForm.setData({
      name: user.name,
      email: user.email,
      role: safeRole,
      password: '',
    });
  };

  const submitEdit = (event: FormEvent) => {
    event.preventDefault();
    if (!editing) return;

    editForm.put(`/admin/users/${editing.id}`, {
      onSuccess: () => {
        setEditing(null);
      },
    });
  };

  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Quản lý người dùng</h1>

        <form onSubmit={submitCreate} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="text-lg font-black text-slate-900">Thêm người dùng mới</h2>
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
            <input
              placeholder="Họ tên"
              value={createForm.data.name}
              onChange={(e) => createForm.setData('name', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Email"
              value={createForm.data.email}
              onChange={(e) => createForm.setData('email', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              placeholder="Mật khẩu"
              value={createForm.data.password}
              onChange={(e) => createForm.setData('password', e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <select
              value={createForm.data.role}
              onChange={(e) => createForm.setData('role', e.target.value as StaffRole)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {roles.map((role) => (
                <option key={role} value={role}>{roleLabel(role)}</option>
              ))}
            </select>
          </div>
          <button type="submit" className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-sm font-bold text-white">Tạo người dùng</button>
        </form>

        {editing && (
          <form onSubmit={submitEdit} className="rounded-xl border border-blue-200 bg-blue-50 p-4 shadow-sm">
            <h2 className="text-lg font-black text-blue-900">Chỉnh sửa người dùng #{editing.id}</h2>
            <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
              <input
                placeholder="Họ tên"
                value={editForm.data.name}
                onChange={(e) => editForm.setData('name', e.target.value)}
                className="rounded-lg border border-blue-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Email"
                value={editForm.data.email}
                onChange={(e) => editForm.setData('email', e.target.value)}
                className="rounded-lg border border-blue-200 px-3 py-2 text-sm"
              />
              <input
                placeholder="Mật khẩu mới (để trống nếu giữ nguyên)"
                value={editForm.data.password}
                onChange={(e) => editForm.setData('password', e.target.value)}
                className="rounded-lg border border-blue-200 px-3 py-2 text-sm"
              />
              <select
                value={editForm.data.role}
                onChange={(e) => editForm.setData('role', e.target.value as StaffRole)}
                className="rounded-lg border border-blue-200 px-3 py-2 text-sm"
              >
                {roles.map((role) => (
                  <option key={role} value={role}>{roleLabel(role)}</option>
                ))}
              </select>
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
                  <th className="px-2 py-2">ID</th>
                  <th className="px-2 py-2">Tên</th>
                  <th className="px-2 py-2">Email</th>
                  <th className="px-2 py-2">Role</th>
                  <th className="px-2 py-2">Đơn hàng</th>
                  <th className="px-2 py-2">Ngày tạo</th>
                  <th className="px-2 py-2">Hành động</th>
                </tr>
              </thead>
              <tbody>
                {users.data.map((user) => (
                  <tr key={user.id} className="border-b border-slate-100">
                    <td className="px-2 py-2">{user.id}</td>
                    <td className="px-2 py-2 font-semibold">{user.name}</td>
                    <td className="px-2 py-2">{user.email}</td>
                    <td className="px-2 py-2">{roleLabel(user.role)}</td>
                    <td className="px-2 py-2">{user.orders_count}</td>
                    <td className="px-2 py-2">{user.created_at ?? '-'}</td>
                    <td className="px-2 py-2">
                      <button
                        type="button"
                        onClick={() => startEdit(user)}
                        className="rounded-md border border-blue-300 px-2 py-1 text-xs font-semibold text-blue-700"
                      >
                        Sửa
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {users.links.map((link) => (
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
