import { Link } from 'react-router-dom';
import { Logo } from './Navbar';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-slate-200 bg-white">
      <div className="container-x grid gap-8 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2">
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-slate-500">Discover destinations, plan day-by-day itineraries and book trusted travel packages – all in one place.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Explore</h4>
          <ul className="space-y-2 text-sm text-slate-500">
            <li><Link to="/destinations" className="hover:text-brand-700">Destinations</Link></li>
            <li><Link to="/packages" className="hover:text-brand-700">Packages</Link></li>
            <li><Link to="/trips" className="hover:text-brand-700">Trip planner</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-slate-900">Partners</h4>
          <ul className="space-y-2 text-sm text-slate-500">
            <li><Link to="/register?role=provider" className="hover:text-brand-700">Become a travel partner</Link></li>
            <li><Link to="/login" className="hover:text-brand-700">Partner login</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-slate-100 py-5 text-center text-xs text-slate-400">
        © {new Date().getFullYear()} Wanderly · Capstone project · Payments are simulated – no real transactions.
      </div>
    </footer>
  );
}
