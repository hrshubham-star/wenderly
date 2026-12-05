import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Eye, MapPinned, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { ConfirmDialog, EmptyState, Field, Img, ListInput, PageHeader, PageLoader, Pagination, Spinner } from '../../components/UI';

export function AdminDestinations() {
  const [data, setData] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [toDelete, setToDelete] = useState(null);

  const load = () => api.get('/destinations', { params: { page, search: query, limit: 10 } }).then(({ data }) => setData(data));
  useEffect(() => { load(); }, [page, query]); // eslint-disable-line react-hooks/exhaustive-deps

  const remove = async () => {
    try { await api.delete(`/destinations/${toDelete._id}`); toast.success('Destination deleted'); setToDelete(null); load(); }
    catch (err) { toast.error(errMsg(err)); setToDelete(null); }
  };

  return (
    <>
      <PageHeader title="Destinations" subtitle="Manage the destination catalogue."
        action={<Link to="/admin/destinations/new" className="btn btn-primary"><Plus className="h-4 w-4" />Add destination</Link>} />
      <form className="relative mb-4" onSubmit={(e) => { e.preventDefault(); setPage(1); setQuery(search); }}>
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" placeholder="Search and press Enter…" value={search} onChange={(e) => setSearch(e.target.value)} />
      </form>
      {!data ? <PageLoader /> : data.destinations.length === 0 ? <EmptyState icon={MapPinned} title="No destinations" /> : (
        <>
          <div className="card overflow-x-auto">
            <table className="w-full min-w-[640px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr><th className="p-3 font-medium">Destination</th><th className="p-3 font-medium">Category</th><th className="p-3 font-medium">Best season</th><th className="p-3 text-right font-medium">Actions</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.destinations.map((d) => (
                  <tr key={d._id}>
                    <td className="p-3"><div className="flex items-center gap-3"><Img src={d.images[0]} alt={d.name} className="h-10 w-14 shrink-0 rounded-lg" />
                      <div><p className="flex items-center gap-1 font-semibold">{d.name}{d.isFeatured && <Star className="h-3.5 w-3.5 fill-sun text-sun" />}</p><p className="text-xs text-slate-500">{d.country}</p></div></div></td>
                    <td className="p-3">{d.category}</td>
                    <td className="p-3">{d.bestSeason}</td>
                    <td className="p-3"><div className="flex justify-end gap-1">
                      <Link to={`/destinations/${d.slug}`} className="btn btn-ghost btn-sm" aria-label="View"><Eye className="h-4 w-4" /></Link>
                      <Link to={`/admin/destinations/${d._id}/edit`} className="btn btn-ghost btn-sm" aria-label="Edit"><Pencil className="h-4 w-4" /></Link>
                      <button className="btn btn-ghost btn-sm text-rose-500" onClick={() => setToDelete(d)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                    </div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={data.page} pages={data.pages} onChange={setPage} />
        </>
      )}
      <ConfirmDialog open={!!toDelete} onClose={() => setToDelete(null)} onConfirm={remove} title="Delete destination?"
        message={`"${toDelete?.name}" will be deleted. Destinations that still have packages cannot be deleted.`} />
    </>
  );
}

const CATEGORIES = ['Beach', 'Mountains', 'Heritage', 'City', 'Adventure', 'Wildlife', 'Spiritual'];
const EMPTY = { name: '', country: '', state: '', category: 'Beach', bestSeason: '', description: '', images: [], highlights: [], isFeatured: false };

export function DestinationForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (id) api.get(`/destinations/${id}`).then(({ data }) => setForm({ ...EMPTY, ...data.destination })).finally(() => setLoading(false));
  }, [id]);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (ev) => {
    ev.preventDefault();
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Name is required';
    if (!form.country.trim()) e.country = 'Country is required';
    if (!form.bestSeason.trim()) e.bestSeason = 'Best season is required';
    if (form.description.trim().length < 20) e.description = 'At least 20 characters';
    if (!form.images.length) e.images = 'Add at least one image URL';
    setErrors(e);
    if (Object.keys(e).length) return;
    setSaving(true);
    try {
      if (id) await api.put(`/destinations/${id}`, form); else await api.post('/destinations', form);
      toast.success(id ? 'Destination updated' : 'Destination created');
      navigate('/admin/destinations');
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;
  return (
    <>
      <PageHeader title={id ? 'Edit destination' : 'Add destination'} />
      <form onSubmit={submit} className="card max-w-3xl space-y-4 p-6" noValidate>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Name" error={errors.name}><input className="input" value={form.name} onChange={set('name')} /></Field>
          <Field label="State / region"><input className="input" value={form.state || ''} onChange={set('state')} /></Field>
          <Field label="Country" error={errors.country}><input className="input" value={form.country} onChange={set('country')} /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Category"><select className="input" value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="Best time to visit" error={errors.bestSeason}><input className="input" value={form.bestSeason} onChange={set('bestSeason')} placeholder="October – March" /></Field>
        </div>
        <Field label="Description" error={errors.description}><textarea className="input" rows={4} value={form.description} onChange={set('description')} /></Field>
        <Field label="Highlights"><ListInput value={form.highlights} onChange={(v) => setForm({ ...form, highlights: v })} placeholder="e.g. Sunset point" /></Field>
        <Field label="Image URLs" error={errors.images}><ListInput value={form.images} onChange={(v) => setForm({ ...form, images: v })} placeholder="https://…" /></Field>
        {form.images.length > 0 && <div className="flex gap-2 overflow-x-auto">{form.images.map((src) => <Img key={src} src={src} alt="Preview" className="h-16 w-24 shrink-0 rounded-lg" />)}</div>}
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="h-4 w-4 accent-brand-600" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} />Feature on home page</label>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button className="btn btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}{id ? 'Save changes' : 'Create destination'}</button>
        </div>
      </form>
    </>
  );
}
