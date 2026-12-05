import { useEffect, useState } from 'react';
import { AlertTriangle, ChevronLeft, ChevronRight, ImageOff, Loader2, Star, X } from 'lucide-react';

export const Spinner = ({ className = 'h-5 w-5' }) => <Loader2 className={`animate-spin ${className}`} />;

export const PageLoader = ({ label = 'Loading…' }) => (
  <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-slate-500">
    <Spinner className="h-8 w-8 text-brand-600" />
    <p className="text-sm">{label}</p>
  </div>
);

export const EmptyState = ({ icon: Icon = ImageOff, title, text, action }) => (
  <div className="card flex flex-col items-center px-6 py-14 text-center">
    <div className="mb-4 rounded-2xl bg-brand-50 p-4 text-brand-600"><Icon className="h-7 w-7" /></div>
    <h3 className="text-lg font-semibold text-slate-800">{title}</h3>
    {text && <p className="mt-1 max-w-sm text-sm text-slate-500">{text}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

// Form field with label + error message
export const Field = ({ label, error, hint, children, className = '' }) => (
  <div className={className}>
    {label && <label className="label">{label}</label>}
    {children}
    {error ? <p className="mt-1 text-xs text-rose-600">{error}</p> : hint && <p className="mt-1 text-xs text-slate-400">{hint}</p>}
  </div>
);

const STATUS_STYLES = {
  pending: 'bg-amber-50 text-amber-700 ring-amber-200',
  confirmed: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  completed: 'bg-sky-50 text-sky-700 ring-sky-200',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
  cancelled: 'bg-slate-100 text-slate-600 ring-slate-200',
  paid: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  unpaid: 'bg-orange-50 text-orange-700 ring-orange-200',
  refunded: 'bg-violet-50 text-violet-700 ring-violet-200',
  active: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  inactive: 'bg-slate-100 text-slate-600 ring-slate-200',
  admin: 'bg-violet-50 text-violet-700 ring-violet-200',
  provider: 'bg-sky-50 text-sky-700 ring-sky-200',
  traveller: 'bg-brand-50 text-brand-700 ring-brand-200',
};

export const Badge = ({ value, children }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-inset ${STATUS_STYLES[value] || 'bg-slate-100 text-slate-600 ring-slate-200'}`}>
    {children || value}
  </span>
);

export const Stars = ({ value = 0, size = 'h-4 w-4', onChange }) => (
  <div className="flex items-center gap-0.5">
    {[1, 2, 3, 4, 5].map((n) => (
      <button key={n} type="button" disabled={!onChange} onClick={() => onChange?.(n)}
        className={onChange ? 'cursor-pointer transition hover:scale-110' : 'cursor-default'} aria-label={`${n} star`}>
        <Star className={`${size} ${n <= Math.round(value) ? 'fill-sun text-sun' : 'text-slate-300'}`} />
      </button>
    ))}
  </div>
);

// Image with graceful fallback if the URL fails to load
export const Img = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);
  useEffect(() => { setFailed(false); }, [src]);
  if (!src || failed) {
    return (
      <div className={`flex items-center justify-center bg-gradient-to-br from-brand-500 to-sky-600 text-white ${className}`}>
        <span className="px-3 text-center text-lg font-bold drop-shadow">{alt}</span>
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} className={`object-cover ${className}`} />;
};

export const Pagination = ({ page, pages, onChange }) => {
  if (!pages || pages <= 1) return null;
  return (
    <div className="mt-8 flex items-center justify-center gap-2">
      <button className="btn btn-secondary btn-sm" disabled={page <= 1} onClick={() => onChange(page - 1)}><ChevronLeft className="h-4 w-4" /> Prev</button>
      <span className="px-3 text-sm text-slate-600">Page <b>{page}</b> of {pages}</span>
      <button className="btn btn-secondary btn-sm" disabled={page >= pages} onClick={() => onChange(page + 1)}>Next <ChevronRight className="h-4 w-4" /></button>
    </div>
  );
};

export const Modal = ({ open, onClose, title, children, wide }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className={`card max-h-[90vh] w-full overflow-y-auto p-6 ${wide ? 'max-w-2xl' : 'max-w-md'}`} onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-lg font-bold">{title}</h3>
          <button className="btn-ghost btn btn-sm" onClick={onClose} aria-label="Close"><X className="h-4 w-4" /></button>
        </div>
        {children}
      </div>
    </div>
  );
};

// Confirmation dialog for destructive actions
export const ConfirmDialog = ({ open, onClose, onConfirm, title = 'Are you sure?', message, confirmText = 'Delete', loading, children }) => (
  <Modal open={open} onClose={onClose} title={title}>
    <div className="flex gap-3">
      <div className="h-fit rounded-xl bg-rose-50 p-2 text-rose-600"><AlertTriangle className="h-5 w-5" /></div>
      <p className="text-sm text-slate-600">{message}</p>
    </div>
    {children}
    <div className="mt-6 flex justify-end gap-2">
      <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
      <button className="btn btn-danger" onClick={onConfirm} disabled={loading}>{loading && <Spinner className="h-4 w-4" />}{confirmText}</button>
    </div>
  </Modal>
);

export const StatCard = ({ icon: Icon, label, value, tone = 'brand' }) => {
  const tones = { brand: 'bg-brand-50 text-brand-600', amber: 'bg-amber-50 text-amber-600', sky: 'bg-sky-50 text-sky-600', violet: 'bg-violet-50 text-violet-600', rose: 'bg-rose-50 text-rose-600' };
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`rounded-xl p-3 ${tones[tone]}`}><Icon className="h-6 w-6" /></div>
      <div>
        <p className="text-sm text-slate-500">{label}</p>
        <p className="text-2xl font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
};

export const PageHeader = ({ title, subtitle, action }) => (
  <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
    <div>
      <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
      {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
    </div>
    {action}
  </div>
);

// Editable list of strings (inclusions, highlights, image URLs…)
export const ListInput = ({ value = [], onChange, placeholder }) => {
  const [text, setText] = useState('');
  const add = () => {
    const v = text.trim();
    if (v && !value.includes(v)) onChange([...value, v]);
    setText('');
  };
  return (
    <div>
      <div className="flex gap-2">
        <input className="input" value={text} placeholder={placeholder} onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} />
        <button type="button" className="btn btn-secondary" onClick={add}>Add</button>
      </div>
      {value.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-2">
          {value.map((v) => (
            <span key={v} className="inline-flex max-w-full items-center gap-1 rounded-lg bg-slate-100 px-2.5 py-1 text-xs text-slate-700">
              <span className="truncate">{v}</span>
              <button type="button" onClick={() => onChange(value.filter((x) => x !== v))} className="text-slate-400 hover:text-rose-600" aria-label="Remove"><X className="h-3 w-3" /></button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
