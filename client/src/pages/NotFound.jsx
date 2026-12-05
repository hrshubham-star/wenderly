import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="container-x flex min-h-[60vh] flex-col items-center justify-center py-16 text-center">
      <div className="rounded-3xl bg-brand-50 p-5 text-brand-600"><Compass className="h-10 w-10" /></div>
      <p className="mt-6 text-6xl font-extrabold text-slate-900">404</p>
      <h1 className="mt-2 text-xl font-bold">Looks like you're off the map</h1>
      <p className="mt-2 max-w-sm text-slate-500">The page you're looking for doesn't exist or may have been moved.</p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn btn-primary">Back home</Link>
        <Link to="/destinations" className="btn btn-secondary">Explore destinations</Link>
      </div>
    </div>
  );
}
