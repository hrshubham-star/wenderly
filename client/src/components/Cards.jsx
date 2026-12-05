import { Link } from 'react-router-dom';
import { CalendarDays, Clock, MapPin } from 'lucide-react';
import { Img, Stars } from './UI';
import { money } from '../utils/format';

export const DestinationCard = ({ d }) => (
  <Link to={`/destinations/${d.slug}`} className="group card overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
    <div className="relative h-52 overflow-hidden">
      <Img src={d.images?.[0]} alt={d.name} className="h-full w-full transition duration-500 group-hover:scale-105" />
      <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-1 text-xs font-semibold text-slate-700 backdrop-blur">{d.category}</span>
    </div>
    <div className="p-4">
      <h3 className="text-lg font-bold text-slate-900">{d.name}</h3>
      <p className="mt-0.5 flex items-center gap-1 text-sm text-slate-500"><MapPin className="h-3.5 w-3.5" />{[d.state, d.country].filter(Boolean).join(', ')}</p>
      <p className="mt-2 flex items-center gap-1 text-xs text-brand-700"><CalendarDays className="h-3.5 w-3.5" />Best: {d.bestSeason}</p>
    </div>
  </Link>
);

export const PackageCard = ({ p }) => (
  <Link to={`/packages/${p._id}`} className="group card flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
    <div className="relative h-48 overflow-hidden">
      <Img src={p.images?.[0]} alt={p.title} className="h-full w-full transition duration-500 group-hover:scale-105" />
      <span className="absolute left-3 top-3 rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-semibold text-white">{p.type}</span>
    </div>
    <div className="flex flex-1 flex-col p-4">
      <p className="flex items-center gap-1 text-xs font-medium text-brand-700"><MapPin className="h-3.5 w-3.5" />{p.destination?.name}</p>
      <h3 className="mt-1 line-clamp-2 font-bold text-slate-900">{p.title}</h3>
      <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
        <span className="flex items-center gap-1"><Clock className="h-3.5 w-3.5" />{p.durationDays} day{p.durationDays > 1 ? 's' : ''}</span>
        {p.ratingCount > 0 ? <span className="flex items-center gap-1"><Stars value={p.ratingAvg} size="h-3 w-3" />({p.ratingCount})</span> : <span>New</span>}
      </div>
      <div className="mt-auto flex items-end justify-between pt-4">
        <div>
          <p className="text-xs text-slate-400">from</p>
          <p className="text-lg font-extrabold text-slate-900">{money(p.price)}<span className="text-xs font-medium text-slate-400"> /person</span></p>
        </div>
        <span className="text-xs text-slate-500">{p.provider?.companyName}</span>
      </div>
    </div>
  </Link>
);
