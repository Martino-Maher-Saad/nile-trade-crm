import { Box, Card, CardContent, Typography } from "@mui/material";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Layout from "../shared/layout/Layout";
import LoginPage from "../features/auth/ui/LoginPage";
import RequestsPage from "../features/requests/presentaion/pages/RequestsPage";
import { ROUTE_ROLES } from "./routePermissions";

// صفحة مؤقتة نظيفة للشاشات التي لم تُبنَ بعد
function ComingSoonPage({ title, subtitle }) {
  return (
    <Card>
      <CardContent sx={{ p: 4 }}>
        <Box>
          <Typography variant="h4" sx={{ mb: 1 }}>
            {title}
          </Typography>
          <Typography variant="body1" color="text.secondary">
            {subtitle || "جاهز للربط وبناء هذه الشاشة في الخطوة القادمة."}
          </Typography>
        </Box>
      </CardContent>
    </Card>
  );
}

export default function AppRouter() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      {/* كل الصفحات الداخلية محمية بتسجيل الدخول */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          {/* ⬅️ ده اللي بيتبدل (من سطر 34 لحد 63) */}
          <Route path="/" element={<Navigate to="/requests" replace />} />

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.dashboard} />}
          >
            <Route
              path="/dashboard"
              element={<ComingSoonPage title="لوحة التحكم التنفيذية" />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.requests} />}
          >
            <Route path="/requests" element={<RequestsPage />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={ROUTE_ROLES.leads} />}>
            <Route
              path="/leads"
              element={<ComingSoonPage title="العملاء (Leads)" />}
            />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={ROUTE_ROLES.organizations} />
            }
          >
            <Route
              path="/organizations"
              element={<ComingSoonPage title="المؤسسات والمصانع" />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.dailyReports} />}
          >
            <Route
              path="/daily-reports"
              element={<ComingSoonPage title="التقرير اليومي" />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.catalog} />}
          >
            <Route
              path="/catalog"
              element={<ComingSoonPage title="كتالوج الماكينات (75)" />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.settings} />}
          >
            <Route
              path="/settings"
              element={<ComingSoonPage title="إعدادات النظام" />}
            />
          </Route>
          {/* ⬆️ لحد هنا */}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/requests" replace />} />
    </Routes>
  );
}
