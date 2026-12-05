import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MapPinned, Search } from 'lucide-react';
import api from '../services/api';
import { DestinationCard } from '../components/Cards';
import { EmptyState, PageLoader, Pagination } from '../components/UI';

export default function Destinations() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [search, setSearch] = useState(params.get('search') || '');
  const category = params.get('category') || '';
  const page = Number(params.get('page') || 1);

  useEffect(() => {
    setData(null);
    api.get('/destinations', { params: { search: params.get('search') || '', category, page } }).then(({ data }) => setData(data));
  }, [params]); // eslint-disable-line react-hooks/exhaustive-deps

  const update = (changes) => {
    const next = Object.fromEntries(params);
    Object.assign(next, changes);
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams(next);
  };

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">Explore destinations</h1>
      <p className="mt-1 text-slate-500">Beaches, mountains, heritage cities and more.</p>

      <form onSubmit={(e) => { e.preventDefault(); update({ search, page: '' }); }} className="mt-6 flex flex-col gap-3 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9" placeholder="Search by name or country…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <button className="btn btn-primary">Search</button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        {['', ...(data?.categories || [])].map((c) => (
          <button key={c || 'all'} onClick={() => update({ category: c, page: '' })}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${category === c ? 'bg-brand-600 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200 hover:bg-slate-50'}`}>
            {c || 'All'}
          </button>
        ))}
      </div>

      <div className="mt-8">
        {!data ? <PageLoader /> : data.destinations.length === 0 ? (
          <EmptyState icon={MapPinned} title="No destinations found" text="Try a different search or category." />
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500">{data.total} destination{data.total !== 1 && 's'}</p>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{data.destinations.map((d) => <DestinationCard key={d._id} d={d} />)}</div>
            <Pagination page={data.page} pages={data.pages} onChange={(p) => update({ page: String(p) })} />
          </>
        )}
      </div>
    </div>
  );
}
