import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  Tab,
  TablePagination,
  Tabs,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import HistoryOutlinedIcon from "@mui/icons-material/HistoryOutlined";
import SearchIcon from "@mui/icons-material/Search";
import ClearAllIcon from "@mui/icons-material/ClearAll";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";
import { useAuth } from "../../../auth/context/AuthContext";
import { useViewScope } from "../../../../shared/context/ViewScopeContext";
import { useLookups } from "../../../../shared/lookups/useLookups";
import {
  buildLookupsMaps,
  mapRequestRow,
} from "../../../requests/data/requestsMapper";
import { useRequestScope } from "../../../requests/hooks/useRequests";
import { useRequestMutations } from "../../../requests/hooks/useRequestMutations";
import { useIsMobile } from "../../../../shared/hooks/useIsMobile";
import MobilePagination from "../../../../shared/components/MobilePagination";
import ContactActionButtons from "../../../requests/presentaion/components/ContactActionButtons";
import RequestDetailsDrawer from "../../../requests/presentaion/components/RequestDetailsDrawer";
import ReminderDialog from "../../../requests/presentaion/components/ReminderDialog";
import TasksMobileFilters from "../components/TasksMobileFilters";
import {
  fetchOverdueRequestsPage,
  fetchScheduledRemindersPage,
} from "../../data/tasksDataSource";
import { useOpenStageIds, useTaskCounts } from "../../hooks/useTaskCounts";
import {
  getBusinessDaysSince,
  getTodayBoundsCairo,
} from "../../utils/businessDays";

const PAGE_SIZE = 25;

const formatCompactDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  const pad = (n) => String(n).padStart(2, "0");
  const rawHours = date.getHours();
  const period = rawHours >= 12 ? "PM" : "AM";
  const hours12 = rawHours % 12 || 12;
  return `${date.getFullYear()}/${pad(date.getMonth() + 1)}/${pad(date.getDate())} ${pad(hours12)}:${pad(date.getMinutes())} ${period}`;
};

function getReminderStatusMeta(reminderAt, nowIso, todayStr) {
  if (!reminderAt) return { label: "—", color: "default", border: "divider" };
  const val = String(reminderAt);
  if (val < nowIso) {
    return { label: "متأخر", color: "error", border: "error.main" };
  }
  if (val.slice(0, 10) === todayStr) {
    return { label: "اليوم", color: "warning", border: "warning.main" };
  }
  return { label: "قادم", color: "info", border: "info.main" };
}

function CountPill({ label, value, color = "text.primary" }) {
  return (
    <Box
      sx={{
        px: { xs: 1.25, sm: 1.5 },
        py: 0.65,
        borderRadius: 2,
        border: 1,
        borderColor: "divider",
        bgcolor: "background.subtle",
        display: "flex",
        alignItems: "center",
        justifyContent: { xs: "space-between", sm: "flex-start" },
        gap: 0.75,
        minWidth: 0,
      }}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={600} noWrap>
        {label}:
      </Typography>
      <Typography variant="subtitle2" fontWeight={800} color={color}>
        {value}
      </Typography>
    </Box>
  );
}

