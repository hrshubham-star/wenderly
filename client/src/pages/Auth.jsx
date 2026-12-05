import { useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Briefcase, Eye, EyeOff, Luggage } from 'lucide-react';
import toast from 'react-hot-toast';
import api, { errMsg } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Field, Spinner } from '../components/UI';
import { Logo } from '../components/Navbar';

const AUTH_IMG = 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=1200&q=70';
const emailOk = (e) => /^\S+@\S+\.\S+$/.test(e);

function AuthShell({ title, subtitle, children }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-12">
        <div className="mx-auto w-full max-w-md">
          <Logo />
          <h1 className="mt-8 text-3xl font-extrabold">{title}</h1>
          <p className="mt-2 text-slate-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
      <div className="relative hidden bg-gradient-to-br from-brand-600 to-sky-700 lg:block">
        <img src={AUTH_IMG} alt="" className="absolute inset-0 h-full w-full object-cover" onError={(e) => (e.currentTarget.style.display = 'none')} />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/70 to-transparent" />
        <p className="absolute bottom-12 left-12 right-12 text-3xl font-bold text-white">"The world is a book, and those who do not travel read only one page."</p>
      </div>
    </div>
  );
}

const PasswordInput = ({ value, onChange, error, placeholder = '••••••••' }) => {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} className={`input pr-10 ${error ? 'input-error' : ''}`} value={value} onChange={onChange} placeholder={placeholder} />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" aria-label="Toggle password">
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
};

const DEMO = [
  { role: 'Traveller', email: 'traveller@wanderly.com', password: 'Traveller@123' },
  { role: 'Provider', email: 'provider@wanderly.com', password: 'Provider@123' },
  { role: 'Admin', email: 'admin@wanderly.com', password: 'Admin@123' },
];

