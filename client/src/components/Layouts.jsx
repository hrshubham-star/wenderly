import { NavLink, Outlet } from 'react-router-dom';
import { Bell, BookOpenCheck, CalendarCheck, Compass, Heart, LayoutDashboard, Map, MapPinned, MessageSquareText, Package, User, Users } from 'lucide-react';
import Navbar from './Navbar';
import Footer from './Footer';
import { useAuth } from '../context/AuthContext';

export function PublicLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

const MENUS = {
  traveller: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/bookings', label: 'My bookings', icon: CalendarCheck },
    { to: '/trips', label: 'Trip planner', icon: Map },
    { to: '/saved', label: 'Saved places', icon: Heart },
    { to: '/packages', label: 'Browse packages', icon: Compass },
  ],
  provider: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/manage/packages', label: 'My packages', icon: Package },
    { to: '/manage/bookings', label: 'Bookings', icon: BookOpenCheck },
  ],
  admin: [
    { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/admin/users', label: 'Users', icon: Users },
    { to: '/admin/destinations', label: 'Destinations', icon: MapPinned },
    { to: '/manage/packages', label: 'Packages', icon: Package },
    { to: '/manage/bookings', label: 'Bookings', icon: BookOpenCheck },
    { to: '/admin/reviews', label: 'Reviews', icon: MessageSquareText },
  ],
};

export function DashboardLayout() {
  const { user, unread } = useAuth();
  const menu = [...(MENUS[user.role] || []),
    { to: '/notifications', label: 'Notifications', icon: Bell, badge: unread },
    { to: '/profile', label: 'Profile & settings', icon: User }];

  const cls = ({ isActive }) =>
    `flex shrink-0 items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? 'bg-brand-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'}`;

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <div className="container-x flex flex-1 flex-col gap-6 py-6 lg:flex-row">
        <aside className="lg:w-60 lg:shrink-0">
          <div className="card p-3 lg:sticky lg:top-22">
            <div className="hidden border-b border-slate-100 px-3 pb-3 lg:block">
              <p className="truncate font-semibold">{user.name}</p>
              <p className="text-xs capitalize text-slate-500">{user.role === 'provider' ? `Travel partner · ${user.companyName || ''}` : user.role}</p>
            </div>
            <nav className="flex gap-1 overflow-x-auto lg:mt-3 lg:flex-col">
              {menu.map(({ to, label, icon: Icon, end, badge }) => (
                <NavLink key={to} to={to} end={end} className={cls}>
                  <Icon className="h-4 w-4" />{label}
                  {badge > 0 && <span className="ml-auto rounded-full bg-rose-500 px-1.5 text-[10px] font-bold text-white">{badge}</span>}
                </NavLink>
              ))}
            </nav>
          </div>
        </aside>
        <main className="min-w-0 flex-1"><Outlet /></main>
      </div>
    </div>
  );
}
