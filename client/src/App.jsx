import { Route, Routes, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { DashboardLayout, PublicLayout } from './components/Layouts';
import ProtectedRoute from './components/ProtectedRoute';
import Home from './pages/Home';
import Destinations from './pages/Destinations';
import DestinationDetail from './pages/DestinationDetail';
import Packages from './pages/Packages';
import PackageDetail from './pages/PackageDetail';
import { ForgotPassword, Login, Register, ResetPassword } from './pages/Auth';
import NotFound from './pages/NotFound';
import Dashboard from './pages/dashboard/Dashboard';
import Profile from './pages/dashboard/Profile';
import Notifications from './pages/dashboard/Notifications';
import BookingDetail from './pages/BookingDetail';
import Checkout from './pages/traveller/Checkout';
import Payment from './pages/traveller/Payment';
import MyBookings from './pages/traveller/MyBookings';
import { MyTrips, TripForm } from './pages/traveller/Trips';
import TripDetail from './pages/traveller/TripDetail';
import Saved from './pages/traveller/Saved';
import ManagePackages from './pages/provider/ManagePackages';
import PackageForm from './pages/provider/PackageForm';
import ManageBookings from './pages/provider/ManageBookings';
import Users from './pages/admin/Users';
import { AdminDestinations, DestinationForm } from './pages/admin/Destinations';
import Reviews from './pages/admin/Reviews';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [pathname]);
  return null;
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
        {/* Auth pages (full-screen) */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password/:token" element={<ResetPassword />} />

        {/* Public pages */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/destinations" element={<Destinations />} />
          <Route path="/destinations/:slug" element={<DestinationDetail />} />
          <Route path="/packages" element={<Packages />} />
          <Route path="/packages/:id" element={<PackageDetail />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        {/* Logged-in pages with sidebar */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/notifications" element={<Notifications />} />
            <Route path="/bookings/:id" element={<BookingDetail />} />

            <Route element={<ProtectedRoute roles={['traveller']} />}>
              <Route path="/book/:packageId" element={<Checkout />} />
              <Route path="/bookings" element={<MyBookings />} />
              <Route path="/bookings/:id/pay" element={<Payment />} />
              <Route path="/trips" element={<MyTrips />} />
              <Route path="/trips/new" element={<TripForm />} />
              <Route path="/trips/:id" element={<TripDetail />} />
              <Route path="/trips/:id/edit" element={<TripForm />} />
              <Route path="/saved" element={<Saved />} />
            </Route>

            <Route element={<ProtectedRoute roles={['provider', 'admin']} />}>
              <Route path="/manage/packages" element={<ManagePackages />} />
              <Route path="/manage/packages/new" element={<PackageForm />} />
              <Route path="/manage/packages/:id/edit" element={<PackageForm />} />
              <Route path="/manage/bookings" element={<ManageBookings />} />
            </Route>

            <Route element={<ProtectedRoute roles={['admin']} />}>
              <Route path="/admin/users" element={<Users />} />
              <Route path="/admin/destinations" element={<AdminDestinations />} />
              <Route path="/admin/destinations/new" element={<DestinationForm />} />
              <Route path="/admin/destinations/:id/edit" element={<DestinationForm />} />
              <Route path="/admin/reviews" element={<Reviews />} />
            </Route>
          </Route>
        </Route>
      </Routes>
    </>
  );
}
