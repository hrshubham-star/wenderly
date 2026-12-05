import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Bell, LayoutDashboard, LogOut, Menu, Plane, User, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/destinations', label: 'Destinations' },
  { to: '/packages', label: 'Packages' },
];

export const Logo = () => (
  <Link to="/" className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900">
    <span className="rounded-xl bg-brand-600 p-1.5 text-white"><Plane className="h-5 w-5" /></span>
    Wander<span className="-ml-2 text-brand-600">ly</span>
  </Link>
);

export default function Navbar() {
  const { user, logout, unread } = useAuth();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/');
  };

  const navCls = ({ isActive }) =>
    `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/70 bg-white/85 backdrop-blur">
      <div className="container-x flex h-16 items-center justify-between">
        <Logo />
        <nav className="hidden items-center gap-1 md:flex">
          {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={navCls}>{l.label}</NavLink>)}
        </nav>
        <div className="hidden items-center gap-2 md:flex">
          {user ? (
            <>
              <Link to="/notifications" className="btn btn-ghost relative" aria-label="Notifications">
                <Bell className="h-5 w-5" />
                {unread > 0 && <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white">{unread}</span>}
              </Link>
              <Link to="/dashboard" className="btn btn-secondary"><LayoutDashboard className="h-4 w-4" />Dashboard</Link>
              <Link to="/profile" className="btn btn-ghost" title="Profile">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-100 text-xs font-bold text-brand-700">{user.name[0]}</span>
              </Link>
              <button onClick={handleLogout} className="btn btn-ghost" title="Log out"><LogOut className="h-4 w-4" /></button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost">Log in</Link>
              <Link to="/register" className="btn btn-primary">Sign up</Link>
            </>
          )}
        </div>
        <button className="btn btn-ghost md:hidden" onClick={() => setOpen(!open)} aria-label="Menu">{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <div className="border-t border-slate-200 bg-white md:hidden" onClick={() => setOpen(false)}>
          <div className="container-x flex flex-col gap-1 py-3">
            {links.map((l) => <NavLink key={l.to} to={l.to} end={l.end} className={navCls}>{l.label}</NavLink>)}
            {user ? (
              <>
                <NavLink to="/dashboard" className={navCls}><span className="flex items-center gap-2"><LayoutDashboard className="h-4 w-4" />Dashboard</span></NavLink>
                <NavLink to="/notifications" className={navCls}><span className="flex items-center gap-2"><Bell className="h-4 w-4" />Notifications {unread > 0 && `(${unread})`}</span></NavLink>
                <NavLink to="/profile" className={navCls}><span className="flex items-center gap-2"><User className="h-4 w-4" />Profile</span></NavLink>
                <button onClick={handleLogout} className="rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600">Log out</button>
              </>
            ) : (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn btn-secondary">Log in</Link>
                <Link to="/register" className="btn btn-primary">Sign up</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
