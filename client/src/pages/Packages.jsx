import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Package, Search, SlidersHorizontal } from 'lucide-react';
import api from '../services/api';
import { PackageCard } from '../components/Cards';
import { EmptyState, PageLoader, Pagination } from '../components/UI';

export default function Packages() {
  const [params, setParams] = useSearchParams();
  const [data, setData] = useState(null);
  const [destinations, setDestinations] = useState([]);
  const [form, setForm] = useState({
    search: params.get('search') || '', minPrice: params.get('minPrice') || '', maxPrice: params.get('maxPrice') || '',
  });

  useEffect(() => { api.get('/destinations?limit=50&sort=name').then(({ data }) => setDestinations(data.destinations)); }, []);

  useEffect(() => {
    setData(null);
    api.get('/packages', { params: Object.fromEntries(params) }).then(({ data }) => setData(data));
  }, [params]);

  const update = (changes) => {
    const next = { ...Object.fromEntries(params), ...changes };
    if (!('page' in changes)) delete next.page;
    Object.keys(next).forEach((k) => !next[k] && delete next[k]);
    setParams(next);
  };

  const applyForm = (e) => {
    e.preventDefault();
    update(form);
  };

  return (
    <div className="container-x py-10">
      <h1 className="text-3xl font-bold">Travel packages</h1>
      <p className="mt-1 text-slate-500">Tours, hotel stays and activities from verified travel partners.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-4">
        <form onSubmit={applyForm} className="card h-fit space-y-4 p-5 lg:sticky lg:top-22">
          <h3 className="flex items-center gap-2 font-semibold"><SlidersHorizontal className="h-4 w-4" />Filters</h3>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input className="input pl-9" placeholder="Search…" value={form.search} onChange={(e) => setForm({ ...form, search: e.target.value })} />
          </div>
          <div>
            <label className="label">Destination</label>
            <select className="input" value={params.get('destination') || ''} onChange={(e) => update({ destination: e.target.value })}>
              <option value="">All destinations</option>
              {destinations.map((d) => <option key={d._id} value={d._id}>{d.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Type</label>
            <select className="input" value={params.get('type') || ''} onChange={(e) => update({ type: e.target.value })}>
              <option value="">All types</option>
              {(data?.types || ['Tour', 'Hotel', 'Activity']).map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Price per person (₹)</label>
            <div className="flex gap-2">
              <input type="number" min="0" className="input" placeholder="Min" value={form.minPrice} onChange={(e) => setForm({ ...form, minPrice: e.target.value })} />
              <input type="number" min="0" className="input" placeholder="Max" value={form.maxPrice} onChange={(e) => setForm({ ...form, maxPrice: e.target.value })} />
            </div>
          </div>
          <button className="btn btn-primary w-full">Apply</button>
          <button type="button" className="btn btn-ghost w-full" onClick={() => { setForm({ search: '', minPrice: '', maxPrice: '' }); setParams({}); }}>Clear all</button>
        </form>

        <div className="lg:col-span-3">
          <div className="mb-4 flex items-center justify-between gap-3">
            <p className="text-sm text-slate-500">{data ? `${data.total} package${data.total !== 1 ? 's' : ''} found` : ' '}</p>
            <select className="input w-auto" value={params.get('sort') || 'newest'} onChange={(e) => update({ sort: e.target.value })}>
              <option value="newest">Newest</option>
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Top rated</option>
            </select>
          </div>
          {!data ? <PageLoader /> : data.packages.length === 0 ? (
            <EmptyState icon={Package} title="No packages match your filters" text="Try widening the price range or clearing filters." />
          ) : (
            <>
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">{data.packages.map((p) => <PackageCard key={p._id} p={p} />)}</div>
              <Pagination page={data.page} pages={data.pages} onChange={(p) => update({ page: String(p) })} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
