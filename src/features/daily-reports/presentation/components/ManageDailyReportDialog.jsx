import { memo, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  Stack,
  Typography,
} from "@mui/material";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import ReportItemsEditor, {
  validateReportItems,
} from "./ReportItemsEditor";

const ManageDailyReportDialog = memo(function ManageDailyReportDialog({
  report,
  canDelete = true,
  onClose,
  onUpdate,
  onDelete,
  busy = false,
}) {
  const [items, setItems] = useState([]);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteChecked, setDeleteChecked] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!report) return;
    setItems(
      report.items?.length
        ? report.items
        : [
            {
              from: "09:00",
              to: "10:00",
              activity_type_id: "",
              activity_name: "",
              summary: "",
            },
          ],
    );
    setShowDeleteConfirm(false);
    setDeleteChecked(false);
    setError("");
  }, [report]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!report) return;
    setError("");

    const validationError = validateReportItems(items);
    if (validationError) return setError(validationError);

    const cleanItems = items.map((item) => ({
      from: item.from,
      to: item.to,
      activity_type_id: Number(item.activity_type_id),
      activity_name: item.activity_name,
      summary: item.summary.trim(),
    }));

    try {
      await onUpdate({
        reportDate: report.reportDate,
        userId: report.userId,
        items: cleanItems,
      });
      onClose();
    } catch (err) {
      setError(err.message || "تعذر تعديل التقرير");
    }
  };

  const handleConfirmDelete = async () => {
    if (!report || !deleteChecked) return;
    setError("");
    try {
      await onDelete({
        reportDate: report.reportDate,
        userId: report.userId,
      });
      onClose();
    } catch (err) {
      setError(err.message || "تعذر حذف التقرير");
    }
  };

  return (
    <ResponsiveDialog
      open={Boolean(report)}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      {report && (
        <>
          <DialogTitle fontWeight={700}>
            إدارة تقرير: {report.employeeName} ({report.reportDate})
          </DialogTitle>

          <Box component="form" onSubmit={handleSave}>
            <DialogContent dividers>
              <Stack spacing={2.5}>
                {error && <Alert severity="error">{error}</Alert>}

                <ReportItemsEditor items={items} onChange={setItems} />

                {canDelete && (
                  <>
                    <Divider />

                    {/* منطقة الحذف المحمية بخطوات تأكيد */}
                    <Box
                      sx={{
                        p: 2,
                        border: 1,
                        borderColor: "error.light",
                        borderRadius: 2,
                        bgcolor: "statuses.error.bg",
                      }}
                    >
                      {!showDeleteConfirm ? (
                        <Stack
                          direction="row"
                          sx={{ alignItems: "center", justifyContent: "space-between" }}
                        >
                          <Typography variant="body2" fontWeight={600} color="error.main">
                            حذف التقرير نهائياً
                          </Typography>
                          <Button
                            size="small"
                            color="error"
                            variant="outlined"
                            startIcon={<DeleteOutlinedIcon />}
                            onClick={() => setShowDeleteConfirm(true)}
                          >
                            فتح خيار الحذف
                          </Button>
                        </Stack>
                      ) : (
                        <Stack spacing={1}>
                          <Typography variant="body2" fontWeight={700} color="error.main">
                            تأكيد الحذف النهائي لتقرير {report.employeeName} بتاريخ {report.reportDate}
                          </Typography>
                          <FormControlLabel
                            control={
                              <Checkbox
                                size="small"
                                color="error"
                                checked={deleteChecked}
                                onChange={(e) => setDeleteChecked(e.target.checked)}
                              />
                            }
                            label={
                              <Typography variant="caption" fontWeight={600}>
                                أؤكد رغبتي في حذف هذا التقرير نهائياً ولا يمكن استرجاعه
                              </Typography>
                            }
                          />
                          <Box>
                            <Button
                              size="small"
                              color="error"
                              variant="contained"
                              disabled={!deleteChecked || busy}
                              startIcon={<DeleteOutlinedIcon />}
                              onClick={handleConfirmDelete}
                            >
                              تأكيد حذف التقرير
                            </Button>
                          </Box>
                        </Stack>
                      )}
                    </Box>
                  </>
                )}
              </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 3, py: 1.5 }}>
              <Button onClick={onClose} color="inherit" disabled={busy}>
                إغلاق
              </Button>
              <Button
                type="submit"
                variant="contained"
                disabled={busy}
                startIcon={<SaveOutlinedIcon />}
              >
                {busy ? "جاري الحفظ..." : "حفظ التعديلات"}
              </Button>
            </DialogActions>
          </Box>
        </>
      )}
    </ResponsiveDialog>
  );
});

export default ManageDailyReportDialog;
