import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../features/auth/context/AuthContext';

/**
 * حارس المسارات:
 * 1) يمنع أي شخص غير مسجل دخول من فتح أي صفحة داخلية ويرجعه لـ /login
 * 2) يمنع أي دور غير مصرح له من دخول صفحات الأدمن (مثل /settings)
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.role)) {
    return <Navigate to="/requests" replace />;
  }

  return <Outlet />;
}