function TaskCard({
  item,
  mode,
  isMobile,
  nowIso,
  todayStr,
  onOpenDetails,
  onOpenReminder,
}) {
  const isScheduled = mode === "scheduled";
  const statusMeta = isScheduled
    ? getReminderStatusMeta(item.reminderAt, nowIso, todayStr)
    : null;
  const elapsedBusinessDays = !isScheduled
    ? getBusinessDaysSince(item.lastActivityAt)
    : 0;
  const borderColor = isScheduled ? statusMeta.border : "error.main";

  return (
    <Card
      elevation={0}
      onClick={() => onOpenDetails(item)}
      sx={{
        border: 1,
        borderColor: "divider",
        borderInlineStart: 4,
        borderInlineStartColor: borderColor,
        borderRadius: 2.5,
        cursor: "pointer",
        transition: "border-color 0.15s ease",
        "&:hover": { borderColor: "primary.main" },
      }}
    >
      <CardContent sx={{ p: { xs: 1.5, sm: 1.75 }, "&:last-child": { pb: { xs: 1.5, sm: 1.75 } } }}>
        <Stack spacing={1}>
          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              gap: 0.75,
              flexWrap: "wrap",
            }}
          >
            <Typography
              variant="subtitle2"
              fontWeight={700}
              color="primary.main"
              sx={{ fontFamily: "Inter, sans-serif" }}
            >
              {item.code}
            </Typography>

            {isScheduled ? (
              <Stack
                direction="row"
                spacing={0.5}
                sx={{ alignItems: "center", flexWrap: "wrap", justifyContent: "flex-end", gap: 0.5 }}
              >
                <Chip size="small" color={statusMeta.color} label={statusMeta.label} />
                <Chip
                  size="small"
                  variant="outlined"
                  icon={<NotificationsActiveOutlinedIcon />}
                  label={formatCompactDateTime(item.reminderAt)}
                />
              </Stack>
            ) : (
              <Chip
                size="small"
                color="error"
                label={`متأخر منذ ${elapsedBusinessDays} يوم عمل`}
              />
            )}
          </Stack>

          <Box>
            <Typography variant="body2" fontWeight={700}>
              {item.leadName || "—"} •{" "}
              <Box
                component="span"
                dir="ltr"
                style={{ direction: "ltr" }}
                sx={{ fontFamily: "Inter, sans-serif" }}
              >
                {item.leadPhone}
              </Box>
            </Typography>
            {item.whatsappPhone && item.whatsappPhone !== item.leadPhone && (
              <Typography
                variant="caption"
                color="success.main"
                display="block"
                sx={{ fontFamily: "Inter, sans-serif" }}
              >
                واتساب: {item.whatsappPhone}
              </Typography>
            )}
            <Typography variant="caption" color="text.secondary" display="block">
              {item.stageName} • {item.departmentName} • المسؤول:{" "}
              <Box
                component="span"
                dir="ltr"
                style={{ direction: "ltr", textAlign: "left" }}
              >
                {item.assignedToName}
              </Box>
            </Typography>
          </Box>

          {isScheduled && item.reminderNote && (
            <Typography
              variant="body2"
              sx={{
                p: 1,
                borderRadius: 1.5,
                bgcolor: "action.hover",
                whiteSpace: "pre-line",
              }}
            >
              {item.reminderNote}
            </Typography>
          )}

          {item.primaryRequest && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{
                display: "-webkit-box",
                WebkitLineClamp: isMobile ? 2 : 1,
                WebkitBoxOrient: "vertical",
                overflow: "hidden",
              }}
            >
              الطلب: {item.primaryRequest}
            </Typography>
          )}

          <Divider />

          <Stack
            direction="row"
            sx={{
              alignItems: "center",
              justifyContent: "space-between",
              gap: 0.75,
              flexWrap: "wrap",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <ContactActionButtons
              requestId={item.id}
              phone={item.leadPhone}
              whatsappPhone={item.whatsappPhone}
              extraPhones={item.extraPhones}
            />

            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
              <Tooltip title={isScheduled ? "تعديل التذكير" : "إضافة تذكير"}>
                <Button
                  size="small"
                  variant="outlined"
                  color="warning"
                  startIcon={<NotificationsActiveOutlinedIcon fontSize="small" />}
                  onClick={() => onOpenReminder(item)}
                  sx={{ whiteSpace: "nowrap", px: { xs: 1, sm: 1.5 } }}
                >
                  {isMobile
                    ? isScheduled
                      ? "تعديل"
                      : "تذكير"
                    : isScheduled
                      ? "تعديل التذكير"
                      : "إضافة تذكير"}
                </Button>
              </Tooltip>

              <Tooltip title="فتح تفاصيل الطلب للتحديث">
                <IconButton
                  size="small"
                  color="primary"
                  onClick={() => onOpenDetails(item)}
                >
                  <HistoryOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default function RemindersPage() {
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const scope = useRequestScope();
  const { viewScope, setViewScope } = useViewScope();
  const openStageIds = useOpenStageIds();
  const queryClient = useQueryClient();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get("tab") === "overdue" ? "overdue" : "scheduled";
  const initialStatus = searchParams.get("status") || "all";

  const [tab, setTab] = useState(initialTab);
  const [page, setPage] = useState(0);

  // فلاتر تبويب 1: تذكيرات بموعد
  const [remStatus, setRemStatus] = useState(initialStatus);
  const [remStageId, setRemStageId] = useState("");
  const [remDeptId, setRemDeptId] = useState("");
  const [remEmpId, setRemEmpId] = useState("");
  const [remPhoneInput, setRemPhoneInput] = useState("");
  const [remPhone, setRemPhone] = useState("");
  const [remSortDir, setRemSortDir] = useState("asc");

  // فلاتر تبويب 2: طلبات متأخرة
  const [ovStageId, setOvStageId] = useState("");
  const [ovDelayBand, setOvDelayBand] = useState("all");
  const [ovDeptId, setOvDeptId] = useState("");
  const [ovEmpId, setOvEmpId] = useState("");
  const [ovDateFrom, setOvDateFrom] = useState("");
  const [ovDateTo, setOvDateTo] = useState("");
  const [ovSortDir, setOvSortDir] = useState("asc");

  const [activeRequest, setActiveRequest] = useState(null);
  const [reminderRequest, setReminderRequest] = useState(null);

  useEffect(() => {
    const paramTab = searchParams.get("tab");
    const paramStatus = searchParams.get("status");
    if (paramTab === "overdue" || paramTab === "scheduled") {
      setTab(paramTab);
      setPage(0);
    }
    if (paramStatus) {
      setRemStatus(paramStatus);
      setPage(0);
    }
  }, [searchParams]);

  const scopeBase = useMemo(() => {
    if (!scope.canToggleScope || viewScope === "mine") {
      return { assignedTo: user?.id || null, departmentIds: null, orScope: null };
    }
    if (scope.isTopManager) {
      return { assignedTo: null, departmentIds: null, orScope: null };
    }
    if (scope.managedDepartmentIds.length === 0) {
      return { assignedTo: user?.id || null, departmentIds: null, orScope: null };
    }
    return {
      assignedTo: null,
      departmentIds: null,
      orScope: {
        userId: user?.id || null,
        departmentIds: scope.managedDepartmentIds,
      },
    };
  }, [scope, viewScope, user?.id]);

  const canFilterOthers = scope.canToggleScope && viewScope === "all";
  const departmentOptions = scope.allowedDepartments ?? [];
  const employeeOptions = scope.allowedEmployees ?? [];

  const { data: counts } = useTaskCounts({
    assignedTo: scopeBase.assignedTo,
    departmentIds: scopeBase.departmentIds,
    orScope: scopeBase.orScope,
  });

  const maps = useMemo(() => buildLookupsMaps(lookups), [lookups]);

  // استبعاد المراحل المنتهية (تم التعاقد / لم يتم) من الفلتر في التبويبين
  const openStages = useMemo(
    () => (lookups?.requestStages ?? []).filter((s) => !s.is_terminal),
    [lookups?.requestStages],
  );

  const { todayStr, nowIso } = useMemo(() => getTodayBoundsCairo(), []);

  const scheduledParams = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      assignedTo: canFilterOthers && remEmpId ? remEmpId : scopeBase.assignedTo,
      departmentIds: scopeBase.departmentIds,
      orScope: scopeBase.orScope,
      departmentId: canFilterOthers && remDeptId ? Number(remDeptId) : null,
      stageId: remStageId ? Number(remStageId) : null,
      statusFilter: remStatus,
      leadPhone: remPhone || null,
      sortDir: remSortDir,
    }),
    [
      page,
      canFilterOthers,
      remEmpId,
      scopeBase,
      remDeptId,
      remStageId,
      remStatus,
      remPhone,
      remSortDir,
    ],
  );

  const scheduledQuery = useQuery({
    queryKey: ["reminders", "scheduled", scheduledParams],
    queryFn: () => fetchScheduledRemindersPage(scheduledParams),
    enabled: Boolean(user && lookups && tab === "scheduled"),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const overdueParams = useMemo(
    () => ({
      page,
      pageSize: PAGE_SIZE,
      assignedTo: canFilterOthers && ovEmpId ? ovEmpId : scopeBase.assignedTo,
      departmentIds: scopeBase.departmentIds,
      orScope: scopeBase.orScope,
      departmentId: canFilterOthers && ovDeptId ? Number(ovDeptId) : null,
      stageId: ovStageId ? Number(ovStageId) : null,
      openStageIds,
      delayBand: ovDelayBand,
      dateFrom: ovDateFrom,
      dateTo: ovDateTo,
      sortDir: ovSortDir,
    }),
    [
      page,
      canFilterOthers,
      ovEmpId,
      scopeBase,
      ovDeptId,
      ovStageId,
      openStageIds,
      ovDelayBand,
      ovDateFrom,
      ovDateTo,
      ovSortDir,
    ],
  );

  const overdueQuery = useQuery({
    queryKey: ["reminders", "overdue", overdueParams],
    queryFn: () => fetchOverdueRequestsPage(overdueParams),
    enabled: Boolean(user && lookups && tab === "overdue" && openStageIds.length > 0),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });

  const { updateMutation } = useRequestMutations();

  const handleSaveDetails = async (payload) => {
    await updateMutation.mutateAsync(payload);
    queryClient.invalidateQueries({ queryKey: ["reminders"] });
  };

  const handleRefresh = () => {
    queryClient.invalidateQueries({ queryKey: ["reminders"] });
  };

  const handleTabChange = (nextTab) => {
    setTab(nextTab);
    setPage(0);
    setSearchParams({ tab: nextTab });
  };

  const handleResetFilters = () => {
    if (tab === "scheduled") {
      setRemStatus("all");
      setRemStageId("");
      setRemDeptId("");
      setRemEmpId("");
      setRemPhoneInput("");
      setRemPhone("");
      setRemSortDir("asc");
    } else {
      setOvStageId("");
      setOvDelayBand("all");
      setOvDeptId("");
      setOvEmpId("");
      setOvDateFrom("");
      setOvDateTo("");
      setOvSortDir("asc");
    }
    setPage(0);
  };

  const activeQuery = tab === "scheduled" ? scheduledQuery : overdueQuery;
  const rows = activeQuery.data?.rows ?? [];
  const totalCount = activeQuery.data?.totalCount ?? 0;
  const mappedItems = useMemo(
    () => rows.map((row) => mapRequestRow(row, maps)),
    [rows, maps],
  );

  const scheduledBadge =
    (counts?.overdueReminders ?? 0) + (counts?.todayReminders ?? 0);

  const scopeToggleLabel =
    viewScope === "all"
      ? "مهامي فقط"
      : scope.isTopManager
        ? "مهام الشركة"
        : "مهام أقسامي";

  const handleToggleScope = () => {
    setViewScope(viewScope === "all" ? "mine" : "all");
    setRemEmpId("");
    setRemDeptId("");
    setOvEmpId("");
    setOvDeptId("");
    setPage(0);
  };

  const activeFiltersCount =
    tab === "scheduled"
      ? [
          remStatus !== "all" ? remStatus : "",
          remStageId,
          remDeptId,
          remEmpId,
          remPhone,
          remSortDir !== "asc" ? remSortDir : "",
        ].filter(Boolean).length
      : [
          ovDelayBand !== "all" ? ovDelayBand : "",
          ovStageId,
          ovDeptId,
          ovEmpId,
          ovDateFrom,
          ovDateTo,
          ovSortDir !== "asc" ? ovSortDir : "",
        ].filter(Boolean).length;

  const filterFields =
    tab === "scheduled" ? (
      <>
        <TextField
          select
          fullWidth={isMobile}
          size="small"
          label="الحالة"
          value={remStatus}
          onChange={(e) => {
            setRemStatus(e.target.value);
            setPage(0);
          }}
          sx={isMobile ? undefined : { minWidth: 115 }}
        >
          <MenuItem value="all">الكل</MenuItem>
          <MenuItem value="overdue">متأخر</MenuItem>
          <MenuItem value="today">اليوم</MenuItem>
          <MenuItem value="upcoming">قادم</MenuItem>
        </TextField>

        <TextField
          select
          fullWidth={isMobile}
          size="small"
          label="المرحلة"
          value={remStageId}
          onChange={(e) => {
            setRemStageId(e.target.value);
            setPage(0);
          }}
          sx={isMobile ? undefined : { minWidth: 135 }}
        >
          <MenuItem value="">كل المفتوحة</MenuItem>
          {openStages.map((s) => (
            <MenuItem key={s.id} value={String(s.id)}>
              {s.name_ar}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth={isMobile}
          size="small"
          label="الترتيب"
          value={remSortDir}
          onChange={(e) => {
            setRemSortDir(e.target.value);
            setPage(0);
          }}
          sx={isMobile ? undefined : { minWidth: 145 }}
        >
          <MenuItem value="asc">الأقرب / المتأخر</MenuItem>
          <MenuItem value="desc">الأبعد أولاً</MenuItem>
        </TextField>

        <Box
          component="form"
          onSubmit={(e) => {
            e.preventDefault();
            setRemPhone(remPhoneInput.trim());
            setPage(0);
          }}
          sx={isMobile ? { width: "100%" } : { minWidth: 155 }}
        >
          <TextField
            fullWidth
            size="small"
            label={isMobile ? "رقم العميل (Enter)" : "رقم العميل"}
            placeholder="010..."
            value={remPhoneInput}
            onChange={(e) =>
              setRemPhoneInput(sanitizeDigitsOnly(e.target.value))
            }
            slotProps={{
              htmlInput: { inputMode: "numeric" },
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton type="submit" size="small" edge="end">
                      <SearchIcon fontSize="small" />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Box>

        {canFilterOthers && (
          <>
            <TextField
              select
              fullWidth={isMobile}
              size="small"
              label="القسم"
              value={remDeptId}
              onChange={(e) => {
                setRemDeptId(e.target.value);
                setPage(0);
              }}
              sx={isMobile ? undefined : { minWidth: 125 }}
            >
              <MenuItem value="">الكل</MenuItem>
              {departmentOptions.map((d) => (
                <MenuItem key={d.id} value={String(d.id)}>
                  {d.name_ar}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth={isMobile}
              size="small"
              label="الموظف"
              value={remEmpId}
              onChange={(e) => {
                setRemEmpId(e.target.value);
                setPage(0);
              }}
              sx={isMobile ? undefined : { minWidth: 135 }}
            >
              <MenuItem value="">الكل</MenuItem>
              {employeeOptions.map((emp) => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.full_name}
                </MenuItem>
              ))}
            </TextField>
          </>
        )}
      </>
    ) : (
      <>
        <TextField
          select
          fullWidth={isMobile}
          size="small"
          label="التأخير"
          value={ovDelayBand}
          onChange={(e) => {
            setOvDelayBand(e.target.value);
            setPage(0);
          }}
          sx={isMobile ? undefined : { minWidth: 140 }}
        >
          <MenuItem value="all">الكل (+2 يوم عمل)</MenuItem>
          <MenuItem value="2_4">2 – 4 أيام</MenuItem>
          <MenuItem value="5_7">5 – 7 أيام</MenuItem>
          <MenuItem value="7_plus">+7 أيام</MenuItem>
        </TextField>

        <TextField
          select
          fullWidth={isMobile}
          size="small"
          label="المرحلة"
          value={ovStageId}
          onChange={(e) => {
            setOvStageId(e.target.value);
            setPage(0);
          }}
          sx={isMobile ? undefined : { minWidth: 135 }}
        >
          <MenuItem value="">كل المفتوحة</MenuItem>
          {openStages.map((s) => (
            <MenuItem key={s.id} value={String(s.id)}>
              {s.name_ar}
            </MenuItem>
          ))}
        </TextField>

        <TextField
          select
          fullWidth={isMobile}
          size="small"
          label="الترتيب"
          value={ovSortDir}
          onChange={(e) => {
            setOvSortDir(e.target.value);
            setPage(0);
          }}
          sx={isMobile ? undefined : { minWidth: 140 }}
        >
          <MenuItem value="asc">الأقدم تأخيراً</MenuItem>
          <MenuItem value="desc">الأحدث أولاً</MenuItem>
        </TextField>

        <TextField
          type="date"
          fullWidth={isMobile}
          size="small"
          label="من"
          value={ovDateFrom}
          onChange={(e) => {
            setOvDateFrom(e.target.value);
            setPage(0);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={isMobile ? undefined : { minWidth: 135 }}
        />

        <TextField
          type="date"
          fullWidth={isMobile}
          size="small"
          label="إلى"
          value={ovDateTo}
          onChange={(e) => {
            setOvDateTo(e.target.value);
            setPage(0);
          }}
          slotProps={{ inputLabel: { shrink: true } }}
          sx={isMobile ? undefined : { minWidth: 135 }}
        />

        {canFilterOthers && (
          <>
            <TextField
              select
              fullWidth={isMobile}
              size="small"
              label="القسم"
              value={ovDeptId}
              onChange={(e) => {
                setOvDeptId(e.target.value);
                setPage(0);
              }}
              sx={isMobile ? undefined : { minWidth: 120 }}
            >
              <MenuItem value="">الكل</MenuItem>
              {departmentOptions.map((d) => (
                <MenuItem key={d.id} value={String(d.id)}>
                  {d.name_ar}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth={isMobile}
              size="small"
              label="الموظف"
              value={ovEmpId}
              onChange={(e) => {
                setOvEmpId(e.target.value);
                setPage(0);
              }}
              sx={isMobile ? undefined : { minWidth: 130 }}
            >
              <MenuItem value="">الكل</MenuItem>
              {employeeOptions.map((emp) => (
                <MenuItem key={emp.id} value={emp.id}>
                  {emp.full_name}
                </MenuItem>
              ))}
            </TextField>
          </>
        )}
      </>
    );

  return (
    <Stack spacing={1.25} sx={{ pb: 4 }}>
      {/* التبويبين الكبار بعرض الصفحة فوق خالص */}
      <Paper
        elevation={0}
        sx={{
          border: 1,
          borderColor: "divider",
          borderRadius: 2.5,
          overflow: "hidden",
        }}
      >
        <Tabs
          value={tab}
          onChange={(_, val) => handleTabChange(val)}
          variant="fullWidth"
          sx={{
            minHeight: { xs: 48, sm: 54 },
            "& .MuiTab-root": {
              minHeight: { xs: 48, sm: 54 },
              fontSize: { xs: "0.875rem", sm: "1rem" },
              fontWeight: 800,
              px: { xs: 1, sm: 2 },
            },
          }}
        >
          <Tab
            value="scheduled"
            label={
              isMobile
                ? `تذكيرات${scheduledBadge ? ` (${scheduledBadge})` : ""}`
                : `تذكيرات بموعد${scheduledBadge ? ` (${scheduledBadge})` : ""}`
            }
          />
          <Tab
            value="overdue"
            label={
              isMobile
                ? `متأخرة${counts?.overdueRequests ? ` (${counts.overdueRequests})` : ""}`
                : `طلبات متأخرة (+2 يوم عمل)${counts?.overdueRequests ? ` (${counts.overdueRequests})` : ""}`
            }
          />
        </Tabs>
      </Paper>

      {/* عدّادات أرقام فقط (مش أزرار) — شبكة 2×2 على الموبايل */}
      <Stack
        direction={isMobile ? "column" : "row"}
        sx={{
          alignItems: isMobile ? "stretch" : "center",
          justifyContent: "space-between",
          gap: 1,
        }}
      >
        <Box
          sx={{
            display: { xs: "grid", sm: "flex" },
            gridTemplateColumns: "repeat(2, 1fr)",
            flexWrap: "wrap",
            gap: 0.75,
          }}
        >
          <CountPill
            label="طلبات متأخرة"
            value={counts?.overdueRequests ?? 0}
            color={counts?.overdueRequests > 0 ? "error.main" : "text.primary"}
          />
          <CountPill
            label="تذكيرات متأخرة"
            value={counts?.overdueReminders ?? 0}
            color={counts?.overdueReminders > 0 ? "error.main" : "text.primary"}
          />
          <CountPill
            label="تذكيرات اليوم"
            value={counts?.todayReminders ?? 0}
            color={counts?.todayReminders > 0 ? "warning.main" : "text.primary"}
          />
          <CountPill
            label="نتائج التبويب"
            value={totalCount}
            color="primary.main"
          />
        </Box>

        {!isMobile && scope.canToggleScope && (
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
            onClick={handleToggleScope}
          >
            {scopeToggleLabel}
          </Button>
        )}
      </Stack>

      {/* شريط الفلاتر: Drawer/Dialog كامل على الموبايل زي صفحة الطلبات، وصف واحد على الديسكتوب */}
      {isMobile ? (
        <TasksMobileFilters
          title={tab === "scheduled" ? "فلاتر التذكيرات" : "فلاتر الطلبات المتأخرة"}
          activeFiltersCount={activeFiltersCount}
          totalCount={totalCount}
          isFetching={activeQuery.isFetching}
          onRefresh={handleRefresh}
          onReset={handleResetFilters}
          onApply={() => {
            if (tab === "scheduled" && remPhoneInput.trim() !== remPhone) {
              setRemPhone(remPhoneInput.trim());
              setPage(0);
            }
          }}
          canToggleScope={scope.canToggleScope}
          viewScope={viewScope}
          scopeToggleLabel={scopeToggleLabel}
          onToggleScope={handleToggleScope}
        >
          {filterFields}
        </TasksMobileFilters>
      ) : (
        <Paper
          elevation={0}
          sx={{
            p: 1,
            border: 1,
            borderColor: "divider",
            borderRadius: 2.5,
          }}
        >
          <Stack
            direction="row"
            spacing={0.75}
            sx={{
              alignItems: "center",
              overflowX: "auto",
              flexWrap: "nowrap",
            }}
          >
            {filterFields}

            <Stack
              direction="row"
              spacing={0.5}
              sx={{ alignItems: "center", ms: "auto", flexShrink: 0 }}
            >
              <Tooltip title="مسح الفلاتر">
                <IconButton size="small" onClick={handleResetFilters}>
                  <ClearAllIcon fontSize="small" />
                </IconButton>
              </Tooltip>
              <Tooltip title="تحديث">
                <span>
                  <IconButton
                    size="small"
                    onClick={handleRefresh}
                    disabled={activeQuery.isFetching}
                    sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
                  >
                    <RefreshIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Paper>
      )}

      {activeQuery.error && (
        <Alert severity="error">
          {activeQuery.error.message || "تعذر تحميل المهام"}
        </Alert>
      )}

      {activeQuery.isPending ? (
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "1fr",
              md: "repeat(2, 1fr)",
              xl: "repeat(3, 1fr)",
            },
            gap: 1.5,
          }}
        >
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <Skeleton key={n} variant="rounded" height={150} />
          ))}
        </Box>
      ) : mappedItems.length === 0 ? (
        <Paper
          elevation={0}
          sx={{
            p: 5,
            textAlign: "center",
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
          }}
        >
          <Typography variant="body1" color="text.secondary">
            {tab === "scheduled"
              ? "لا توجد تذكيرات مطابقة للفلتر الحالي 🎉"
              : "ممتاز! لا توجد طلبات متأخرة مطابقة للفلتر الحالي 🎉"}
          </Typography>
        </Paper>
      ) : (
        <>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "1fr",
                md: "repeat(2, 1fr)",
                xl: "repeat(3, 1fr)",
              },
              gap: 1.5,
            }}
          >
            {mappedItems.map((item) => (
              <TaskCard
                key={item.id}
                item={item}
                mode={tab}
                isMobile={isMobile}
                nowIso={nowIso}
                todayStr={todayStr}
                onOpenDetails={setActiveRequest}
                onOpenReminder={setReminderRequest}
              />
            ))}
          </Box>

          {totalCount > PAGE_SIZE &&
            (isMobile ? (
              <MobilePagination
                page={page}
                pageSize={PAGE_SIZE}
                totalCount={totalCount}
                loading={activeQuery.isFetching}
                onPageChange={setPage}
              />
            ) : (
              <Paper
                elevation={0}
                sx={{ border: 1, borderColor: "divider", borderRadius: 2 }}
              >
                <TablePagination
                  component="div"
                  count={totalCount}
                  page={page}
                  rowsPerPage={PAGE_SIZE}
                  rowsPerPageOptions={[]}
                  onPageChange={(_, nextPage) => setPage(nextPage)}
                  labelDisplayedRows={({ from, to, count }) =>
                    `${from}–${to} من ${count}`
                  }
                />
              </Paper>
            ))}
        </>
      )}

      <RequestDetailsDrawer
        request={activeRequest}
        onClose={() => setActiveRequest(null)}
        onSave={handleSaveDetails}
        saving={updateMutation.isPending}
      />

      <ReminderDialog
        request={reminderRequest}
        canAssignOthers={scope.canToggleScope}
        employeeOptions={scope.allowedEmployees}
        onClose={() => setReminderRequest(null)}
      />
    </Stack>
  );
}
