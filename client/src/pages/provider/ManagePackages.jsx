import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Package, PackagePlus, Pencil, Search, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge, ConfirmDialog, EmptyState, Img, PageHeader, PageLoader, Pagination } from '../../components/UI';
import { money } from '../../utils/format';

export default function ManagePackages() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = () => api.get('/packages/manage', { params: { page, status, search: query } }).then(({ data }) => setData(data));
  useEffect(() => { load(); }, [page, status, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const toggle = async (p) => {
    try {
      await api.put(`/packages/${p._id}`, { status: p.status === 'active' ? 'inactive' : 'active' });
      toast.success(`Package ${p.status === 'active' ? 'deactivated' : 'activated'}`);
      load();
    } catch (err) { toast.error(errMsg(err)); }
  };

  const remove = async () => {
    setDeleting(true);
    try { await api.delete(`/packages/${toDelete._id}`); toast.success('Package deleted'); setToDelete(null); load(); }
    catch (err) { toast.error(errMsg(err)); } finally { setDeleting(false); }
  };

  return (
    <>
      <PageHeader title={user.role === 'admin' ? 'All packages' : 'My packages'} subtitle="Create, edit, activate or remove packages."
        action={<Link to="/manage/packages/new" className="btn btn-primary"><PackagePlus className="h-4 w-4" />New package</Link>} />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search by title and press Enter…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className="input sm:w-44" value={status} onChange={(e) => { setPage(1); setStatus(e.target.value); }}>
          <option value="">All statuses</option><option value="active">Active</option><option value="inactive">Inactive</option>
        </select>
      </div>
      {!data ? <PageLoader /> : data.packages.length === 0 ? (
        <EmptyState icon={Package} title="No packages yet" text="Create your first package to start receiving bookings." action={<Link to="/manage/packages/new" className="btn btn-primary">Create package</Link>} />
      ) : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr><th className="p-3 font-medium">Package</th><th className="p-3 font-medium">Destination</th><th className="p-3 font-medium">Price</th><th className="p-3 font-medium">Seats</th><th className="p-3 font-medium">Status</th><th className="p-3 text-right font-medium">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.packages.map((p) => (
                  <tr key={p._id}>
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <Img src={p.images[0]} alt={p.title} className="h-10 w-14 shrink-0 rounded-lg" />
                        <div><p className="font-semibold">{p.title}</p>{user.role === 'admin' && <p className="text-xs text-slate-500">{p.provider?.companyName}</p>}</div>
                      </div>
                    </td>
                    <td className="p-3">{p.destination?.name}</td>
                    <td className="p-3">{money(p.price)}</td>
                    <td className="p-3">{p.capacity}</td>
                    <td className="p-3"><button onClick={() => toggle(p)} title="Click to toggle"><Badge value={p.status} /></button></td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <Link to={`/packages/${p._id}`} className="btn btn-ghost btn-sm" aria-label="View"><Eye className="h-4 w-4" /></Link>
                        <Link to={`/manage/packages/${p._id}/edit`} className="btn btn-ghost btn-sm" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                        <button className="btn btn-ghost btn-sm text-rose-500" onClick={() => setToDelete(p)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} loading={deleting} title="Delete package?"
        message={`"${toDelete?.title}" will be permanently deleted. Packages with open bookings cannot be deleted – deactivate them instead.`} />
    </>
  );
}
