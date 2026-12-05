import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowDown, ArrowUp, CalendarDays, Clock, MapPin, Pencil, Plus, Trash2, Users, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { Badge, ConfirmDialog, Field, Modal, PageLoader, Spinner } from '../../components/UI';
import { date, money } from '../../utils/format';
import NotFound from '../NotFound';

const EMPTY = { dayNumber: 1, title: '', time: '', location: '', notes: '' };

export default function TripDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);
  const [error, setError] = useState(false);
  const [modal, setModal] = useState(null); // { mode: 'add'|'edit', item }
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTrip, setDeleteTrip] = useState(false);

  const load = () => api.get(`/trips/${id}`).then(({ data }) => { setTrip(data.trip); setItems(data.items); }).catch(() => setError(true));
  useEffect(() => { load(); }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (error) return <NotFound />;
  if (!trip) return <PageLoader />;

  const days = Array.from({ length: trip.days }, (_, i) => i + 1);
  const dayDate = (n) => new Date(new Date(trip.startDate).getTime() + (n - 1) * 86400000);
  const byDay = (n) => items.filter((i) => i.dayNumber === n).sort((a, b) => a.order - b.order);

  const openAdd = (day) => { setForm({ ...EMPTY, dayNumber: day }); setModal({ mode: 'add' }); };
  const openEdit = (item) => { setForm({ dayNumber: item.dayNumber, title: item.title, time: item.time || '', location: item.location || '', notes: item.notes || '' }); setModal({ mode: 'edit', item }); };

  const saveItem = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) return toast.error('Activity title is required');
    setSaving(true);
    try {
      if (modal.mode === 'add') await api.post(`/trips/${id}/items`, form);
      else await api.put(`/trips/${id}/items/${modal.item._id}`, form);
      toast.success(modal.mode === 'add' ? 'Activity added' : 'Activity updated');
      setModal(null);
      load();
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  const removeItem = async (item) => {
    if (!window.confirm(`Remove "${item.title}"?`)) return;
    try { await api.delete(`/trips/${id}/items/${item._id}`); toast.success('Activity removed'); load(); } catch (err) { toast.error(errMsg(err)); }
  };

  // Move an activity up/down within its day, then persist the new order.
  const move = async (day, index, dir) => {
    const list = byDay(day);
    const target = index + dir;
    if (target < 0 || target >= list.length) return;
    [list[index], list[target]] = [list[target], list[index]];
    try {
      const { data } = await api.put(`/trips/${id}/reorder`, { dayNumber: day, orderedIds: list.map((i) => i._id) });
      setItems(data.items);
    } catch (err) { toast.error(errMsg(err)); }
  };

  const removeTrip = async () => {
    try { await api.delete(`/trips/${id}`); toast.success('Trip deleted'); navigate('/trips'); } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <div className="card mb-6 p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <Link to="/trips" className="text-sm text-slate-500 hover:text-brand-700">← All trips</Link>
            <h1 className="mt-1 text-2xl font-extrabold">{trip.title}</h1>
            {trip.destination && <Link to={`/destinations/${trip.destination.slug}`} className="flex items-center gap-1 text-sm text-brand-700"><MapPin className="h-4 w-4" />{trip.destination.name}, {trip.destination.country}</Link>}
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-600">
              <span className="flex items-center gap-1"><CalendarDays className="h-4 w-4" />{date(trip.startDate)} – {date(trip.endDate)} · {trip.days} days</span>
              <span className="flex items-center gap-1"><Users className="h-4 w-4" />{trip.travellers} traveller(s)</span>
              {trip.budget > 0 && <span className="flex items-center gap-1"><Wallet className="h-4 w-4" />Budget {money(trip.budget)}</span>}
            </div>
            {trip.booking && (
              <Link to={`/bookings/${trip.booking._id}`} className="mt-3 inline-flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-1.5 text-sm">
                Linked booking: <b>{trip.booking.bookingRef}</b> <Badge value={trip.booking.status} />
              </Link>
            )}
          </div>
          <div className="flex gap-2">
            <Link to={`/trips/${id}/edit`} className="btn btn-secondary"><Pencil className="h-4 w-4" />Edit</Link>
            <button className="btn btn-secondary text-rose-600" onClick={() => setDeleteTrip(true)}><Trash2 className="h-4 w-4" />Delete</button>
          </div>
        </div>
        {trip.notes && <p className="mt-4 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">📝 {trip.notes}</p>}
      </div>

      <h2 className="mb-4 text-lg font-bold">Itinerary</h2>
      <div className="space-y-4">
        {days.map((day) => {
          const list = byDay(day);
          return (
            <div key={day} className="card p-5">
              <div className="mb-3 flex items-center justify-between">
                <div>
                  <h3 className="font-bold">Day {day}</h3>
                  <p className="text-xs text-slate-500">{date(dayDate(day), { weekday: 'short', day: 'numeric', month: 'short' })}</p>
                </div>
                <button className="btn btn-secondary btn-sm" onClick={() => openAdd(day)}><Plus className="h-3.5 w-3.5" />Add activity</button>
              </div>
              {list.length === 0 ? <p className="rounded-xl border border-dashed border-slate-200 p-4 text-center text-sm text-slate-400">No activities yet – free day!</p> : (
                <ol className="relative space-y-3 border-l-2 border-brand-100 pl-5">
                  {list.map((item, idx) => (
                    <li key={item._id} className="relative">
                      <span className="absolute -left-[27px] top-3 h-3 w-3 rounded-full border-2 border-white bg-brand-500" />
                      <div className="flex flex-col gap-2 rounded-xl bg-slate-50 p-3 sm:flex-row sm:items-center">
                        <div className="min-w-0 flex-1">
                          <p className="font-semibold">{item.title}</p>
                          <div className="flex flex-wrap gap-3 text-xs text-slate-500">
                            {item.time && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{item.time}</span>}
                            {item.location && <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{item.location}</span>}
                          </div>
                          {item.notes && <p className="mt-1 text-sm text-slate-600">{item.notes}</p>}
                        </div>
                        <div className="flex gap-1">
                          <button className="btn btn-ghost btn-sm" disabled={idx === 0} onClick={() => move(day, idx, -1)} aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                          <button className="btn btn-ghost btn-sm" disabled={idx === list.length - 1} onClick={() => move(day, idx, 1)} aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                          <button className="btn btn-ghost btn-sm" onClick={() => openEdit(item)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                          <button className="btn btn-ghost btn-sm text-rose-500" onClick={() => removeItem(item)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          );
        })}
      </div>

      <Modal open={!!modal} onClose={() => setModal(null)} title={modal?.mode === 'edit' ? 'Edit activity' : 'Add activity'}>
        <form onSubmit={saveItem} className="space-y-4">
          <Field label="Activity"><input className="input" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Sunset at Baga Beach" autoFocus /></Field>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Day">
              <select className="input" value={form.dayNumber} onChange={(e) => setForm({ ...form, dayNumber: Number(e.target.value) })}>
                {days.map((d) => <option key={d} value={d}>Day {d}</option>)}
              </select>
            </Field>
            <Field label="Time"><input type="time" className="input" value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} /></Field>
          </div>
          <Field label="Location"><input className="input" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
          <Field label="Notes"><textarea className="input" rows={2} value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></Field>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn btn-secondary" onClick={() => setModal(null)}>Cancel</button>
            <button className="btn btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}Save</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog open={deleteTrip} onClose={() => setDeleteTrip(false)} onConfirm={removeTrip} title="Delete trip?"
        message={`"${trip.title}" and all ${items.length} activities will be permanently deleted.`} />
    </>
  );
}
