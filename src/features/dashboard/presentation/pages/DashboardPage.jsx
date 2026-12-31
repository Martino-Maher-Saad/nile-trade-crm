import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import AssessmentOutlinedIcon from "@mui/icons-material/AssessmentOutlined";
import AssignmentOutlinedIcon from "@mui/icons-material/AssignmentOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";
import TrendingUpOutlinedIcon from "@mui/icons-material/TrendingUpOutlined";
import WarningAmberOutlinedIcon from "@mui/icons-material/WarningAmberOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import BoltOutlinedIcon from "@mui/icons-material/BoltOutlined";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import { useAuth } from "../../../auth/context/AuthContext";
import { useViewScope } from "../../../../shared/context/ViewScopeContext";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { useDashboardSnapshot } from "../../hooks/useDashboard";
import { aggregateDashboardSnapshot } from "../../utils/dashboardAggregator";
import { getCairoMonthStart, getCairoToday } from "../../utils/dashboardCache";
import {
  DepartmentsComparisonTable,
  EmployeesComparisonTable,
  KpiCard,
  SourcesMatrixTable,
  WorkStatTile,
} from "../components/DashboardKpiCards";
import {
  ActivityDonutCard,
  DailyHoursTrendCard,
  SourcesDonutCard,
  SourcesOutcomeBarCard,
  StagesBarChartCard,
} from "../components/DashboardCharts";

