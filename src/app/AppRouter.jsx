import { Box, Card, CardContent, Typography } from "@mui/material";
import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import Layout from "../shared/layout/Layout";
import LoginPage from "../features/auth/ui/LoginPage";
import RequestsPage from "../features/requests/presentaion/pages/RequestsPage";
import RemindersPage from "../features/reminders/presentation/pages/RemindersPage";
import OrganizationsPage from "../features/organizations/presentation/pages/OrganizationsPage";
import OyaLeadsPage from "../features/oya-leads/presentation/pages/OyaLeadsPage";
import DailyReportsPage from "../features/daily-reports/presentation/pages/DailyReportsPage";
import AdminReportsPage from "../features/admin-reports/presentation/pages/AdminReportsPage";
import SettingsPage from "../features/settings/presentation/pages/SettingsPage";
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

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.reminders} />}
          >
            <Route path="/reminders" element={<RemindersPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute allowedRoles={ROUTE_ROLES.organizations} />
            }
          >
            <Route
              path="/organizations"
              element={<OrganizationsPage />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.oyaLeads} />}
          >
            <Route path="/oya-leads" element={<OyaLeadsPage />} />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.dailyReports} />}
          >
            <Route
              path="/daily-reports"
              element={<DailyReportsPage />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.adminReports} />}
          >
            <Route
              path="/admin-reports"
              element={<AdminReportsPage />}
            />
          </Route>

          <Route
            element={<ProtectedRoute allowedRoles={ROUTE_ROLES.settings} />}
          >
            <Route
              path="/settings"
              element={<SettingsPage />}
            />
          </Route>
          {/* ⬆️ لحد هنا */}
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/requests" replace />} />
    </Routes>
  );
}
