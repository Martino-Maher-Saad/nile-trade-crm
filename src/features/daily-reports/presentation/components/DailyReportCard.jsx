import { memo, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Collapse,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import ExpandLessIcon from "@mui/icons-material/ExpandLess";
import StatusChip from "../../../../shared/components/StatusChip";

const ACTION_LABELS = {
  request_created: "إضافة طلب جديد",
  stage_changed: "تغيير مرحلة",
  note_added: "إضافة ملاحظة",
  request_details_updated: "تعديل تفاصيل طلب",
  requests_transferred: "تحويل طلبات",
  requests_cloned: "نسخ طلبات",
  call_clicked: "اتصال تليفون",
  whatsapp_clicked: "مراسلة واتساب",
};

const STATUS_MAP = {
  approved: { label: "معتمد", tone: "success" },
  pending_approval: { label: "بانتظار المراجعة", tone: "warning" },
  rejected: { label: "مرفوض", tone: "error" },
};

const formatArabicDate = (dateStr) => {
  if (!dateStr) return "—";
  const date = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(date.getTime())) return dateStr;
  return new Intl.DateTimeFormat("ar-EG", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
};

const getTodayCairo = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const DailyReportCard = memo(function DailyReportCard({
  report,
  isAdminOrDirector = false,
  currentUserId = null,
  onManage,
}) {
  const statusInfo = STATUS_MAP[report.status] || {
    label: report.status,
    tone: "neutral",
  };
  const [showActions, setShowActions] = useState(false);
  const sys = report.systemSummary;
  const canEditOwnToday =
    Boolean(currentUserId) &&
    report.userId === currentUserId &&
    report.reportDate === getTodayCairo();
  const canManage = isAdminOrDirector || canEditOwnToday;

  return (
    <Card
      elevation={0}
      sx={{
        border: 1,
        borderColor: "divider",
        borderRadius: 3,
        display: "flex",
        flexDirection: "column",
        height: "100%",
      }}
    >
      <CardContent
        sx={{
          p: 2.25,
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: 1.5,
        }}
      >
        {/* رأس الكارت */}
        <Stack
          direction="row"
          sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 1 }}
        >
          <Box>
            {isAdminOrDirector && (
              <Typography variant="subtitle1" fontWeight={700} color="primary.main">
                {report.employeeName}
              </Typography>
            )}
            <Typography
              variant={isAdminOrDirector ? "body2" : "subtitle1"}
              fontWeight={isAdminOrDirector ? 600 : 700}
            >
              {formatArabicDate(report.reportDate)}
            </Typography>
          </Box>

          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <StatusChip label={statusInfo.label} tone={statusInfo.tone} dot />
            {canManage && (
              <Tooltip
                title={
                  isAdminOrDirector
                    ? "إدارة / تعديل / حذف التقرير"
                    : "إضافة / تعديل بنود اليوم"
                }
              >
                <IconButton size="small" onClick={() => onManage?.(report)}>
                  <EditNoteOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        <Divider />

        {/* نشاط السيستم التلقائي (للقراءة فقط) */}
        {sys && sys.totalActions > 0 && (
          <Box
            sx={{
              p: 1.25,
              borderRadius: 2,
              bgcolor: "action.hover",
              border: 1,
              borderColor: "divider",
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
                mb: 0.75,
              }}
            >
              <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                <AutoAwesomeOutlinedIcon sx={{ fontSize: 16, color: "info.main" }} />
                <Typography variant="caption" fontWeight={700} color="info.main">
                  نشاط السيستم التلقائي ({sys.totalActions} حركة)
                </Typography>
              </Stack>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ fontFamily: "Inter, sans-serif" }}
              >
                {sys.firstAt} – {sys.lastAt}
                {sys.spanHours > 0 ? ` (${sys.spanHours} س)` : ""}
              </Typography>
            </Stack>

            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.5 }}>
              {sys.counts.request_created > 0 && (
                <Chip
                  size="small"
                  color="success"
                  variant="outlined"
                  label={`طلبات جديدة: ${sys.counts.request_created}`}
                />
              )}
              {sys.counts.note_added > 0 && (
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`ملاحظات: ${sys.counts.note_added}`}
                />
              )}
              {sys.counts.stage_changed > 0 && (
                <Chip
                  size="small"
                  color="info"
                  variant="outlined"
                  label={`تغيير مراحل: ${sys.counts.stage_changed}`}
                />
              )}
              {sys.counts.request_details_updated > 0 && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`تعديل تفاصيل: ${sys.counts.request_details_updated}`}
                />
              )}
              {sys.counts.requests_transferred > 0 && (
                <Chip
                  size="small"
                  color="warning"
                  variant="outlined"
                  label={`تحويل: ${sys.counts.requests_transferred}`}
                />
              )}
              {sys.counts.requests_cloned > 0 && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`نسخ: ${sys.counts.requests_cloned}`}
                />
              )}
              {sys.counts.call_clicked > 0 && (
                <Chip
                  size="small"
                  color="primary"
                  variant="outlined"
                  label={`مكالمات: ${sys.counts.call_clicked}`}
                />
              )}
              {sys.counts.whatsapp_clicked > 0 && (
                <Chip
                  size="small"
                  color="success"
                  variant="outlined"
                  label={`واتساب: ${sys.counts.whatsapp_clicked}`}
                />
              )}
            </Stack>

            <Button
              size="small"
              sx={{ mt: 0.5, px: 0.5, minHeight: 0 }}
              endIcon={showActions ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              onClick={() => setShowActions((p) => !p)}
            >
              {showActions ? "إخفاء التفاصيل" : "عرض تفاصيل الحركات"}
            </Button>

            <Collapse in={showActions}>
              <Stack
                spacing={0.5}
                divider={<Divider />}
                sx={{ mt: 0.75, maxHeight: 160, overflowY: "auto" }}
              >
                {sys.actions.map((act, idx) => {
                  const time = String(act.at || "").match(/T(\d{2}:\d{2})/)?.[1] || "";
                  return (
                    <Stack
                      key={idx}
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                      }}
                    >
                      <Typography variant="caption" color="text.primary">
                        {ACTION_LABELS[act.action] || act.action}
                        {act.request_id ? ` #${act.request_id}` : ""}
                        {act.lead_phone ? ` (${act.lead_phone})` : ""}
                        {act.count > 1 ? ` (${act.count})` : ""}
                      </Typography>
                      <Typography
                        variant="caption"
                        color="text.muted"
                        sx={{ fontFamily: "Inter, sans-serif", flexShrink: 0 }}
                      >
                        {time}
                      </Typography>
                    </Stack>
                  );
                })}
              </Stack>
            </Collapse>
          </Box>
        )}

        {/* نقاط التقرير اليومي اليدوية */}
        <Stack spacing={1.25} sx={{ flex: 1 }}>
          {report.items.length === 0 ? (
            <Typography variant="caption" color="text.muted">
              لم تُضف بنود يدوية لهذا اليوم بعد.
            </Typography>
          ) : (
            report.items.map((item, idx) => (
              <Box
                key={idx}
                sx={{
                  p: 1.25,
                  borderRadius: 2,
                  bgcolor: "background.subtle",
                  borderInlineStart: 3,
                  borderColor: "primary.main",
                }}
              >
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.5 }}
                >
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                    <AccessTimeOutlinedIcon sx={{ fontSize: 15, color: "text.secondary" }} />
                    <Typography
                      variant="caption"
                      fontWeight={700}
                      sx={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {item.from} – {item.to}
                    </Typography>
                  </Stack>

                  <Typography variant="caption" fontWeight={700} color="primary.main">
                    {item.hours} نقطة
                  </Typography>
                </Stack>

                {item.activity_name && (
                  <Typography variant="caption" color="secondary.main" fontWeight={700} display="block">
                    {item.activity_name}
                  </Typography>
                )}

                <Typography variant="body2" color="text.primary" sx={{ mt: 0.25 }}>
                  {item.summary}
                </Typography>
              </Box>
            ))
          )}
        </Stack>

        <Divider />

        {/* ذيل الكارت: إجمالي الساعات والنقاط */}
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "primary.light",
            px: 1.5,
            py: 1,
            borderRadius: 2,
          }}
        >
          <Typography variant="body2" fontWeight={700} color="primary.dark">
            إجمالي اليوم
          </Typography>
          <Typography variant="subtitle2" fontWeight={800} color="primary.dark">
            {report.totalPoints} نقطة ({report.totalHours} ساعة)
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
});

export default DailyReportCard;
