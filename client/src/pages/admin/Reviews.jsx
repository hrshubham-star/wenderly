import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquareText, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { ConfirmDialog, EmptyState, PageHeader, PageLoader, Pagination, Stars } from '../../components/UI';
import { date } from '../../utils/format';

export default function Reviews() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [toDelete, setToDelete] = useState(null);
  const load = () => api.get('/reviews', { params: { page } }).then(({ data }) => setData(data));
  useEffect(() => { load(); }, [page]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async () => {
    try { await api.delete(`/reviews/${toDelete._id}`); toast.success('Review removed'); setToDelete(null); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title="Reviews" subtitle="Moderate traveller reviews." />
      {!data ? <PageLoader /> : data.reviews.length === 0 ? <EmptyState icon={MessageSquareText} title="No reviews yet" /> : (
        <>
          <div className="space-y-3">
            {data.reviews.map((r) => (
              <div key={r._id} className="card flex gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} /><span className="text-sm font-semibold">{r.user?.name}</span><span className="text-xs text-slate-400">on {date(r.createdAt)}</span></div>
                  {r.package && <Link to={`/packages/${r.package._id}`} className="text-sm text-brand-700 hover:underline">{r.package.title}</Link>}
                  <p className="mt-2 text-sm text-slate-600">{r.comment}</p>
                </div>
                <button className="btn btn-ghost btn-sm h-fit text-rose-500" onClick={() => setToDelete(r)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} title="Remove review?" message="This review will be deleted and the package rating recalculated." />
    </>
  );
}
