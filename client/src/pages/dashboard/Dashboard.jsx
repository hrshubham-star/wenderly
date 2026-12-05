import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, Clock, Heart, IndianRupee, Map, MapPinned, MessageSquareText, Package, PackagePlus, Plus, Users } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge, EmptyState, Img, PageHeader, PageLoader, StatCard } from '../../components/UI';
import { date, money } from '../../utils/format';

const STATUS_ORDER = ['pending', 'confirmed', 'completed', 'rejected', 'cancelled'];

// Small horizontal bar chart of bookings by status (pure CSS)
function StatusBars({ byStatus = {} }) {
  const total = Object.values(byStatus).reduce((a, b) => a + b, 0) || 1;
  const colors = { pending: 'bg-amber-400', confirmed: 'bg-emerald-500', completed: 'bg-sky-500', rejected: 'bg-rose-400', cancelled: 'bg-slate-400' };
  return (
    <div className="card p-5">
      <h3 className="mb-4 font-bold">Bookings by status</h3>
      <div className="space-y-3">
        {STATUS_ORDER.map((s) => (
          <div key={s}>
            <div className="mb-1 flex justify-between text-sm"><span className="capitalize text-slate-600">{s}</span><b>{byStatus[s] || 0}</b></div>
            <div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${colors[s]}`} style={{ width: `${((byStatus[s] || 0) / total) * 100}%` }} /></div>
          </div>
        ))}
      </div>
    </div>
  );
}

function RecentBookings({ rows, title = 'Recent bookings' }) {
  return (
    <div className="card overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-100 p-5">
        <h3 className="font-bold">{title}</h3>
        <Link to="/manage/bookings" className="flex items-center gap-1 text-sm font-semibold text-brand-700">All <ArrowRight className="h-4 w-4" /></Link>
      </div>
      {rows.length === 0 ? <p className="p-5 text-sm text-slate-500">No bookings yet.</p> : (
        <div className="divide-y divide-slate-100">
          {rows.map((b) => (
            <Link key={b._id} to={`/bookings/${b._id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-slate-50">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{b.package?.title || 'Deleted package'}</p>
                <p className="text-xs text-slate-500">{b.bookingRef} · {b.user?.name} · {money(b.total)}</p>
              </div>
              <Badge value={b.status} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

function TravellerDashboard({ data, user }) {
  const b = data.stats.byStatus;
  return (
    <>
      <PageHeader title={`Hi ${user.name.split(' ')[0]} 👋`} subtitle="Here's what's coming up on your travels."
        action={<Link to="/packages" className="btn btn-primary"><Plus className="h-4 w-4" />Book a trip</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarCheck} label="Upcoming bookings" value={(b.pending || 0) + (b.confirmed || 0)} />
        <StatCard icon={Clock} label="Completed trips" value={b.completed || 0} tone="sky" />
        <StatCard icon={Map} label="Planned trips" value={data.stats.trips} tone="violet" />
        <StatCard icon={Heart} label="Saved places" value={data.stats.saved} tone="rose" />
      </div>
      <h2 className="mb-4 mt-8 text-lg font-bold">Upcoming trips</h2>
      {data.upcoming.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No upcoming bookings" text="Find a package you love and book your next getaway." action={<Link to="/packages" className="btn btn-primary">Browse packages</Link>} />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.upcoming.map((bk) => (
            <Link key={bk._id} to={`/bookings/${bk._id}`} className="card flex gap-4 overflow-hidden p-3 transition hover:shadow-md">
              <Img src={bk.package?.images?.[0]} alt={bk.package?.title} className="h-24 w-28 shrink-0 rounded-xl" />
              <div className="min-w-0 py-1">
                <p className="truncate font-semibold">{bk.package?.title}</p>
                <p className="text-sm text-slate-500">{date(bk.travelDate)} · {bk.travellers} traveller(s)</p>
                <div className="mt-2 flex gap-2"><Badge value={bk.status} /><Badge value={bk.paymentStatus} /></div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

function ProviderDashboard({ data, user }) {
  const b = data.stats.byStatus;
  return (
    <>
      <PageHeader title={user.companyName || 'Partner dashboard'} subtitle="Manage your packages and booking requests."
        action={<Link to="/manage/packages/new" className="btn btn-primary"><PackagePlus className="h-4 w-4" />New package</Link>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Package} label="Active packages" value={`${data.stats.activePackages}/${data.stats.packages}`} />
        <StatCard icon={Clock} label="Pending requests" value={b.pending || 0} tone="amber" />
        <StatCard icon={CalendarCheck} label="Confirmed" value={b.confirmed || 0} tone="sky" />
        <StatCard icon={IndianRupee} label="Revenue (paid)" value={money(data.stats.revenue)} tone="violet" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><RecentBookings rows={data.recent} /></div>
        <StatusBars byStatus={b} />
      </div>
    </>
  );
}

function AdminDashboard({ data }) {
  const s = data.stats;
  return (
    <>
      <PageHeader title="Admin overview" subtitle="Platform-wide activity at a glance." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label={`Users (${s.roles.traveller || 0} travellers · ${s.roles.provider || 0} partners)`} value={s.users} />
        <StatCard icon={MapPinned} label="Destinations" value={s.destinations} tone="sky" />
        <StatCard icon={Package} label="Packages" value={s.packages} tone="amber" />
        <StatCard icon={IndianRupee} label="Total revenue (paid)" value={money(s.revenue)} tone="violet" />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2"><RecentBookings rows={data.recent} /></div>
        <StatusBars byStatus={s.byStatus} />
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h3 className="mb-4 font-bold">Top packages</h3>
          {data.topPackages.length === 0 ? <p className="text-sm text-slate-500">No confirmed bookings yet.</p> : (
            <table className="w-full text-sm">
              <thead><tr className="text-left text-slate-500"><th className="pb-2 font-medium">Package</th><th className="pb-2 font-medium">Bookings</th><th className="pb-2 text-right font-medium">Revenue</th></tr></thead>
              <tbody>{data.topPackages.map((p) => <tr key={p._id} className="border-t border-slate-100"><td className="py-2">{p.title}</td><td>{p.bookings}</td><td className="text-right">{money(p.revenue)}</td></tr>)}</tbody>
            </table>
          )}
        </div>
        <div className="card grid grid-cols-2 gap-3 p-5">
          <h3 className="col-span-2 font-bold">Quick actions</h3>
          <Link to="/admin/destinations/new" className="btn btn-secondary"><MapPinned className="h-4 w-4" />Add destination</Link>
          <Link to="/admin/users" className="btn btn-secondary"><Users className="h-4 w-4" />Manage users</Link>
          <Link to="/manage/bookings?status=pending" className="btn btn-secondary"><Clock className="h-4 w-4" />Pending bookings</Link>
          <Link to="/admin/reviews" className="btn btn-secondary"><MessageSquareText className="h-4 w-4" />Reviews ({s.reviews})</Link>
        </div>
      </div>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  useEffect(() => { api.get('/dashboard').then(({ data }) => setData(data)); }, []);
  if (!data) return <PageLoader />;
  if (user.role === 'traveller') return <TravellerDashboard data={data} user={user} />;
  if (user.role === 'provider') return <ProviderDashboard data={data} user={user} />;
  return <AdminDashboard data={data} />;
}
