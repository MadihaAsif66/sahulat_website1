
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="sahulat-container py-20">
        <div className="mx-auto max-w-md sahulat-card p-8 text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-2 border-[#087A50] border-t-transparent" />
          <p className="mt-4 text-sm font-medium text-[#52605A]">
            Verifying your Sahulat session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    const roleHome = {
      admin: '/admin/dashboard',
      provider: '/provider/dashboard',
      customer: '/services',
    };

    return <Navigate to={roleHome[user.role] || '/'} replace />;
  }

  return children;
}