const formatUpdatedAt = (iso) => {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return String(iso);
  const pad = (n) => String(n).padStart(2, "0");
  const rawHours = d.getHours();
  const period = rawHours >= 12 ? "PM" : "AM";
  const h12 = rawHours % 12 || 12;
  return `${d.getFullYear()}/${pad(d.getMonth() + 1)}/${pad(d.getDate())} ${pad(h12)}:${pad(d.getMinutes())} ${period}`;
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const isAdmin = user?.roleCode === "admin";

  const defaultMonthStart = useMemo(() => getCairoMonthStart(), []);
  const defaultToday = useMemo(() => getCairoToday(), []);

  const [draftFrom, setDraftFrom] = useState(defaultMonthStart);
  const [draftTo, setDraftTo] = useState(defaultToday);
  const [appliedRange, setAppliedRange] = useState({
    fromDate: defaultMonthStart,
    toDate: defaultToday,
  });

  // النطاق المشترك بين الطلبات والمهام والداش بورد والتقارير اليومية
  const { viewScope, setViewScope } = useViewScope();
  const scopeMode = viewScope === "all" ? "team" : "mine";
  const [departmentId, setDepartmentId] = useState("");
  const [sourceId, setSourceId] = useState("");
  const [employeeId, setEmployeeId] = useState("");

  const { snapshot, fetchedAt, slot, loading, error, refresh } =
    useDashboardSnapshot({
      fromDate: appliedRange.fromDate,
      toDate: appliedRange.toDate,
    });

  const dashboard = useMemo(() => {
    if (!snapshot || !lookups) return null;
    return aggregateDashboardSnapshot({
      snapshot,
      lookups,
      currentUserId: user?.id || "",
      scopeMode,
      departmentId,
      sourceId,
      employeeId,
    });
  }, [snapshot, lookups, user?.id, scopeMode, departmentId, sourceId, employeeId]);

  const handleApplyRange = () => {
    if (!draftFrom || !draftTo) return;
    setAppliedRange({ fromDate: draftFrom, toDate: draftTo });
  };

  const handleClearInstantFilters = () => {
    setDepartmentId("");
    setSourceId("");
    setEmployeeId("");
  };

  const hasInstantFilter = Boolean(departmentId || sourceId || employeeId);
  const isManager = dashboard?.scopeLevel === "manager";
  const isTop = dashboard?.scopeLevel === "top";
  const canToggleScope = isTop || isManager;
  const showHoursNote = Boolean(departmentId || sourceId);
  const periodLabel = `${snapshot?.from_date || appliedRange.fromDate} ← ${snapshot?.to_date || appliedRange.toDate}`;

  const scopeBadgeLabel =
    isTop && viewScope === "all"
      ? "نطاق الشركة"
      : isManager && viewScope === "all"
        ? "نطاق أقسامي"
        : "أرقامي فقط";

  const wonPct =
    dashboard && dashboard.summary.total > 0
      ? Math.round((dashboard.summary.won / dashboard.summary.total) * 1000) / 10
      : 0;
  const lostPct =
    dashboard && dashboard.summary.total > 0
      ? Math.round((dashboard.summary.lost / dashboard.summary.total) * 1000) / 10
      : 0;

  return (
    <Stack spacing={2} sx={{ pb: 4 }}>
      {/* الهيدر التنفيذي + شريط الفلاتر */}
      <Paper
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          overflow: "hidden",
        }}
      >
        <Box
          sx={{
            height: 4,
            background: "linear-gradient(90deg, #0068A8 0%, #1B9ED4 55%, #5C8D2E 100%)",
          }}
        />
        <Box sx={{ p: { xs: 1.5, sm: 2 } }}>
          <Stack spacing={1.5}>
            <Stack
              direction={{ xs: "column", sm: "row" }}
              sx={{
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                gap: 1.25,
              }}
            >
              <Box>
                <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap", gap: 0.75 }}>
                  <Typography variant="h6" fontWeight={800}>
                    لوحة التحكم والأداء
                  </Typography>
                  <Chip
                    size="small"
                    color="primary"
                    label={scopeBadgeLabel}
                    sx={{ fontWeight: 700, height: 22 }}
                  />
                </Stack>
                <Stack
                  direction="row"
                  spacing={0.75}
                  sx={{ alignItems: "center", flexWrap: "wrap", mt: 0.5, gap: 0.75 }}
                >
                  <Chip
                    size="small"
                    variant="outlined"
                    label={`الفترة: ${periodLabel}`}
                  />
                  {fetchedAt && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      dir="ltr"
                      style={{ direction: "ltr" }}
                    >
                      آخر تحديث: {formatUpdatedAt(fetchedAt)}
                      {slot ? ` (${slot.endsWith("PM") ? "مسائي" : "صباحي"})` : ""}
                    </Typography>
                  )}
                </Stack>
              </Box>

              <Stack direction="row" spacing={1} sx={{ alignItems: "center", flexWrap: "wrap" }}>
                {canToggleScope && (
                  <Button
                    size="small"
                    variant={viewScope === "all" ? "contained" : "outlined"}
                    color={viewScope === "all" ? "secondary" : "primary"}
                    startIcon={
                      viewScope === "all" ? (
                        <PersonOutlinedIcon fontSize="small" />
                      ) : (
                        <GroupsOutlinedIcon fontSize="small" />
                      )
                    }
                    onClick={() => {
                      setViewScope(viewScope === "all" ? "mine" : "all");
                      setDepartmentId("");
                      setEmployeeId("");
                    }}
                  >
                    {viewScope === "all"
                      ? "أرقامي فقط"
                      : isTop
                        ? "عرض الشركة"
                        : "عرض أقسامي"}
                  </Button>
                )}

                <Tooltip title="تحديث البيانات من السيرفر الآن">
                  <span>
                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<RefreshIcon fontSize="small" />}
                      onClick={refresh}
                      disabled={loading}
                    >
                      {loading ? "جاري التحديث..." : "تحديث"}
                    </Button>
                  </span>
                </Tooltip>
              </Stack>
            </Stack>

            <Stack
              direction="row"
              spacing={1}
              sx={{
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                pt: 1,
                borderTop: 1,
                borderColor: "divider",
              }}
            >
              {isAdmin && (
                <>
                  <TextField
                    type="date"
                    size="small"
                    label="من تاريخ"
                    value={draftFrom}
                    onChange={(e) => setDraftFrom(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                    sx={{ minWidth: { xs: "calc(50% - 4px)", sm: 145 } }}
                  />
                  <TextField
                    type="date"
                    size="small"
                    label="إلى تاريخ"
                    value={draftTo}
                    onChange={(e) => setDraftTo(e.target.value)}
                    slotProps={{ inputLabel: { shrink: true } }}
                    sx={{ minWidth: { xs: "calc(50% - 4px)", sm: 145 } }}
                  />
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<AssessmentOutlinedIcon fontSize="small" />}
                    onClick={handleApplyRange}
                    disabled={!draftFrom || !draftTo || loading}
                    sx={{ height: 38 }}
                  >
                    عرض
                  </Button>
                </>
              )}

              {dashboard && dashboard.deptOptions.length > 0 && (
                <TextField
                  select
                  size="small"
                  label="القسم"
                  value={departmentId}
                  onChange={(e) => setDepartmentId(e.target.value)}
                  sx={{ minWidth: { xs: "calc(50% - 4px)", sm: 145 } }}
                >
                  <MenuItem value="">كل الأقسام</MenuItem>
                  {dashboard.deptOptions.map((d) => (
                    <MenuItem key={d.id} value={d.id}>
                      {d.name_ar}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {dashboard && dashboard.sourceOptions.length > 0 && (
                <TextField
                  select
                  size="small"
                  label="المصدر"
                  value={sourceId}
                  onChange={(e) => setSourceId(e.target.value)}
                  sx={{ minWidth: { xs: "calc(50% - 4px)", sm: 140 } }}
                >
                  <MenuItem value="">كل المصادر</MenuItem>
                  {dashboard.sourceOptions.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name_ar}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {dashboard?.effectiveTeamMode && dashboard.empOptions.length > 0 && (
                <TextField
                  select
                  size="small"
                  label="الموظف"
                  value={employeeId}
                  onChange={(e) => setEmployeeId(e.target.value)}
                  sx={{ minWidth: { xs: "100%", sm: 165 } }}
                >
                  <MenuItem value="">كل الموظفين</MenuItem>
                  {dashboard.empOptions.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {hasInstantFilter && (
                <Tooltip title="مسح الفلاتر">
                  <IconButton size="small" onClick={handleClearInstantFilters}>
                    <ClearAllIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              )}
            </Stack>
          </Stack>
        </Box>
      </Paper>

      {error && (
        <Alert severity="error">
          {error.message || "تعذر تحميل بيانات لوحة التحكم"}
        </Alert>
      )}

      {!dashboard && loading ? (
        <Stack spacing={2}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "repeat(2, 1fr)", md: "repeat(5, 1fr)" },
              gap: 1.5,
            }}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <Skeleton key={n} variant="rounded" height={116} />
            ))}
          </Box>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "7fr 5fr" },
              gap: 1.5,
            }}
          >
            <Skeleton variant="rounded" height={320} />
            <Skeleton variant="rounded" height={320} />
          </Box>
        </Stack>
      ) : dashboard ? (
        <>
          {/* الصف 1: كروت الـ KPI التنفيذية */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                md: "repeat(3, 1fr)",
                lg: "repeat(5, 1fr)",
              },
              gap: 1.5,
            }}
          >
            <KpiCard
              label="إجمالي الطلبات"
              value={dashboard.summary.total}
              sub={`مفتوحة حالياً: ${dashboard.summary.open}`}
              icon={<AssignmentOutlinedIcon fontSize="small" />}
              accentColor="#0068A8"
              iconBg="#E6F2FA"
            />
            <KpiCard
              label="تم التعاقد"
              value={dashboard.summary.won}
              sub={`${wonPct}% من إجمالي الفترة`}
              icon={<CheckCircleOutlinedIcon fontSize="small" />}
              accentColor="#5C8D2E"
              iconBg="#EDF5E5"
              progress={wonPct}
            />
            <KpiCard
              label="لم يتم التعاقد"
              value={dashboard.summary.lost}
              sub={`${lostPct}% من إجمالي الفترة`}
              icon={<CancelOutlinedIcon fontSize="small" />}
              accentColor="#DC2626"
              iconBg="#FEE2E2"
              progress={lostPct}
            />
            <KpiCard
              label="نسبة التقفيل"
              value={`${dashboard.summary.closeRateTotal}%`}
              sub={`من المحسوم فقط: ${dashboard.summary.closeRateClosed}%`}
              icon={<TrendingUpOutlinedIcon fontSize="small" />}
              accentColor="#1B9ED4"
              iconBg="#E0F2FE"
              progress={dashboard.summary.closeRateTotal}
            />
            <KpiCard
              label="متأخر (+2 يوم عمل)"
              value={dashboard.summary.overdue}
              sub={
                dashboard.summary.remOverdue > 0
                  ? `تذكيرات: ${dashboard.summary.remOpen} (متأخر: ${dashboard.summary.remOverdue})`
                  : `تذكيرات مفتوحة: ${dashboard.summary.remOpen}`
              }
              icon={<WarningAmberOutlinedIcon fontSize="small" />}
              accentColor={
                dashboard.summary.overdue > 0 || dashboard.summary.remOverdue > 0
                  ? "#D97706"
                  : "#64748B"
              }
              iconBg={
                dashboard.summary.overdue > 0 || dashboard.summary.remOverdue > 0
                  ? "#FEF3C7"
                  : "#F1F5F9"
              }
            />
          </Box>

          {/* الصف 2: شريط مؤشرات المجهود والساعات */}
          <Box>
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
                mb: 0.75,
                flexWrap: "wrap",
                gap: 0.5,
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
                المجهود والساعات (تلقائي + يدوي)
              </Typography>
              {showHoursNote && (
                <Chip
                  size="small"
                  color="warning"
                  variant="outlined"
                  label="أرقام الساعات تمثل إجمالي اليوم في كل الأقسام والمصادر"
                />
              )}
            </Stack>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  lg: "repeat(4, 1fr)",
                },
                gap: 1.25,
              }}
            >
              <WorkStatTile
                label="ساعات السيستم"
                value={`${dashboard.work.totalSysHours} س`}
                sub={`متوسط ${dashboard.work.avgSysHoursPerDay} س/يوم (${dashboard.work.sysDays} يوم)`}
                icon={<AccessTimeOutlinedIcon />}
                color="#0068A8"
                bg="#E6F2FA"
              />
              <WorkStatTile
                label="إجمالي الحركات"
                value={dashboard.work.totalSysActions}
                sub={
                  dashboard.work.avgMinutesPerAction > 0
                    ? `متوسط ${dashboard.work.avgMinutesPerAction} دقيقة لكل حركة`
                    : "لا توجد حركات كافية"
                }
                icon={<BoltOutlinedIcon />}
                color="#1B9ED4"
                bg="#E0F2FE"
              />
              <WorkStatTile
                label="الساعات اليدوية"
                value={`${dashboard.work.totalManualHours} س`}
                sub={`متوسط ${dashboard.work.avgManualHoursPerDay} س/يوم (${dashboard.work.totalManualItems} بند)`}
                icon={<EditNoteOutlinedIcon />}
                color="#5C8D2E"
                bg="#EDF5E5"
              />
              <WorkStatTile
                label="أيام العمل المسجلة"
                value={dashboard.work.activeDays}
                sub={`أيام بتقرير يدوي: ${dashboard.work.manualDays}`}
                icon={<CalendarTodayOutlinedIcon />}
                color="#7C3AED"
                bg="#F3E8FF"
              />
            </Box>
          </Box>

          {/* الصف 3: شارت المراحل + دونات المصادر */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "7fr 5fr" },
              gap: 1.5,
            }}
          >
            <StagesBarChartCard
              stageRows={dashboard.stageRows}
              total={dashboard.summary.total}
            />
            <SourcesDonutCard
              sourceRows={dashboard.sourceRows}
              total={dashboard.summary.total}
              activeSourceId={sourceId}
              onSelectSource={(key) => setSourceId(key)}
            />
          </Box>

          {/* الصف 4: مقارنة المصادر (مفتوح / تعاقد / مرفوض / متأخر) + الساعات اليدوية والحركات */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", lg: "1fr 1fr" },
              gap: 1.5,
            }}
          >
            <SourcesOutcomeBarCard sourceRows={dashboard.sourceRows} />
            <ActivityDonutCard
              activityRows={dashboard.work.activityRows}
              totalManualHours={dashboard.work.totalManualHours}
              actionCounts={dashboard.work.actionCounts}
            />
          </Box>

          {/* الصف 5: مؤشر النشاط اليومي (AreaChart) */}
          <DailyHoursTrendCard
            dailyTrendRows={dashboard.dailyTrendRows}
            showHoursNote={showHoursNote}
          />

          {/* الصف 6: جدول تفصيل المصادر × المراحل × المتأخر */}
          <SourcesMatrixTable
            sourceRows={dashboard.sourceRows}
            stages={dashboard.stages}
            activeSourceId={sourceId}
            onSelectSource={(key) => setSourceId(key)}
          />

          {/* الصف 7: مقارنة الأقسام والموظفين (للمديرين والأدمن فقط) */}
          {dashboard.effectiveTeamMode && (isTop || isManager) && (
            <>
              {dashboard.departmentRows.length > 0 && !employeeId && (
                <DepartmentsComparisonTable
                  departmentRows={dashboard.departmentRows}
                  activeDepartmentId={departmentId}
                  onSelectDepartment={(key) => setDepartmentId(key)}
                />
              )}

              <EmployeesComparisonTable
                employeeRows={dashboard.employeeRows}
                activeEmployeeId={employeeId}
                onSelectEmployee={(uid) => setEmployeeId(uid)}
                showHoursNote={showHoursNote}
              />
            </>
          )}
        </>
      ) : null}
    </Stack>
  );
}
