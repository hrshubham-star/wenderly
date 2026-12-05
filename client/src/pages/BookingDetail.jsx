import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { CalendarDays, CheckCircle2, CreditCard, Mail, Phone, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge, ConfirmDialog, Field, Img, Modal, PageLoader, Spinner, Stars } from '../components/UI';
import { date, dateTime, money } from '../utils/format';
import NotFound from './NotFound';

// Shared booking page – shows different actions to traveller, provider and admin.
export default function BookingDetail() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const [b, setB] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [statusModal, setStatusModal] = useState(null); // 'rejected' | 'cancelled' | ...
  const [note, setNote] = useState('');
  const [review, setReview] = useState({ rating: 5, comment: '' });

  const load = () => api.get(`/bookings/${id}`).then(({ data }) => setB(data.booking)).catch((err) => setError(err.response?.status === 403 ? 'forbidden' : 'notfound'));
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error === 'notfound') return <NotFound />;
  if (error === 'forbidden') return <div className="card p-8 text-center"><h2 className="text-xl font-bold">Access denied</h2><p className="mt-2 text-slate-500">You don't have access to this booking.</p></div>;
  if (!b) return <PageLoader />;

  const isOwner = b.user._id === user._id;
  const canManage = user.role === 'admin' || b.provider._id === user._id;
  const upcoming = new Date(b.travelDate) > new Date();

  const run = async (fn, msg) => {
    setBusy(true);
    try { await fn(); toast.success(msg); await load(); } catch (err) { toast.error(errMsg(err)); } finally { setBusy(false); }
  };

  const setStatus = (status) => run(() => api.patch(`/bookings/${id}/status`, { status, note }), `Booking ${status}`).then(() => { setStatusModal(null); setNote(''); });

  const submitReview = (e) => {
    e.preventDefault();
    if (review.comment.trim().length < 5) return toast.error('Please write at least a few words');
    run(() => api.post('/reviews', { bookingId: id, ...review }), 'Thanks for your review!');
  };

  return (
    <>
      {params.get('paid') && b.paymentStatus === 'paid' && (
        <div className="mb-6 flex items-center gap-3 rounded-2xl bg-emerald-50 p-5 text-emerald-800">
          <CheckCircle2 className="h-6 w-6" />
          <div><p className="font-bold">Payment successful – booking reference {b.bookingRef}</p><p className="text-sm">Your request has been sent to {b.provider.companyName || b.provider.name} for confirmation.</p></div>
        </div>
      )}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm text-slate-500">Booking reference</p>
          <h1 className="text-2xl font-extrabold">{b.bookingRef}</h1>
        </div>
        <div className="flex gap-2"><Badge value={b.status} /><Badge value={b.paymentStatus} /></div>
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          <div className="card flex flex-col gap-4 overflow-hidden p-4 sm:flex-row">
            <Img src={b.package?.images?.[0]} alt={b.package?.title || 'Package'} className="h-36 w-full shrink-0 rounded-xl sm:w-48" />
            <div>
              {b.package ? <Link to={`/packages/${b.package._id}`} className="text-lg font-bold hover:text-brand-700">{b.package.title}</Link> : <p className="text-lg font-bold">Package removed</p>}
              <p className="text-sm text-slate-500">{b.package?.destination?.name}, {b.package?.destination?.country}</p>
              <div className="mt-3 grid gap-2 text-sm text-slate-600 sm:grid-cols-2">
                <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{date(b.travelDate)}</span>
                <span className="flex items-center gap-2"><Users className="h-4 w-4" />{b.travellers} traveller(s)</span>
              </div>
            </div>
          </div>

          <div className="card grid gap-6 p-6 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">Traveller</h3>
              <p className="font-semibold">{b.contactName}</p>
              <p className="flex items-center gap-2 text-sm text-slate-500"><Phone className="h-3.5 w-3.5" />{b.contactPhone}</p>
              {canManage && <p className="flex items-center gap-2 text-sm text-slate-500"><Mail className="h-3.5 w-3.5" />{b.user.email}</p>}
              {b.specialRequests && <p className="mt-2 rounded-lg bg-slate-50 p-2 text-sm text-slate-600">"{b.specialRequests}"</p>}
            </div>
            <div>
              <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">Travel partner</h3>
              <p className="font-semibold">{b.provider.companyName || b.provider.name}</p>
              {b.provider.phone && <p className="flex items-center gap-2 text-sm text-slate-500"><Phone className="h-3.5 w-3.5" />{b.provider.phone}</p>}
              <p className="flex items-center gap-2 text-sm text-slate-500"><Mail className="h-3.5 w-3.5" />{b.provider.email}</p>
            </div>
          </div>

          {b.statusNote && <div className="card p-4 text-sm"><b>Note:</b> {b.statusNote}</div>}

          {isOwner && b.status === 'completed' && !b.reviewed && (
            <form onSubmit={submitReview} className="card space-y-4 p-6">
              <h3 className="font-bold">How was your trip?</h3>
              <Stars value={review.rating} size="h-7 w-7" onChange={(rating) => setReview({ ...review, rating })} />
              <Field label="Your review"><textarea className="input" rows={4} maxLength={1000} value={review.comment} onChange={(e) => setReview({ ...review, comment: e.target.value })} placeholder="Tell other travellers about your experience…" /></Field>
              <button className="btn btn-primary" disabled={busy}>{busy && <Spinner className="h-4 w-4" />}Submit review</button>
            </form>
          )}
          {isOwner && b.reviewed && <div className="card p-4 text-sm text-emerald-700">✓ You reviewed this trip. Thank you!</div>}
        </div>

        <aside className="space-y-4">
          <div className="card space-y-2 p-5 text-sm">
            <h3 className="mb-2 font-bold">Payment</h3>
            <div className="flex justify-between"><span className="text-slate-500">{money(b.unitPrice)} × {b.travellers}</span><span>{money(b.total)}</span></div>
            <div className="flex justify-between text-base font-bold"><span>Total</span><span>{money(b.total)}</span></div>
            {b.paymentRef && <p className="pt-2 text-xs text-slate-400">Txn: {b.paymentRef} · {dateTime(b.paidAt)}</p>}
            <p className="text-xs text-slate-400">Created {dateTime(b.createdAt)}</p>
          </div>

          {isOwner && (
            <div className="card space-y-2 p-5">
              <h3 className="mb-2 font-bold">Actions</h3>
              {b.paymentStatus === 'unpaid' && ['pending', 'confirmed'].includes(b.status) && (
                <Link to={`/bookings/${b._id}/pay`} className="btn btn-primary w-full"><CreditCard className="h-4 w-4" />Pay now</Link>
              )}
              {['pending', 'confirmed'].includes(b.status) && upcoming && (
                <button className="btn btn-secondary w-full text-rose-600" onClick={() => setCancelOpen(true)}>Cancel booking</button>
              )}
              {!['pending', 'confirmed'].includes(b.status) && <p className="text-sm text-slate-500">No actions available for a {b.status} booking.</p>}
            </div>
          )}

          {canManage && (
            <div className="card space-y-2 p-5">
              <h3 className="mb-2 font-bold">Manage booking</h3>
              {b.status === 'pending' && (
                <>
                  <button className="btn btn-primary w-full" disabled={busy || b.paymentStatus !== 'paid'} onClick={() => setStatus('confirmed')}>Confirm booking</button>
                  {b.paymentStatus !== 'paid' && <p className="text-xs text-slate-500">Waiting for traveller's payment before it can be confirmed.</p>}
                  <button className="btn btn-secondary w-full text-rose-600" onClick={() => setStatusModal('rejected')}>Reject</button>
                </>
              )}
              {b.status === 'confirmed' && (
                <>
                  <button className="btn btn-primary w-full" disabled={busy} onClick={() => setStatus('completed')}>Mark trip completed</button>
                  <button className="btn btn-secondary w-full text-rose-600" onClick={() => setStatusModal('cancelled')}>Cancel booking</button>
                </>
              )}
              {!['pending', 'confirmed'].includes(b.status) && <p className="text-sm text-slate-500">This booking is {b.status}.</p>}
            </div>
          )}
        </aside>
      </div>

      <ConfirmDialog open={cancelOpen} onClose={() => setCancelOpen(false)} loading={busy} confirmText="Yes, cancel"
        title="Cancel this booking?" message={`Booking ${b.bookingRef} will be cancelled${b.paymentStatus === 'paid' ? ' and your test payment marked as refunded' : ''}. This cannot be undone.`}
        onConfirm={() => run(() => api.patch(`/bookings/${id}/cancel`), 'Booking cancelled').then(() => setCancelOpen(false))} />

      <Modal open={!!statusModal} onClose={() => setStatusModal(null)} title={statusModal === 'rejected' ? 'Reject booking' : 'Cancel booking'}>
        <Field label="Reason (shared with the traveller)"><textarea className="input" rows={3} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. No availability on this date" /></Field>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn btn-secondary" onClick={() => setStatusModal(null)}>Back</button>
          <button className="btn btn-danger" disabled={busy} onClick={() => setStatus(statusModal)}>{busy && <Spinner className="h-4 w-4" />}Confirm</button>
        </div>
      </Modal>
    </>
  );
}
