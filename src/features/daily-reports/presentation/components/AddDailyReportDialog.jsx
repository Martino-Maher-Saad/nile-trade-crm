import { memo, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  TextField,
} from "@mui/material";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";
import { useAuth } from "../../../auth/context/AuthContext";
import ReportItemsEditor, {
  createEmptyReportItem,
  validateReportItems,
} from "./ReportItemsEditor";

const getTodayDateStr = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: "Africa/Cairo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

const AddDailyReportDialog = memo(function AddDailyReportDialog({
  open,
  onClose,
  onSubmit,
  submitting = false,
}) {
  const { user } = useAuth();
  const isAdmin = user?.roleCode === "admin";
  const [reportDate, setReportDate] = useState(getTodayDateStr);
  const [items, setItems] = useState([createEmptyReportItem()]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setReportDate(getTodayDateStr());
    setItems([createEmptyReportItem()]);
    setError("");
  }, [open]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!reportDate) return setError("يرجى اختيار تاريخ التقرير");
    if (!isAdmin && reportDate !== getTodayDateStr()) {
      return setError("يمكن إضافة تقرير لليوم الحالي فقط بتوقيت القاهرة");
    }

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
      await onSubmit({
        reportDate,
        userId: user?.id,
        items: cleanItems,
      });
      onClose();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء إرسال التقرير");
    }
  };

  return (
    <ResponsiveDialog
      open={open}
      onClose={onClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle fontWeight={700}>إضافة تقرير يومي</DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            <Alert severity="info">
              {isAdmin
                ? "يمكنك كأدمن إضافة تقرير لأي تاريخ. لا يُقبل تكرار تقرير يدوي لنفس اليوم."
                : "يمكن إضافة تقرير يدوي لليوم الحالي فقط بتوقيت القاهرة."}
            </Alert>

            <TextField
              type="date"
              size="small"
              label="تاريخ التقرير *"
              value={reportDate}
              disabled={!isAdmin}
              onChange={(e) => setReportDate(e.target.value)}
              slotProps={{ inputLabel: { shrink: true } }}
              sx={{ maxWidth: 240 }}
            />

            <ReportItemsEditor items={items} onChange={setItems} />
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={onClose} color="inherit" disabled={submitting}>
            إلغاء
          </Button>
          <Button type="submit" variant="contained" disabled={submitting}>
            {submitting ? "جاري الإرسال..." : "إرسال التقرير"}
          </Button>
        </DialogActions>
      </Box>
    </ResponsiveDialog>
  );
});

export default AddDailyReportDialog;
