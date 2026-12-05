import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { BookOpenCheck, Search } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge, EmptyState, PageHeader, PageLoader, Pagination } from '../../components/UI';
import { date, money } from '../../utils/format';

export default function ManageBookings() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [search, setSearch] = useState('');
  const status = params.get('status') || '';
  const page = Number(params.get('page') || 1);
  const q = params.get('search') || '';

  const load = () => api.get('/bookings/manage', { params: { status, page, search: q } }).then(({ data }) => setData(data));
  useEffect(() => { setData(null); load(); }, [status, page, q]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (changes) => {
    const next = { ...Object.fromEntries(params), page: '', ...changes };
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams(next);
  };

  const quick = async (b, newStatus) => {
    try { await api.patch(`/bookings/${b._id}/status`, { status: newStatus }); toast.success(`${b.bookingRef} ${newStatus}`); load(); }
    catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <PageHeader title={user.role === 'admin' ? 'All bookings' : 'Booking requests'} subtitle="Confirm, reject and complete bookings." />
      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <form className="relative flex-1" onSubmit={(e) => { e.preventDefault(); update({ search }); }}>
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search booking ref (e.g. WND-…)" value={search} onChange={(e) => setSearch(e.target.value)} />
        </form>
        <select className="input sm:w-44" value={status} onChange={(e) => update({ status: e.target.value })}>
          <option value="">All statuses</option>
          {['pending', 'confirmed', 'completed', 'rejected', 'cancelled'].map((s) => <option key={s} value={s} className="capitalize">{s}</option>)}
        </select>
      </div>
      {!data ? <PageLoader /> : data.bookings.length === 0 ? <EmptyState icon={BookOpenCheck} title="No bookings found" text="Bookings for your packages will show up here." /> : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr><th className="p-3 font-medium">Ref</th><th className="p-3 font-medium">Traveller</th><th className="p-3 font-medium">Package</th><th className="p-3 font-medium">Date</th><th className="p-3 font-medium">Total</th><th className="p-3 font-medium">Status</th><th className="p-3 text-right font-medium">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.bookings.map((b) => (
                  <tr key={b._id}>
                    <td className="p-3 font-mono text-xs"><Link to={`/bookings/${b._id}`} className="text-brand-700 hover:underline">{b.bookingRef}</Link></td>
                    <td className="p-3">{b.user?.name}<p className="text-xs text-slate-500">{b.travellers} pax</p></td>
                    <td className="p-3">{b.package?.title}</td>
                    <td className="p-3">{date(b.travelDate)}</td>
                    <td className="p-3">{money(b.total)}</td>
                    <td className="p-3"><div className="flex flex-col items-start gap-1"><Badge value={b.status} /><Badge value={b.paymentStatus} /></div></td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        {b.status === 'pending' && <button className="btn btn-primary btn-sm" disabled={b.paymentStatus !== 'paid'} title={b.paymentStatus !== 'paid' ? 'Awaiting payment' : ''} onClick={() => quick(b, 'confirmed')}>Confirm</button>}
                        {b.status === 'confirmed' && <button className="btn btn-primary btn-sm" onClick={() => quick(b, 'completed')}>Complete</button>}
                        <Link to={`/bookings/${b._id}`} className="btn btn-secondary btn-sm">View</Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={(p) => update({ page: String(p) })} />
        </>
      )}
    </>
  );
}
