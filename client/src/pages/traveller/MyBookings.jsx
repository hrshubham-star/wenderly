import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarCheck } from 'lucide-react';
import api from '../../services/api';
import { Badge, EmptyState, Img, PageHeader, PageLoader } from '../../components/UI';
import { date, money } from '../../utils/format';

const TABS = ['', 'pending', 'confirmed', 'completed', 'cancelled', 'rejected'];

export default function MyBookings() {
  const [status, setStatus] = useState('');
  const [bookings, setBookings] = useState(null);

  useEffect(() => {
    setBookings(null);
    api.get('/bookings/mine', { params: { status } }).then(({ data }) => setBookings(data.bookings));
  }, [status]);

  return (
    <>
      <PageHeader title="My bookings" subtitle="Track requests, payments and trip status." />
      <div className="mb-5 flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t || 'all'} onClick={() => setStatus(t)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-sm font-medium capitalize ${status === t ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>{t || 'All'}</button>
        ))}
      </div>
      {!bookings ? <PageLoader /> : bookings.length === 0 ? (
        <EmptyState icon={CalendarCheck} title="No bookings here" text="When you book a package it will appear here." action={<Link to="/packages" className="btn btn-primary">Browse packages</Link>} />
      ) : (
        <div className="space-y-3">
          {bookings.map((b) => (
            <Link to={`/bookings/${b._id}`} key={b._id} className="card flex flex-col gap-4 p-3 transition hover:shadow-md sm:flex-row sm:items-center">
              <Img src={b.package?.images?.[0]} alt={b.package?.title || 'Package'} className="h-28 w-full shrink-0 rounded-xl sm:h-20 sm:w-28" />
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{b.package?.title || 'Package removed'}</p>
                <p className="text-sm text-slate-500">{b.bookingRef} · {date(b.travelDate)} · {b.travellers} traveller(s)</p>
              </div>
              <div className="flex items-center gap-2 sm:flex-col sm:items-end">
                <p className="font-bold">{money(b.total)}</p>
                <div className="flex gap-1.5"><Badge value={b.status} /><Badge value={b.paymentStatus} /></div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
