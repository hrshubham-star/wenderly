import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { CalendarDays, Users } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Field, Img, PageHeader, PageLoader, Spinner } from '../../components/UI';
import { date, money, today, toInputDate } from '../../utils/format';

// Step 1 of booking: confirm details and submit a booking request.
export default function Checkout() {
  const { packageId } = useParams();
  const [params] = useSearchParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [trips, setTrips] = useState([]);
  const [form, setForm] = useState({
    travelDate: params.get('date') || '', travellers: Number(params.get('travellers')) || 1,
    contactName: user.name, contactPhone: user.phone || '', specialRequests: '', tripId: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get(`/packages/${packageId}`).then(({ data }) => setPkg(data.package)).catch(() => navigate('/packages'));
    api.get('/trips').then(({ data }) => setTrips(data.trips));
  }, [packageId, navigate]);

  if (!pkg) return <PageLoader />;
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });
  const total = pkg.price * (Number(form.travellers) || 0);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.travelDate) errs.travelDate = 'Choose a travel date';
    else if (form.travelDate < today()) errs.travelDate = 'Date cannot be in the past';
    if (!(form.travellers >= 1 && form.travellers <= 20)) errs.travellers = 'Between 1 and 20 travellers';
    if (form.contactName.trim().length < 2) errs.contactName = 'Contact name is required';
    if (!/^[0-9+\-\s]{7,15}$/.test(form.contactPhone)) errs.contactPhone = 'Enter a valid phone number';
    setErrors(errs);
    if (Object.keys(errs).length) return;

    setLoading(true);
    try {
      const { data } = await api.post('/bookings', { ...form, packageId, travellers: Number(form.travellers) });
      toast.success(`Booking request ${data.booking.bookingRef} created`);
      navigate(`/bookings/${data.booking._id}/pay`);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader title="Complete your booking" subtitle="Step 1 of 2 – booking details" />
      <form onSubmit={submit} className="grid gap-6 xl:grid-cols-3" noValidate>
        <div className="card space-y-4 p-6 xl:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Travel date" error={errors.travelDate}>
              <input type="date" className="input" min={[today(), toInputDate(pkg.availableFrom)].sort().pop()} max={toInputDate(pkg.availableTo)} value={form.travelDate} onChange={set('travelDate')} />
            </Field>
            <Field label="Number of travellers" error={errors.travellers}>
              <input type="number" min="1" max="20" className="input" value={form.travellers} onChange={set('travellers')} />
            </Field>
            <Field label="Lead traveller name" error={errors.contactName}><input className="input" value={form.contactName} onChange={set('contactName')} /></Field>
            <Field label="Contact phone" error={errors.contactPhone}><input className="input" value={form.contactPhone} onChange={set('contactPhone')} placeholder="98765 43210" /></Field>
          </div>
          <Field label="Special requests (optional)"><textarea className="input" rows={3} maxLength={500} value={form.specialRequests} onChange={set('specialRequests')} placeholder="Dietary needs, room preferences…" /></Field>
          <Field label="Link to one of your trips (optional)" hint="Keeps this booking together with your itinerary">
            <select className="input" value={form.tripId} onChange={set('tripId')}>
              <option value="">Don't link</option>
              {trips.map((t) => <option key={t._id} value={t._id}>{t.title} ({date(t.startDate)})</option>)}
            </select>
          </Field>
        </div>
        <aside className="card h-fit overflow-hidden">
          <Img src={pkg.images[0]} alt={pkg.title} className="h-40 w-full" />
          <div className="space-y-3 p-5">
            <Link to={`/packages/${pkg._id}`} className="font-bold hover:text-brand-700">{pkg.title}</Link>
            <p className="flex items-center gap-2 text-sm text-slate-500"><CalendarDays className="h-4 w-4" />{form.travelDate ? date(form.travelDate) : 'Select a date'} · {pkg.durationDays} days</p>
            <p className="flex items-center gap-2 text-sm text-slate-500"><Users className="h-4 w-4" />{form.travellers || 0} traveller(s)</p>
            <div className="space-y-1 border-t border-slate-100 pt-3 text-sm">
              <div className="flex justify-between"><span>{money(pkg.price)} × {form.travellers || 0}</span><span>{money(total)}</span></div>
              <div className="flex justify-between text-base font-bold"><span>Total</span><span>{money(total)}</span></div>
            </div>
            <button className="btn btn-primary w-full" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Continue to payment</button>
            <p className="text-center text-xs text-slate-400">Seats are held while your request is pending.</p>
          </div>
        </aside>
      </form>
    </>
  );
}
