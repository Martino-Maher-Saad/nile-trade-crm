import { memo, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";

const DeleteEmployeeDialog = memo(function DeleteEmployeeDialog({
  employee,
  allEmployees = [],
  onClose,
  onConfirm,
  busy = false,
}) {
  const [targetUserId, setTargetUserId] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!employee) return;
    setTargetUserId("");
    setConfirmed(false);
    setError("");
  }, [employee]);

  const targetCandidates = useMemo(() => {
    if (!employee) return [];
    return allEmployees.filter((e) => e.id !== employee.id && e.is_active);
  }, [allEmployees, employee]);

  const handleDelete = async () => {
    setError("");
    if (!targetUserId) {
      return setError("يجب اختيار الموظف البديل لنقل الطلبات والبيانات إليه");
    }
    if (!confirmed) return;

    try {
      await onConfirm({ userId: employee.id, transferToUserId: targetUserId });
      onClose();
    } catch (err) {
      setError(err.message || "تعذر حذف الحساب");
    }
  };

  return (
    <ResponsiveDialog
      open={Boolean(employee)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
    >
      {employee && (
        <>
          <DialogTitle fontWeight={700} color="error.main">
            حذف حساب: {employee.full_name}
          </DialogTitle>

          <DialogContent dividers>
            <Stack spacing={2}>
              {error && <Alert severity="error">{error}</Alert>}

              <Alert severity="warning">
                سيتم نقل جميع الطلبات والمؤسسات والعملاء المرتبطين بهذا الموظف إلى
                الموظف البديل، وسيتم حذف التقارير اليومية الخاصة بهذا الحساب نهائياً.
              </Alert>

              <TextField
                select
                fullWidth
                size="small"
                label="نقل البيانات إلى الموظف *"
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
              >
                {targetCandidates.map((emp) => (
                  <MenuItem key={emp.id} value={emp.id}>
                    {emp.full_name} ({emp.role?.name || "موظف"})
                  </MenuItem>
                ))}
              </TextField>

              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    color="error"
                    checked={confirmed}
                    onChange={(e) => setConfirmed(e.target.checked)}
                  />
                }
                label={
                  <Typography variant="caption" fontWeight={700}>
                    أؤكد رغبتي في نقل البيانات وحذف هذا الحساب نهائياً
                  </Typography>
                }
              />
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button onClick={onClose} color="inherit" disabled={busy}>
              إلغاء
            </Button>
            <Button
              variant="contained"
              color="error"
              disabled={!targetUserId || !confirmed || busy}
              onClick={handleDelete}
            >
              {busy ? "جاري الحذف..." : "تأكيد النقل والحذف"}
            </Button>
          </DialogActions>
        </>
      )}
    </ResponsiveDialog>
  );
});

export default DeleteEmployeeDialog;
