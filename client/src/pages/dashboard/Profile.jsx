import { useState } from 'react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Badge, Field, ListInput, PageHeader, Spinner } from '../../components/UI';
import { date } from '../../utils/format';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name || '', phone: user.phone || '', avatar: user.avatar || '', bio: user.bio || '', companyName: user.companyName || '',
    preferences: { travelStyle: user.preferences?.travelStyle || '', interests: user.preferences?.interests || [] },
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.error('Name must be at least 2 characters');
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone)) return toast.error('Enter a valid phone number');
    setSaving(true);
    try {
      const { data } = await api.put('/users/me', form);
      setUser(data.user);
      toast.success('Profile updated');
    } catch (err) { toast.error(errMsg(err)); } finally { setSaving(false); }
  };

  const changePw = async (e) => {
    e.preventDefault();
    if (pw.newPassword.length < 6) return toast.error('New password must be at least 6 characters');
    if (pw.newPassword !== pw.confirm) return toast.error('Passwords do not match');
    setSavingPw(true);
    try {
      await api.put('/auth/change-password', pw);
      toast.success('Password changed');
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
    } catch (err) { toast.error(errMsg(err)); } finally { setSavingPw(false); }
  };

  return (
    <>
      <PageHeader title="Profile & settings" subtitle="Manage your personal details and password." />
      <div className="grid gap-6 xl:grid-cols-3">
        <div className="card h-fit p-6 text-center">
          {form.avatar ? <img src={form.avatar} alt="" className="mx-auto h-24 w-24 rounded-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
            : <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-full bg-brand-100 text-3xl font-bold text-brand-700">{user.name[0]}</div>}
          <h2 className="mt-4 text-lg font-bold">{user.name}</h2>
          <p className="text-sm text-slate-500">{user.email}</p>
          <div className="mt-3"><Badge value={user.role} /></div>
          <p className="mt-4 text-xs text-slate-400">Member since {date(user.createdAt)}</p>
        </div>

        <div className="space-y-6 xl:col-span-2">
          <form onSubmit={save} className="card space-y-4 p-6">
            <h3 className="font-bold">Personal details</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><input className="input" value={form.name} onChange={set('name')} /></Field>
              <Field label="Phone"><input className="input" value={form.phone} onChange={set('phone')} /></Field>
            </div>
            {user.role === 'provider' && <Field label="Company name"><input className="input" value={form.companyName} onChange={set('companyName')} /></Field>}
            <Field label="Profile photo URL" hint="Paste a link to an image"><input className="input" value={form.avatar} onChange={set('avatar')} placeholder="https://…" /></Field>
            <Field label="Bio"><textarea className="input" rows={3} maxLength={300} value={form.bio} onChange={set('bio')} /></Field>
            {user.role === 'traveller' && (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Travel style">
                  <select className="input" value={form.preferences.travelStyle} onChange={(e) => setForm({ ...form, preferences: { ...form.preferences, travelStyle: e.target.value } })}>
                    <option value="">Not set</option><option value="budget">Budget</option><option value="comfort">Comfort</option><option value="luxury">Luxury</option><option value="adventure">Adventure</option>
                  </select>
                </Field>
                <Field label="Interests">
                  <ListInput value={form.preferences.interests} placeholder="e.g. Beaches" onChange={(v) => setForm({ ...form, preferences: { ...form.preferences, interests: v } })} />
                </Field>
              </div>
            )}
            <div className="flex justify-end"><button className="btn btn-primary" disabled={saving}>{saving && <Spinner className="h-4 w-4" />}Save changes</button></div>
          </form>

          <form onSubmit={changePw} className="card space-y-4 p-6">
            <h3 className="font-bold">Change password</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <Field label="Current password"><input type="password" className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} /></Field>
              <Field label="New password"><input type="password" className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} /></Field>
              <Field label="Confirm new"><input type="password" className="input" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
            </div>
            <div className="flex justify-end"><button className="btn btn-secondary" disabled={savingPw || !pw.currentPassword}>{savingPw && <Spinner className="h-4 w-4" />}Update password</button></div>
          </form>
        </div>
      </div>
    </>
  );
}
