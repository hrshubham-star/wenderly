import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { PageLoader } from './UI';

// Blocks access unless logged in (and, optionally, has one of the given roles).
// Note: the backend enforces the same rules – this only improves UX.
export default function ProtectedRoute({ roles }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="card mx-auto mt-10 max-w-md p-8 text-center">
        <h2 className="text-xl font-bold">Access denied</h2>
        <p className="mt-2 text-sm text-slate-500">Your role (<b>{user.role}</b>) cannot open this page.</p>
      </div>
    );
  }
  return <Outlet />;
}
