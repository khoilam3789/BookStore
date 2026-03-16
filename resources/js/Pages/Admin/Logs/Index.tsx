import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/Layouts/AdminLayout';

interface LogUser {
  id: number;
  name: string;
  email: string;
}

interface LogItem {
  id: number;
  action: string;
  target_type: string | null;
  target_id: number | null;
  meta: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string | null;
  user: LogUser | null;
}

interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

interface LogsPageProps {
  logs: {
    data: LogItem[];
    links: PaginationLink[];
  };
}

const serializeMeta = (meta: Record<string, unknown> | null): string => {
  if (!meta) return '-';
  return JSON.stringify(meta);
};

export default function AdminLogsIndex({ logs }: LogsPageProps) {
  return (
    <AdminLayout>
      <section className="space-y-6">
        <h1 className="text-2xl font-black text-slate-900">Lịch sử thao tác admin</h1>

        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-left text-slate-500">
                  <th className="px-2 py-2">Thời gian</th>
                  <th className="px-2 py-2">Người thao tác</th>
                  <th className="px-2 py-2">Action</th>
                  <th className="px-2 py-2">Đối tượng</th>
                  <th className="px-2 py-2">Meta</th>
                  <th className="px-2 py-2">IP</th>
                </tr>
              </thead>
              <tbody>
                {logs.data.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 align-top">
                    <td className="px-2 py-2 whitespace-nowrap">{log.created_at ?? '-'}</td>
                    <td className="px-2 py-2">
                      {log.user ? (
                        <div>
                          <div className="font-semibold text-slate-900">{log.user.name}</div>
                          <div className="text-xs text-slate-500">{log.user.email}</div>
                        </div>
                      ) : '-'}
                    </td>
                    <td className="px-2 py-2 font-semibold">{log.action}</td>
                    <td className="px-2 py-2">{log.target_type && log.target_id ? `${log.target_type} #${log.target_id}` : '-'}</td>
                    <td className="px-2 py-2 text-xs text-slate-600">{serializeMeta(log.meta)}</td>
                    <td className="px-2 py-2 text-xs text-slate-600">{log.ip_address ?? '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-4 flex flex-wrap gap-2">
            {logs.links.map((link) => (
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
