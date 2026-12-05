import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CalendarDays, Map, Plus, Users, Wallet } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { EmptyState, Field, Img, PageHeader, PageLoader, Spinner } from '../../components/UI';
import { date, money, toInputDate } from '../../utils/format';

export function MyTrips() {
  const [trips, setTrips] = useState(null);
  useEffect(() => { api.get('/trips').then(({ data }) => setTrips(data.trips)); }, []);

  if (!trips) return <PageLoader />;
  return (
    <>
      <PageHeader title="Trip planner" subtitle="Plan day-by-day itineraries for your adventures."
        action={<Link to="/trips/new" className="btn btn-primary"><Plus className="h-4 w-4" />New trip</Link>} />
      {trips.length === 0 ? (
        <EmptyState icon={Map} title="No trips planned yet" text="Create a trip and add activities for each day." action={<Link to="/trips/new" className="btn btn-primary">Plan a trip</Link>} />
      ) : (
        <div className="grid gap-5 md:grid-cols-2">
          {trips.map((t) => (
            <Link key={t._id} to={`/trips/${t._id}`} className="card overflow-hidden transition hover:shadow-md">
              <Img src={t.destination?.images?.[0]} alt={t.title} className="h-36 w-full" />
              <div className="p-4">
                <h3 className="font-bold">{t.title}</h3>
                <p className="text-sm text-slate-500">{t.destination?.name || 'Custom destination'}</p>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-slate-500">
                  <span className="flex items-center gap-1"><CalendarDays className="h-3.5 w-3.5" />{date(t.startDate)} – {date(t.endDate)} ({t.days} days)</span>
                  <span className="flex items-center gap-1"><Users className="h-3.5 w-3.5" />{t.travellers}</span>
                  {t.budget > 0 && <span className="flex items-center gap-1"><Wallet className="h-3.5 w-3.5" />{money(t.budget)}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}

// Create + edit trip form
export function TripForm() {
  const { id } = useParams();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const [destinations, setDestinations] = useState([]);
  const [form, setForm] = useState({ title: '', destination: params.get('destination') || '', startDate: '', endDate: '', travellers: 1, budget: '', notes: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/destinations?limit=50&sort=name').then(({ data }) => setDestinations(data.destinations));
    if (id) {
      api.get(`/trips/${id}`).then(({ data }) => {
        const t = data.trip;
        setForm({ title: t.title, destination: t.destination?._id || '', startDate: toInputDate(t.startDate), endDate: toInputDate(t.endDate), travellers: t.travellers, budget: t.budget ?? '', notes: t.notes || '' });
      }).finally(() => setLoading(false));
    }
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (form.title.trim().length < 2) errs.title = 'Give your trip a name';
    if (!form.startDate) errs.startDate = 'Start date is required';
    if (!form.endDate) errs.endDate = 'End date is required';
    if (form.startDate && form.endDate && form.endDate < form.startDate) errs.endDate = 'End date must be after start date';
    if (form.travellers < 1) errs.travellers = 'At least 1 traveller';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setSaving(true);
    try {
      const payload = { ...form, budget: form.budget === '' ? undefined : Number(form.budget) };
      const { data } = id ? await api.put(`/trips/${id}`, payload) : await api.post('/trips', payload);
      toast.success(id ? 'Trip updated' : 'Trip created – now add your activities!');
      navigate(`/trips/${data.trip._id}`);
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;
  return (
    <>
      <PageHeader title={id ? 'Edit trip' : 'Plan a new trip'} subtitle="Basic details – you'll add day-wise activities next." />
      <form onSubmit={submit} className="card max-w-3xl space-y-4 p-6" noValidate>
        <Field label="Trip name" error={errors.title}><input className="input" value={form.title} onChange={set('title')} placeholder="Goa with friends" /></Field>
        <Field label="Destination">
          <select className="input" value={form.destination} onChange={set('destination')}>
            <option value="">— Choose a destination (optional) —</option>
            {destinations.map((d) => <option key={d._id} value={d._id}>{d.name}, {d.country}</option>)}
          </select>
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date" error={errors.startDate}><input type="date" className="input" value={form.startDate} onChange={set('startDate')} /></Field>
          <Field label="End date" error={errors.endDate}><input type="date" className="input" min={form.startDate} value={form.endDate} onChange={set('endDate')} /></Field>
          <Field label="Travellers" error={errors.travellers}><input type="number" min="1" max="50" className="input" value={form.travellers} onChange={set('travellers')} /></Field>
          <Field label="Budget (₹, optional)"><input type="number" min="0" className="input" value={form.budget} onChange={set('budget')} /></Field>
        </div>
        {id && <p className="text-xs text-amber-700">Note: shortening the trip removes activities on days that no longer exist.</p>}
        <Field label="Notes"><textarea className="input" rows={3} maxLength={1000} value={form.notes} onChange={set('notes')} placeholder="Packing list, ideas, reminders…" /></Field>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}{id ? 'Save changes' : 'Create trip'}</button>
        </div>
      </form>
    </>
  );
}
