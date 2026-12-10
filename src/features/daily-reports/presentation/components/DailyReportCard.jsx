import { memo } from "react";
import {
  Box,
  Card,
  CardContent,
  Divider,
  IconButton,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import EditNoteOutlinedIcon from "@mui/icons-material/EditNoteOutlined";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import StatusChip from "../../../../shared/components/StatusChip";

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

const DailyReportCard = memo(function DailyReportCard({
  report,
  isAdminOrDirector = false,
  onManage,
}) {
  const statusInfo = STATUS_MAP[report.status] || {
    label: report.status,
    tone: "neutral",
  };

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
            {isAdminOrDirector && (
              <Tooltip title="إدارة / تعديل / حذف التقرير">
                <IconButton size="small" onClick={() => onManage?.(report)}>
                  <EditNoteOutlinedIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            )}
          </Stack>
        </Stack>

        <Divider />

        {/* نقاط التقرير اليومي */}
        <Stack spacing={1.25} sx={{ flex: 1 }}>
          {report.items.map((item, idx) => (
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
          ))}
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
