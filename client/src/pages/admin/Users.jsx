import { useEffect, useState } from 'react';
import { Search, Trash2, Users as UsersIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge, ConfirmDialog, EmptyState, PageHeader, PageLoader, Pagination } from '../../components/UI';
import { date } from '../../utils/format';

export default function Users() {
  const { user: me } = useAuth();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [role, setRole] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = () => api.get('/users', { params: { page, role, search: query } }).then(({ data }) => setData(data));
  useEffect(() => { load(); }, [page, role, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = async (u, changes, msg) => {
    try { await api.patch(`/users/${u._id}`, changes); toast.success(msg); load(); } catch (err) { toast.error(errMsg(err)); }
  };
  const remove = async () => {
    try { await api.delete(`/users/${toDelete._id}`); toast.success('User deleted'); setToDelete(null); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="Users" subtitle="Manage roles and deactivate accounts." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search name or email and press Enter…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className="input sm:w-44" value={role} onChange={(e) => { setPage(1); setRole(e.target.value); }}>
          <option value="">All roles</option><option value="traveller">Travellers</option><option value="provider">Providers</option><option value="admin">Admins</option>
        </select>
      </div>
      {!data ? <PageLoader /> : data.users.length === 0 ? <EmptyState icon={UsersIcon} title="No users found" /> : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr><th className="p-3 font-medium">User</th><th className="p-3 font-medium">Role</th><th className="p-3 font-medium">Joined</th><th className="p-3 font-medium">Status</th><th className="p-3 text-right font-medium">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.users.map((u) => {
                  const self = u._id === me._id;
                  return (
                    <tr key={u._id} className={u.isActive ? '' : 'bg-slate-50 text-slate-400'}>
                      <td className="p-3"><p className="font-semibold">{u.name} {self && <span className="text-xs text-brand-600">(you)</span>}</p><p className="text-xs text-slate-500">{u.email}{u.companyName && ` · ${u.companyName}`}</p></td>
                      <td className="p-3">
                        {self ? <Badge value={u.role} /> : (
                          <select className="input w-auto py-1.5" value={u.role} onChange={(e) => update(u, { role: e.target.value }, 'Role updated')}>
                            <option value="traveller">traveller</option><option value="provider">provider</option><option value="admin">admin</option>
                          </select>
                        )}
                      </td>
                      <td className="p-3">{date(u.createdAt)}</td>
                      <td className="p-3"><Badge value={u.isActive ? 'active' : 'inactive'}>{u.isActive ? 'Active' : 'Deactivated'}</Badge></td>
                      <td className="p-3">
                        {!self && (
                          <div className="flex justify-end gap-1">
                            <button className="btn btn-secondary btn-sm" onClick={() => update(u, { isActive: !u.isActive }, u.isActive ? 'User deactivated' : 'User activated')}>{u.isActive ? 'Deactivate' : 'Activate'}</button>
                            <button className="btn btn-ghost btn-sm text-rose-500" onClick={() => setToDelete(u)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} title="Delete user?"
        message={`${toDelete?.name} (${toDelete?.email}) will be permanently deleted. Consider deactivating instead.`} />
    </>
  );
}
