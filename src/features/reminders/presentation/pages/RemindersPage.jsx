import { useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Paper,
  Skeleton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import RefreshIcon from "@mui/icons-material/Refresh";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import GroupsOutlinedIcon from "@mui/icons-material/GroupsOutlined";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "../../../auth/context/AuthContext";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { fetchActiveReminders } from "../../../requests/data/requestsDataSource";
import { setRequestReminder } from "../../../requests/data/requestsRepo";
import { useRequestScope } from "../../../requests/hooks/useRequests";
import ContactActionButtons from "../../../requests/presentaion/components/ContactActionButtons";

const formatReminderTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const getTodayCairo = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const getNowCairoIso = () => {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
  return parts.replace(" ", "T");
};

function ReminderSection({ title, color, items, onMarkDone, busyId }) {
  if (items.length === 0) return null;

  return (
    <Stack spacing={1.25}>
      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
        <Typography variant="subtitle1" fontWeight={700} color={color}>
          {title}
        </Typography>
        <Chip size="small" label={items.length} />
      </Stack>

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
        {items.map((item) => (
          <Card
            key={item.id}
            elevation={0}
            sx={{
              border: 1,
              borderColor: "divider",
              borderInlineStart: 4,
              borderInlineStartColor: color,
              borderRadius: 2.5,
            }}
          >
            <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
              <Stack spacing={1}>
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
                >
                  <Typography
                    variant="subtitle2"
                    fontWeight={700}
                    color="primary.main"
                    sx={{ fontFamily: "Inter, sans-serif" }}
                  >
                    {item.code}
                  </Typography>
                  <Chip
                    size="small"
                    icon={<NotificationsActiveOutlinedIcon />}
                    label={formatReminderTime(item.reminderAt)}
                    variant="outlined"
                  />
                </Stack>

                <Box>
                  <Typography variant="body2" fontWeight={700}>
                    {item.leadName || "—"} • {item.leadPhone}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {item.requestTypeName} • {item.stageName} • المسؤول:{" "}
                    {item.assignedToName}
                  </Typography>
                </Box>

                {item.reminderNote && (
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
                  <Typography variant="caption" color="text.secondary" noWrap>
                    الطلب: {item.primaryRequest}
                  </Typography>
                )}

                <Divider />

                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between" }}
                >
                  <ContactActionButtons requestId={item.id} phone={item.leadPhone} />
                  <Button
                    size="small"
                    variant="contained"
                    color="success"
                    startIcon={<CheckCircleOutlinedIcon />}
                    disabled={busyId === item.id}
                    onClick={() => onMarkDone(item.id)}
                  >
                    تم
                  </Button>
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        ))}
      </Box>
    </Stack>
  );
}

export default function RemindersPage() {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const scope = useRequestScope();
  const queryClient = useQueryClient();

  const [viewScope, setViewScope] = useState("mine");

  const queryParams = useMemo(() => {
    if (!scope.canToggleScope || viewScope === "mine") {
      return { assignedTo: user?.id, departmentIds: null };
    }
    if (scope.isTopManager) {
      return { assignedTo: null, departmentIds: null };
    }
    if (scope.managedDepartmentIds.length === 0) {
      return { assignedTo: user?.id, departmentIds: null };
    }
    return { assignedTo: null, departmentIds: scope.managedDepartmentIds };
  }, [scope, viewScope, user?.id]);

  const { data: rawRows = [], isPending, isFetching, error, refetch } = useQuery({
    queryKey: ["reminders", queryParams],
    queryFn: () => fetchActiveReminders(queryParams),
    enabled: Boolean(user && lookups),
    staleTime: 1000 * 60 * 2,
  });

  const doneMutation = useMutation({
    mutationFn: (requestId) => setRequestReminder({ requestId, remindAt: null }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
    },
  });

  const { overdue, today, upcoming } = useMemo(() => {
    const typeMap = new Map((lookups?.requestTypes ?? []).map((t) => [t.id, t]));
    const stageMap = new Map((lookups?.requestStages ?? []).map((s) => [s.id, s]));
    const empMap = new Map((lookups?.employees ?? []).map((e) => [e.id, e]));

    const todayStr = getTodayCairo();
    const nowIso = getNowCairoIso();

    const buckets = { overdue: [], today: [], upcoming: [] };

    for (const row of rawRows) {
      const type = typeMap.get(row.request_type_id);
      const stage = stageMap.get(row.stage_id);
      const emp = empMap.get(row.assigned_to);
      const prefix = type?.prefix || "REQ";

      const mapped = {
        id: row.id,
        code: `${prefix}-${String(row.id).padStart(4, "0")}`,
        leadPhone: row.lead_phone,
        leadName: row.lead?.full_name || "",
        requestTypeName: type?.name_ar || "—",
        stageName: stage?.name_ar || "—",
        assignedToName: emp?.full_name || "غير مسند",
        primaryRequest: row.primary_request || "",
        reminderAt: row.reminder_at,
        reminderNote: row.reminder_note || "",
      };

      const remDate = String(row.reminder_at).slice(0, 10);
      if (String(row.reminder_at) < nowIso) {
        buckets.overdue.push(mapped);
      } else if (remDate === todayStr) {
        buckets.today.push(mapped);
      } else {
        buckets.upcoming.push(mapped);
      }
    }

    return buckets;
  }, [rawRows, lookups]);

  const total = overdue.length + today.length + upcoming.length;

  return (
    <Stack spacing={2} sx={{ pb: 4 }}>
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
        }}
      >
        <Typography variant="subtitle1" fontWeight={700}>
          التذكيرات النشطة ({total})
        </Typography>

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          {scope.canToggleScope && (
            <Button
              size="small"
              variant={viewScope === "all" ? "contained" : "outlined"}
              color={viewScope === "all" ? "secondary" : "primary"}
              startIcon={
                viewScope === "all" ? (
                  <PersonOutlinedIcon />
                ) : (
                  <GroupsOutlinedIcon />
                )
              }
              onClick={() =>
                setViewScope((prev) => (prev === "all" ? "mine" : "all"))
              }
            >
              {viewScope === "all"
                ? "تذكيراتي فقط"
                : scope.isTopManager
                  ? "كل تذكيرات الشركة"
                  : "تذكيرات أقسامي"}
            </Button>
          )}
          <Tooltip title="تحديث">
            <span>
              <IconButton
                size="small"
                onClick={() => refetch()}
                disabled={isFetching}
                sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        </Stack>
      </Paper>

      {error && (
        <Alert severity="error">
          {error.message || "تعذر تحميل التذكيرات"}
        </Alert>
      )}

      {isPending ? (
        <Stack spacing={1.5}>
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} variant="rounded" height={110} />
          ))}
        </Stack>
      ) : total === 0 ? (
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
            لا توجد تذكيرات نشطة حالياً 🎉
          </Typography>
        </Paper>
      ) : (
        <Stack spacing={3}>
          <ReminderSection
            title="متأخرة"
            color="error.main"
            items={overdue}
            onMarkDone={doneMutation.mutate}
            busyId={doneMutation.isPending ? doneMutation.variables : null}
          />
          <ReminderSection
            title="اليوم"
            color="warning.main"
            items={today}
            onMarkDone={doneMutation.mutate}
            busyId={doneMutation.isPending ? doneMutation.variables : null}
          />
          <ReminderSection
            title="قادمة"
            color="primary.main"
            items={upcoming}
            onMarkDone={doneMutation.mutate}
            busyId={doneMutation.isPending ? doneMutation.variables : null}
          />
        </Stack>
      )}
    </Stack>
  );
}
