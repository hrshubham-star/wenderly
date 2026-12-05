import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Building2, Check, Clock, MapPin, Pencil, Users, X } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Badge, Img, PageLoader, Spinner, Stars } from '../components/UI';
import { date, money, timeAgo, today, toInputDate } from '../utils/format';
import NotFound from './NotFound';

export default function PackageDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [pkg, setPkg] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [error, setError] = useState(false);
  const [imgIdx, setImgIdx] = useState(0);
  const [travelDate, setTravelDate] = useState('');
  const [travellers, setTravellers] = useState(2);
  const [avail, setAvail] = useState(null);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    api.get(`/packages/${id}`).then(({ data }) => setPkg(data.package)).catch(() => setError(true));
    api.get(`/reviews/package/${id}`).then(({ data }) => setReviews(data.reviews)).catch(() => {});
  }, [id]);

  // Live seat availability for the chosen date
  useEffect(() => {
    if (!travelDate) return setAvail(null);
    setChecking(true);
    api.get(`/packages/${id}/availability`, { params: { date: travelDate } })
      .then(({ data }) => setAvail(data)).finally(() => setChecking(false));
  }, [travelDate, id]);

  if (error) return <NotFound />;
  if (!pkg) return <PageLoader />;

  const minDate = [today(), toInputDate(pkg.availableFrom)].sort().pop();
  const canManage = user && (user.role === 'admin' || user._id === pkg.provider._id);
  const notEnough = avail && travellers > avail.available;

  const book = () => {
    if (!user) return navigate('/login', { state: { from: `/packages/${id}` } });
    navigate(`/book/${id}?date=${travelDate}&travellers=${travellers}`);
  };

  return (
    <div className="container-x py-8">
      <div className="mb-4 flex flex-wrap items-center gap-2 text-sm text-slate-500">
        <Link to="/packages" className="hover:text-brand-700">Packages</Link> /
        <Link to={`/destinations/${pkg.destination.slug}`} className="hover:text-brand-700">{pkg.destination.name}</Link>
        {pkg.status !== 'active' && <Badge value="inactive">Inactive – hidden from public</Badge>}
      </div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-2xl">
            <Img src={pkg.images[imgIdx]} alt={pkg.title} className="h-72 w-full sm:h-96" />
          </div>
          {pkg.images.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {pkg.images.map((src, i) => (
                <button key={src} onClick={() => setImgIdx(i)} className={`overflow-hidden rounded-lg ring-2 ${i === imgIdx ? 'ring-brand-500' : 'ring-transparent'}`}>
                  <Img src={src} alt={`Photo ${i + 1}`} className="h-16 w-24" />
                </button>
              ))}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Badge value="traveller">{pkg.type}</Badge>
            <span className="flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-4 w-4" />{pkg.destination.name}, {pkg.destination.country}</span>
            <span className="flex items-center gap-1 text-sm text-slate-500"><Clock className="h-4 w-4" />{pkg.durationDays} days</span>
            <span className="flex items-center gap-1 text-sm text-slate-500"><Users className="h-4 w-4" />{pkg.capacity} seats / departure</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold">{pkg.title}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm">
            <Stars value={pkg.ratingAvg} /><span className="text-slate-500">{pkg.ratingCount ? `${pkg.ratingAvg} (${pkg.ratingCount} reviews)` : 'No reviews yet'}</span>
          </div>
          <p className="mt-5 leading-relaxed text-slate-600">{pkg.description}</p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="card p-5">
              <h3 className="mb-3 font-bold">What's included</h3>
              <ul className="space-y-2">{pkg.inclusions.map((i) => <li key={i} className="flex gap-2 text-sm text-slate-600"><Check className="h-4 w-4 shrink-0 text-emerald-600" />{i}</li>)}</ul>
            </div>
            <div className="card p-5">
              <h3 className="mb-3 font-bold">Not included</h3>
              <ul className="space-y-2">{pkg.exclusions.length ? pkg.exclusions.map((i) => <li key={i} className="flex gap-2 text-sm text-slate-600"><X className="h-4 w-4 shrink-0 text-rose-500" />{i}</li>) : <li className="text-sm text-slate-400">—</li>}</ul>
            </div>
          </div>

          <div className="card mt-6 flex items-center gap-4 p-5">
            <div className="rounded-xl bg-sky-50 p-3 text-sky-600"><Building2 className="h-5 w-5" /></div>
            <div><p className="text-xs text-slate-500">Offered by</p><p className="font-semibold">{pkg.provider.companyName || pkg.provider.name}</p></div>
          </div>

          <h2 className="mt-10 text-xl font-bold">Traveller reviews</h2>
          <div className="mt-4 space-y-4">
            {reviews.length === 0 && <p className="text-sm text-slate-500">No reviews yet. Reviews can be added by travellers after a completed trip.</p>}
            {reviews.map((r) => (
              <div key={r._id} className="card p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-100 font-bold text-brand-700">{r.user?.name?.[0] || '?'}</span>
                    <div><p className="text-sm font-semibold">{r.user?.name || 'Traveller'}</p><p className="text-xs text-slate-400">{timeAgo(r.createdAt)}</p></div>
                  </div>
                  <Stars value={r.rating} />
                </div>
                <p className="mt-3 text-sm text-slate-600">{r.comment}</p>
              </div>
            ))}
          </div>
        </div>

        <aside className="card h-fit p-6 lg:sticky lg:top-22">
          <p className="text-sm text-slate-500">Price per person</p>
          <p className="text-3xl font-extrabold">{money(pkg.price)}</p>
          <p className="mt-1 text-xs text-slate-400">Available {date(pkg.availableFrom)} – {date(pkg.availableTo)}</p>

          {canManage ? (
            <Link to={`/manage/packages/${pkg._id}/edit`} className="btn btn-primary mt-6 w-full"><Pencil className="h-4 w-4" />Edit package</Link>
          ) : user && user.role !== 'traveller' ? (
            <p className="mt-6 rounded-xl bg-slate-50 p-3 text-sm text-slate-500">Only traveller accounts can book packages.</p>
          ) : (
            <div className="mt-6 space-y-4">
              <div>
                <label className="label">Travel date</label>
                <input type="date" className="input" min={minDate} max={toInputDate(pkg.availableTo)} value={travelDate} onChange={(e) => setTravelDate(e.target.value)} />
              </div>
              <div>
                <label className="label">Travellers</label>
                <input type="number" min="1" max="20" className="input" value={travellers} onChange={(e) => setTravellers(Math.max(1, Math.min(20, Number(e.target.value) || 1)))} />
              </div>
              {travelDate && (
                <div className={`rounded-xl p-3 text-sm ${checking ? 'bg-slate-50' : notEnough || !avail?.available ? 'bg-rose-50 text-rose-700' : 'bg-emerald-50 text-emerald-700'}`}>
                  {checking ? <span className="flex items-center gap-2"><Spinner className="h-4 w-4" />Checking availability…</span>
                    : !avail?.inWindow ? 'Not available on this date'
                    : avail.available === 0 ? 'Fully booked on this date'
                    : `${avail.available} of ${avail.capacity} seats available`}
                </div>
              )}
              <div className="flex justify-between border-t border-slate-100 pt-4 text-sm"><span>{money(pkg.price)} × {travellers}</span><b>{money(pkg.price * travellers)}</b></div>
              <button className="btn btn-primary w-full" disabled={!travelDate || checking || !avail?.available || notEnough} onClick={book}>
                {user ? 'Continue to book' : 'Log in to book'}
              </button>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
