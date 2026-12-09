import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../features/auth/context/AuthContext";
import { Box, CircularProgress } from "@mui/material";

/**
 * حارس المسارات:
 * 1) يمنع أي شخص غير مسجل دخول من فتح أي صفحة داخلية ويرجعه لـ /login
 * 2) يمنع أي دور غير مصرح له من دخول صفحات الأدمن (مثل /settings)
 */
export default function ProtectedRoute({ allowedRoles }) {
  const { isAuthenticated, user, loading } = useAuth();
  if (loading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "100vh",
        }}
      >
        <CircularProgress></CircularProgress>
      </Box>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user?.roleCode)) {
    return <Navigate to="/requests" replace />;
  }

  return <Outlet />;
}
