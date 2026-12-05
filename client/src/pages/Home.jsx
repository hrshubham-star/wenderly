import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, CalendarRange, Search, ShieldCheck, Sparkles, Wallet } from 'lucide-react';
import api from '../services/api';
import { DestinationCard, PackageCard } from '../components/Cards';
import { PageLoader } from '../components/UI';

const HERO = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?auto=format&fit=crop&w=1800&q=70';

export default function Home() {
  const [dests, setDests] = useState([]);
  const [pkgs, setPkgs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.get('/destinations?featured=true&limit=6'), api.get('/packages?sort=rating&limit=6')])
      .then(([d, p]) => { setDests(d.data.destinations); setPkgs(p.data.packages); })
      .finally(() => setLoading(false));
  }, []);

  const search = (e) => {
    e.preventDefault();
    navigate(`/packages?search=${encodeURIComponent(q)}`);
  };

  return (
    <>
      <section className="relative overflow-hidden bg-slate-900">
        <img src={HERO} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" onError={(e) => (e.currentTarget.style.display = 'none')} />
        <div className="absolute inset-0 bg-gradient-to-br from-brand-900/80 via-slate-900/40 to-transparent" />
        <div className="container-x relative py-24 sm:py-32">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-white backdrop-blur"><Sparkles className="h-3.5 w-3.5" />Plan · Book · Explore</span>
          <h1 className="mt-5 max-w-2xl text-4xl font-extrabold leading-tight text-white sm:text-6xl">Your next adventure, <span className="text-brand-200">planned to the day.</span></h1>
          <p className="mt-4 max-w-xl text-lg text-slate-200">Discover handpicked destinations, build day-wise itineraries and book trusted travel packages in minutes.</p>
          <form onSubmit={search} className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl bg-white p-2 shadow-xl sm:flex-row">
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-5 w-5 text-slate-400" />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Where do you want to go? e.g. Goa, Bali" className="w-full py-2.5 text-sm outline-none" />
            </div>
            <button className="btn btn-primary">Search packages</button>
          </form>
        </div>
      </section>

      <section className="container-x -mt-10 relative grid gap-4 sm:grid-cols-3">
        {[
          { icon: CalendarRange, t: 'Day-wise trip planner', d: 'Build itineraries with activities, times and notes.' },
          { icon: ShieldCheck, t: 'Verified travel partners', d: 'Packages from trusted providers with real reviews.' },
          { icon: Wallet, t: 'Simple, safe booking', d: 'Live seat availability and instant booking reference.' },
        ].map(({ icon: Icon, t, d }) => (
          <div key={t} className="card flex gap-4 p-5">
            <div className="h-fit rounded-xl bg-brand-50 p-3 text-brand-600"><Icon className="h-5 w-5" /></div>
            <div><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-500">{d}</p></div>
          </div>
        ))}
      </section>

      {loading ? <PageLoader /> : (
        <>
          <section className="container-x mt-16">
            <div className="mb-6 flex items-end justify-between">
              <div><h2 className="text-2xl font-bold sm:text-3xl">Featured destinations</h2><p className="text-slate-500">Places our travellers love right now</p></div>
              <Link to="/destinations" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 sm:flex">View all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{dests.map((d) => <DestinationCard key={d._id} d={d} />)}</div>
          </section>
          <section className="container-x mt-16">
            <div className="mb-6 flex items-end justify-between">
              <div><h2 className="text-2xl font-bold sm:text-3xl">Top-rated packages</h2><p className="text-slate-500">Ready-made trips, hotels and experiences</p></div>
              <Link to="/packages" className="hidden items-center gap-1 text-sm font-semibold text-brand-700 sm:flex">View all <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{pkgs.map((p) => <PackageCard key={p._id} p={p} />)}</div>
          </section>
        </>
      )}

      <section className="container-x mt-20">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-gradient-to-r from-brand-700 to-sky-700 p-8 text-white sm:flex-row sm:items-center sm:p-12">
          <div>
            <h2 className="text-2xl font-bold sm:text-3xl">Are you a tour operator or hotel?</h2>
            <p className="mt-2 text-brand-100">List your packages on Wanderly and manage bookings from one dashboard.</p>
          </div>
          <Link to="/register?role=provider" className="btn bg-white text-brand-800 hover:bg-brand-50">Become a partner <ArrowRight className="h-4 w-4" /></Link>
        </div>
      </section>
    </>
  );
}
