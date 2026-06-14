import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function ProtectedRoute({ roles }) {
  const { user, isAuthenticated, isInitializing, isInitialized } = useSelector((state) => state.auth);
  const location = useLocation();

  if (isInitializing || !isInitialized) {
    return (
      <div className="glass-panel rounded-lg p-6 text-slate-300" role="status" aria-live="polite">
        Verifying your session...
      </div>
    );
  }

  if (!isAuthenticated || !user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  if (roles?.length && !roles.includes(user.role)) return <Navigate to="/access-denied" replace />;
  return <Outlet />;
}
