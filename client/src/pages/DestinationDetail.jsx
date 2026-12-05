import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { CalendarDays, Check, Heart, MapPin, Package } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { PackageCard } from '../components/Cards';
import { EmptyState, Img, PageLoader } from '../components/UI';
import NotFound from './NotFound';

export default function DestinationDetail() {
  const { slug } = useParams();
  const { user, setUser } = useAuth();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api.get(`/destinations/${slug}`).then(({ data }) => setData(data)).catch(() => setError(true));
  }, [slug]);

  if (error) return <NotFound />;
  if (!data) return <PageLoader />;
  const { destination: d, packages } = data;
  const saved = user?.savedDestinations?.some((id) => (id._id || id) === d._id);

  const toggleSave = async () => {
    if (!user) return navigate('/login', { state: { from: `/destinations/${slug}` } });
    try {
      const { data } = await api.post(`/users/me/saved/${d._id}`);
      setUser({ ...user, savedDestinations: data.savedDestinations });
      toast.success(data.saved ? 'Saved to your wishlist' : 'Removed from saved');
    } catch (err) { toast.error(errMsg(err)); }
  };

  return (
    <>
      <div className="relative h-[45vh] min-h-72 bg-slate-900">
        <Img src={d.images[0]} alt={d.name} className="h-full w-full opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/90 via-slate-900/20" />
        <div className="container-x absolute inset-x-0 bottom-0 pb-8 text-white">
          <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">{d.category}</span>
          <h1 className="mt-3 text-4xl font-extrabold sm:text-5xl">{d.name}</h1>
          <p className="mt-2 flex items-center gap-1 text-slate-200"><MapPin className="h-4 w-4" />{[d.state, d.country].filter(Boolean).join(', ')}</p>
        </div>
      </div>
      <div className="container-x grid gap-8 py-10 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <h2 className="text-xl font-bold">About {d.name}</h2>
          <p className="mt-3 leading-relaxed text-slate-600">{d.description}</p>
          {d.highlights?.length > 0 && (
            <>
              <h3 className="mt-8 text-lg font-bold">Highlights</h3>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2">
                {d.highlights.map((h) => <li key={h} className="flex items-center gap-2 text-slate-600"><Check className="h-4 w-4 text-brand-600" />{h}</li>)}
              </ul>
            </>
          )}
        </div>
        <div className="card h-fit space-y-4 p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600"><CalendarDays className="h-5 w-5" /></div>
            <div><p className="text-xs text-slate-500">Best time to visit</p><p className="font-semibold">{d.bestSeason}</p></div>
          </div>
          {(!user || user.role === 'traveller') && (
            <button onClick={toggleSave} className={`btn w-full ${saved ? 'btn-secondary' : 'btn-primary'}`}>
              <Heart className={`h-4 w-4 ${saved ? 'fill-rose-500 text-rose-500' : ''}`} />{saved ? 'Saved' : 'Save destination'}
            </button>
          )}
          {user?.role === 'traveller' && <Link to={`/trips/new?destination=${d._id}`} className="btn btn-secondary w-full">Plan a trip here</Link>}
        </div>
      </div>
      <div className="container-x">
        <h2 className="mb-5 text-2xl font-bold">Packages in {d.name}</h2>
        {packages.length ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{packages.map((p) => <PackageCard key={p._id} p={{ ...p, destination: d }} />)}</div>
        ) : <EmptyState icon={Package} title="No packages yet" text="Travel partners haven't listed packages here yet. Check back soon!" />}
      </div>
    </>
  );
}