export function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!emailOk(form.email)) errs.email = 'Enter a valid email';
    if (!form.password) errs.password = 'Password is required';
    setErrors(errs);
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const user = await login(form.email, form.password);
      toast.success(`Welcome back, ${user.name.split(' ')[0]}!`);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Welcome back" subtitle="Log in to manage your trips and bookings.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email" error={errors.email}>
          <input type="email" className={`input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
        </Field>
        <Field label="Password" error={errors.password}>
          <PasswordInput value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </Field>
        <div className="text-right"><Link to="/forgot-password" className="text-sm font-medium text-brand-700">Forgot password?</Link></div>
        <button className="btn btn-primary w-full" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Log in</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">New to Wanderly? <Link to="/register" className="font-semibold text-brand-700">Create an account</Link></p>
      <div className="mt-8 rounded-2xl border border-dashed border-slate-300 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Demo accounts (click to fill)</p>
        <div className="grid grid-cols-3 gap-2">
          {DEMO.map((d) => <button key={d.role} type="button" className="btn btn-secondary btn-sm" onClick={() => setForm({ email: d.email, password: d.password })}>{d.role}</button>)}
        </div>
      </div>
    </AuthShell>
  );
}

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirm: '', role: params.get('role') === 'provider' ? 'provider' : 'traveller', companyName: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (form.name.trim().length < 2) e.name = 'Name must be at least 2 characters';
    if (!emailOk(form.email)) e.email = 'Enter a valid email';
    if (form.phone && !/^[0-9+\-\s]{7,15}$/.test(form.phone)) e.phone = 'Enter a valid phone number';
    if (form.password.length < 6) e.password = 'Password must be at least 6 characters';
    if (form.password !== form.confirm) e.confirm = 'Passwords do not match';
    if (form.role === 'provider' && !form.companyName.trim()) e.companyName = 'Company name is required';
    return e;
  };

  const submit = async (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setLoading(true);
    try {
      const { confirm, ...payload } = form; // eslint-disable-line no-unused-vars
      await register(payload);
      toast.success('Account created – welcome to Wanderly!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  const RoleBtn = ({ value, icon: Icon, title, text }) => (
    <button type="button" onClick={() => setForm({ ...form, role: value })}
      className={`rounded-2xl border-2 p-4 text-left transition ${form.role === value ? 'border-brand-500 bg-brand-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}>
      <Icon className={`h-5 w-5 ${form.role === value ? 'text-brand-600' : 'text-slate-400'}`} />
      <p className="mt-2 text-sm font-semibold">{title}</p>
      <p className="text-xs text-slate-500">{text}</p>
    </button>
  );

  return (
    <AuthShell title="Create your account" subtitle="Start planning trips or list your travel packages.">
      <form onSubmit={submit} className="space-y-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <RoleBtn value="traveller" icon={Luggage} title="I'm a traveller" text="Plan & book trips" />
          <RoleBtn value="provider" icon={Briefcase} title="Travel partner" text="List packages" />
        </div>
        <Field label="Full name" error={errors.name}><input className={`input ${errors.name ? 'input-error' : ''}`} value={form.name} onChange={set('name')} placeholder="Priya Sharma" /></Field>
        {form.role === 'provider' && (
          <Field label="Company name" error={errors.companyName}><input className={`input ${errors.companyName ? 'input-error' : ''}`} value={form.companyName} onChange={set('companyName')} placeholder="Horizon Holidays" /></Field>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" error={errors.email}><input type="email" className={`input ${errors.email ? 'input-error' : ''}`} value={form.email} onChange={set('email')} placeholder="you@example.com" /></Field>
          <Field label="Phone (optional)" error={errors.phone}><input className={`input ${errors.phone ? 'input-error' : ''}`} value={form.phone} onChange={set('phone')} placeholder="98765 43210" /></Field>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Password" error={errors.password}><PasswordInput value={form.password} error={errors.password} onChange={set('password')} /></Field>
          <Field label="Confirm password" error={errors.confirm}><PasswordInput value={form.confirm} error={errors.confirm} onChange={set('confirm')} /></Field>
        </div>
        <button className="btn btn-primary w-full" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Create account</button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/login" className="font-semibold text-brand-700">Log in</Link></p>
    </AuthShell>
  );
}

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    if (!emailOk(email)) return toast.error('Enter a valid email');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email });
      setResult(data);
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Forgot password?" subtitle="Enter your email and we'll generate a reset link.">
      {result ? (
        <div className="space-y-4">
          <div className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-700">{result.message}</div>
          {result.resetToken && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-800">
              <p className="font-semibold">Demo mode</p>
              <p className="mt-1">Email sending is not configured, so here is your reset link (valid for 15 minutes):</p>
              <Link to={`/reset-password/${result.resetToken}`} className="btn btn-primary mt-3 w-full">Reset my password</Link>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <Field label="Email"><input type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" /></Field>
          <button className="btn btn-primary w-full" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Send reset link</button>
        </form>
      )}
      <p className="mt-6 text-center text-sm"><Link to="/login" className="font-semibold text-brand-700">Back to login</Link></p>
    </AuthShell>
  );
}

export function ResetPassword() {
  const { token } = useParams();
  const { saveSession } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ password: '', confirm: '' });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    setLoading(true);
    try {
      const { data } = await api.post(`/auth/reset-password/${token}`, { password: form.password });
      saveSession(data);
      toast.success('Password reset – you are now logged in');
      navigate('/dashboard');
    } catch (err) {
      toast.error(errMsg(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell title="Set a new password" subtitle="Choose a strong password you haven't used before.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="New password"><PasswordInput value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
        <Field label="Confirm new password"><PasswordInput value={form.confirm} onChange={(e) => setForm({ ...form, confirm: e.target.value })} /></Field>
        <button className="btn btn-primary w-full" disabled={loading}>{loading && <Spinner className="h-4 w-4" />}Reset password</button>
      </form>
    </AuthShell>
  );
}
