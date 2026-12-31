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
  reminder_set: "تعيين/تعديل تذكير",
  reminder_assigned: "تذكير مُسند إليك",
  reminder_cleared: "إنهاء/إلغاء تذكير",
  excel_imported: "استيراد شيت إكسيل",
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

const roundOne = (n) => Math.round(n * 10) / 10;

function KpiTile({ label, value, color = "text.primary" }) {
  return (
    <Box
      sx={{
        p: 1.25,
        borderRadius: 2,
        border: 1,
        borderColor: "divider",
        bgcolor: "background.paper",
        textAlign: "center",
      }}
    >
      <Typography variant="caption" color="text.secondary" fontWeight={600} display="block">
        {label}
      </Typography>
      <Typography variant="subtitle1" fontWeight={800} color={color}>
        {value}
      </Typography>
    </Box>
  );
}

const DailyReportCard = memo(function DailyReportCard({
  report,
  isAdminOnly = false,
  showEmployeeName = false,
  currentUserId = null,
  onManage,
}) {
  const statusInfo = STATUS_MAP[report.status] || {
    label: report.status,
    tone: "neutral",
  };
  const [showActions, setShowActions] = useState(false);

  const sys = report.systemSummary;
  const totalActions = sys?.totalActions || 0;
  const spanHours = sys?.spanHours || 0;
  const avgMinutesPerAction =
    totalActions > 0 && spanHours > 0
      ? roundOne((spanHours * 60) / totalActions)
      : 0;

  const canEditOwnToday =
    Boolean(currentUserId) &&
    report.userId === currentUserId &&
    report.reportDate === getTodayCairo();
  // التعديل/الحذف لغير اليوم أو لتقارير الغير للأدمن فقط
  const canManage = isAdminOnly || canEditOwnToday;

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
          p: { xs: 2, sm: 2.5 },
          display: "flex",
          flexDirection: "column",
          flex: 1,
          gap: 1.75,
        }}
      >
        {/* رأس الكارت */}
        <Stack
          direction="row"
          sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 1 }}
        >
          <Box>
            {showEmployeeName && (
              <Typography
                variant="h6"
                fontWeight={800}
                color="primary.main"
                dir="ltr"
                style={{ direction: "ltr", textAlign: "left" }}
              >
                {report.employeeName}
              </Typography>
            )}
            <Typography
              variant={showEmployeeName ? "subtitle2" : "h6"}
              fontWeight={700}
              color={showEmployeeName ? "text.secondary" : "text.primary"}
            >
              {formatArabicDate(report.reportDate)}
            </Typography>
          </Box>

          <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
            <StatusChip label={statusInfo.label} tone={statusInfo.tone} dot />
            {canManage && (
              <Tooltip
                title={
                  isAdminOnly
                    ? "إدارة / تعديل / حذف التقرير"
                    : "إضافة / تعديل بنود اليوم"
                }
              >
                <IconButton size="small" onClick={() => onManage?.(report)}>
                  <EditNoteOutlinedIcon />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        {/* شريط مؤشرات الأداء لهذا التقرير (محسوب في المتصفح) */}
        <Box
          sx={{
            display: "grid",
            gridTemplateColumns: {
              xs: "repeat(2, 1fr)",
              sm: "repeat(4, 1fr)",
            },
            gap: 1,
            p: 1.25,
            borderRadius: 2.5,
            bgcolor: "action.hover",
          }}
        >
          <KpiTile
            label="ساعات السيستم"
            value={spanHours > 0 ? `${spanHours} س` : "0 س"}
            color="primary.main"
          />
          <KpiTile
            label="عدد الحركات"
            value={totalActions}
            color="info.main"
          />
          <KpiTile
            label="متوسط الحركة"
            value={avgMinutesPerAction > 0 ? `${avgMinutesPerAction} د` : "—"}
            color="secondary.main"
          />
          <KpiTile
            label="ساعات يدوية"
            value={`${report.totalHours} س`}
            color="success.main"
          />
        </Box>

        <Divider />

        {/* نشاط السيستم التلقائي (منظم وبخط أوضح) */}
        {sys && totalActions > 0 && (
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              bgcolor: "background.subtle",
              border: 1,
              borderColor: "divider",
            }}
          >
            <Stack
              direction="row"
              sx={{
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 0.75,
                mb: 1,
              }}
            >
              <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                <AutoAwesomeOutlinedIcon sx={{ fontSize: 18, color: "info.main" }} />
                <Typography variant="subtitle2" fontWeight={700} color="info.main">
                  نشاط السيستم التلقائي
                </Typography>
              </Stack>
              <Typography
                variant="body2"
                fontWeight={600}
                color="text.secondary"
                sx={{ fontFamily: "Inter, sans-serif" }}
              >
                {sys.firstAt} – {sys.lastAt}
              </Typography>
            </Stack>

            <Stack direction="row" sx={{ flexWrap: "wrap", gap: 0.75 }}>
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
              {sys.counts.reminder_set > 0 && (
                <Chip
                  size="small"
                  color="warning"
                  variant="outlined"
                  label={`تعيين تذكير: ${sys.counts.reminder_set}`}
                />
              )}
              {sys.counts.reminder_assigned > 0 && (
                <Chip
                  size="small"
                  color="info"
                  variant="outlined"
                  label={`تذكير مُسند: ${sys.counts.reminder_assigned}`}
                />
              )}
              {sys.counts.reminder_cleared > 0 && (
                <Chip
                  size="small"
                  variant="outlined"
                  label={`إنهاء تذكير: ${sys.counts.reminder_cleared}`}
                />
              )}
              {sys.counts.excel_imported > 0 && (
                <Chip
                  size="small"
                  color="secondary"
                  variant="outlined"
                  label={`استيراد إكسيل: ${sys.counts.excel_imported}`}
                />
              )}
            </Stack>

            <Button
              size="small"
              sx={{ mt: 1, px: 0.5, fontWeight: 600 }}
              endIcon={showActions ? <ExpandLessIcon /> : <ExpandMoreIcon />}
              onClick={() => setShowActions((p) => !p)}
            >
              {showActions
                ? "إخفاء سجل الحركات"
                : `عرض سجل الحركات (${totalActions})`}
            </Button>

            <Collapse in={showActions}>
              <Stack
                spacing={0.75}
                divider={<Divider />}
                sx={{ mt: 1, maxHeight: 220, overflowY: "auto", pr: 0.5 }}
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
                      <Typography variant="body2" color="text.primary">
                        {ACTION_LABELS[act.action] || act.action}
                        {act.request_id ? ` #${act.request_id}` : ""}
                        {act.lead_phone ? ` (${act.lead_phone})` : ""}
                        {act.count > 1 ? ` (${act.count})` : ""}
                      </Typography>
                      <Typography
                        variant="body2"
                        color="text.secondary"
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
          <Typography variant="subtitle2" fontWeight={700} color="text.secondary">
            البنود اليدوية ({report.items.length})
          </Typography>

          {report.items.length === 0 ? (
            <Typography variant="body2" color="text.muted">
              لم تُضف بنود يدوية لهذا اليوم بعد.
            </Typography>
          ) : (
            report.items.map((item, idx) => (
              <Box
                key={idx}
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  bgcolor: "background.subtle",
                  borderInlineStart: 4,
                  borderColor: "primary.main",
                }}
              >
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.5 }}
                >
                  <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                    <AccessTimeOutlinedIcon sx={{ fontSize: 16, color: "text.secondary" }} />
                    <Typography
                      variant="body2"
                      fontWeight={700}
                      sx={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {item.from} – {item.to}
                    </Typography>
                  </Stack>

                  <Typography variant="body2" fontWeight={700} color="primary.main">
                    {item.hours} نقطة
                  </Typography>
                </Stack>

                {item.activity_name && (
                  <Typography variant="body2" color="secondary.main" fontWeight={700} display="block">
                    {item.activity_name}
                  </Typography>
                )}

                <Typography variant="body1" color="text.primary" sx={{ mt: 0.25 }}>
                  {item.summary}
                </Typography>
              </Box>
            ))
          )}
        </Stack>

        <Divider />

        {/* ذيل الكارت */}
        <Stack
          direction="row"
          sx={{
            alignItems: "center",
            justifyContent: "space-between",
            bgcolor: "primary.light",
            px: 1.75,
            py: 1.15,
            borderRadius: 2,
          }}
        >
          <Typography variant="subtitle2" fontWeight={700} color="primary.dark">
            إجمالي النقاط اليدوية
          </Typography>
          <Typography variant="subtitle1" fontWeight={800} color="primary.dark">
            {report.totalPoints} نقطة ({report.totalHours} ساعة)
          </Typography>
        </Stack>
      </CardContent>
    </Card>
  );
});

export default DailyReportCard;
