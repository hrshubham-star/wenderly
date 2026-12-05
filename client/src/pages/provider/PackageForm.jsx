import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { Field, Img, ListInput, PageHeader, PageLoader, Spinner } from '../../components/UI';
import { today, toInputDate } from '../../utils/format';

const EMPTY = { title: '', destination: '', type: 'Tour', description: '', durationDays: 3, price: '', capacity: 10,
  inclusions: [], exclusions: [], images: [], availableFrom: today(), availableTo: '', status: 'active' };

export default function PackageForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(EMPTY);
  const [destinations, setDestinations] = useState([]);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/destinations?limit=50&sort=name').then(({ data }) => setDestinations(data.destinations));
    if (id) {
      api.get(`/packages/${id}`).then(({ data }) => {
        const p = data.package;
        setForm({ ...EMPTY, ...p, destination: p.destination._id, availableFrom: toInputDate(p.availableFrom), availableTo: toInputDate(p.availableTo) });
      }).catch((err) => { toast.error(errMsg(err)); navigate('/manage/packages'); }).finally(() => setLoading(false));
    }
  }, [id, navigate]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.title.trim().length < 3) e.title = 'Title is required';
    if (!form.destination) e.destination = 'Choose a destination';
    if (form.description.trim().length < 20) e.description = 'Description must be at least 20 characters';
    if (!(Number(form.price) > 0)) e.price = 'Enter a valid price';
    if (!(Number(form.durationDays) >= 1)) e.durationDays = 'At least 1 day';
    if (!(Number(form.capacity) >= 1)) e.capacity = 'At least 1 seat';
    if (form.images.length === 0) e.images = 'Add at least one image URL';
    if (form.inclusions.length === 0) e.inclusions = 'Add at least one inclusion';
    if (!form.availableFrom) e.availableFrom = 'Required';
    if (!form.availableTo) e.availableTo = 'Required';
    else if (form.availableTo < form.availableFrom) e.availableTo = 'Must be after start';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return toast.error('Please fix the highlighted fields');
    setSaving(true);
    try {
      const payload = { ...form, price: Number(form.price), durationDays: Number(form.durationDays), capacity: Number(form.capacity) };
      const { data } = id ? await api.put(`/packages/${id}`, payload) : await api.post('/packages', payload);
      toast.success(id ? 'Package updated' : 'Package created');
      navigate(`/packages/${data.package._id}`);
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  if (loading) return <PageLoader />;
  return (
    <>
      <PageHeader title={id ? 'Edit package' : 'Create package'} subtitle="Packages appear in the public catalogue when active." />
      <form onSubmit={submit} className="grid gap-6 xl:grid-cols-3" noValidate>
        <div className="card space-y-4 p-6 xl:col-span-2">
          <Field label="Title" error={errors.title}><input className="input" value={form.title} onChange={set('title')} placeholder="Goa Beach Bliss – 4N/5D" /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Destination" error={errors.destination}>
              <select className="input" value={form.destination} onChange={set('destination')}>
                <option value="">Select…</option>
                {destinations.map((d) => <option key={d._id} value={d._id}>{d.name}, {d.country}</option>)}
              </select>
            </Field>
            <Field label="Type"><select className="input" value={form.type} onChange={set('type')}><option>Tour</option><option>Hotel</option><option>Activity</option></select></Field>
          </div>
          <Field label="Description" error={errors.description}><textarea className="input" rows={5} value={form.description} onChange={set('description')} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Inclusions" error={errors.inclusions}><ListInput value={form.inclusions} onChange={(v) => setForm({ ...form, inclusions: v })} placeholder="e.g. Daily breakfast" /></Field>
            <Field label="Exclusions"><ListInput value={form.exclusions} onChange={(v) => setForm({ ...form, exclusions: v })} placeholder="e.g. Flights" /></Field>
          </div>
          <Field label="Image URLs" error={errors.images} hint="Paste image links (e.g. from Unsplash) and press Add">
            <ListInput value={form.images} onChange={(v) => setForm({ ...form, images: v })} placeholder="https://images.unsplash.com/…" />
          </Field>
          {form.images.length > 0 && <div className="flex gap-2 overflow-x-auto">{form.images.map((src) => <Img key={src} src={src} alt="Preview" className="h-16 w-24 shrink-0 rounded-lg" />)}</div>}
        </div>
        <div className="card h-fit space-y-4 p-6">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Price / person (₹)" error={errors.price}><input type="number" min="1" className="input" value={form.price} onChange={set('price')} /></Field>
            <Field label="Duration (days)" error={errors.durationDays}><input type="number" min="1" max="60" className="input" value={form.durationDays} onChange={set('durationDays')} /></Field>
          </div>
          <Field label="Seats per departure date" error={errors.capacity}><input type="number" min="1" className="input" value={form.capacity} onChange={set('capacity')} /></Field>
          <Field label="Available from" error={errors.availableFrom}><input type="date" className="input" value={form.availableFrom} onChange={set('availableFrom')} /></Field>
          <Field label="Available to" error={errors.availableTo}><input type="date" className="input" min={form.availableFrom} value={form.availableTo} onChange={set('availableTo')} /></Field>
          <Field label="Status"><select className="input" value={form.status} onChange={set('status')}><option value="active">Active (visible)</option><option value="inactive">Inactive (hidden)</option></select></Field>
          <button className="btn btn-primary w-full" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}{id ? 'Save changes' : 'Create package'}</button>
          <button type="button" className="btn btn-ghost w-full" onClick={() => navigate(-1)}>Cancel</button>
        </div>
      </form>
    </>
  );
}
