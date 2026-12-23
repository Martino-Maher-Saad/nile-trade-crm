import { memo } from "react";
import {
  Box,
  Button,
  Chip,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import AccessTimeOutlinedIcon from "@mui/icons-material/AccessTimeOutlined";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";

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

const DayReportDetailDialog = memo(function DayReportDetailDialog({
  day,
  onClose,
}) {
  return (
    <ResponsiveDialog
      open={Boolean(day)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      {day && (
        <>
          <DialogTitle fontWeight={700}>
            تقرير {day.employeeName} — {day.reportDate}
          </DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              {/* نشاط السيستم التلقائي */}
              <Paper
                elevation={0}
                sx={{ p: 1.75, border: 1, borderColor: "divider", borderRadius: 2.5 }}
              >
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}
                >
                  <Stack direction="row" spacing={0.75} sx={{ alignItems: "center" }}>
                    <AutoAwesomeOutlinedIcon fontSize="small" color="info" />
                    <Typography variant="subtitle2" fontWeight={700} color="info.main">
                      نشاط السيستم التلقائي ({day.sys.totalActions} حركة)
                    </Typography>
                  </Stack>
                  {day.sys.firstAt && (
                    <Typography variant="caption" color="text.secondary">
                      {day.sys.firstAt} – {day.sys.lastAt} ({day.sys.spanHours} س)
                    </Typography>
                  )}
                </Stack>

                {day.sys.totalActions === 0 ? (
                  <Typography variant="caption" color="text.muted">
                    لا توجد حركات مسجلة من السيستم في هذا اليوم.
                  </Typography>
                ) : (
                  <Stack spacing={0.75} divider={<Divider />}>
                    {day.sys.actions.map((act, idx) => {
                      const time =
                        String(act.at || "").match(/T(\d{2}:\d{2})/)?.[1] || "";
                      return (
                        <Stack
                          key={idx}
                          direction="row"
                          sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
                        >
                          <Typography variant="body2">
                            {ACTION_LABELS[act.action] || act.action}
                            {act.request_id ? ` #${act.request_id}` : ""}
                            {act.lead_phone ? ` (${act.lead_phone})` : ""}
                            {act.count > 1 ? ` (${act.count} طلب)` : ""}
                          </Typography>
                          <Chip
                            size="small"
                            label={time || "—"}
                            sx={{ fontFamily: "Inter, sans-serif" }}
                          />
                        </Stack>
                      );
                    })}
                  </Stack>
                )}
              </Paper>

              {/* البنود اليدوية */}
              <Paper
                elevation={0}
                sx={{ p: 1.75, border: 1, borderColor: "divider", borderRadius: 2.5 }}
              >
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}
                >
                  <Typography variant="subtitle2" fontWeight={700}>
                    البنود اليدوية ({day.manualItemsCount})
                  </Typography>
                  <Typography variant="caption" fontWeight={700} color="primary.main">
                    الإجمالي: {day.manualHours} ساعة
                  </Typography>
                </Stack>

                {day.items.length === 0 ? (
                  <Typography variant="caption" color="text.muted">
                    لم تُضف بنود يدوية في هذا اليوم.
                  </Typography>
                ) : (
                  <Stack spacing={1}>
                    {day.items.map((item, idx) => (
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
                          sx={{ alignItems: "center", justifyContent: "space-between", mb: 0.25 }}
                        >
                          <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
                            <AccessTimeOutlinedIcon sx={{ fontSize: 15, color: "text.secondary" }} />
                            <Typography variant="caption" fontWeight={700}>
                              {item.from} – {item.to}
                            </Typography>
                          </Stack>
                          <Typography variant="caption" fontWeight={700} color="primary.main">
                            {item.hours} ساعة
                          </Typography>
                        </Stack>
                        {item.activity_name && (
                          <Typography variant="caption" color="secondary.main" fontWeight={700} display="block">
                            {item.activity_name}
                          </Typography>
                        )}
                        <Typography variant="body2">{item.summary}</Typography>
                      </Box>
                    ))}
                  </Stack>
                )}
              </Paper>
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={onClose} variant="contained">
              إغلاق
            </Button>
          </DialogActions>
        </>
      )}
    </ResponsiveDialog>
  );
});

export default DayReportDetailDialog;
