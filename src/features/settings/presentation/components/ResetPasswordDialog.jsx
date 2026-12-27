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

const ResetPasswordDialog = memo(function ResetPasswordDialog({
  employee,
  onClose,
  onConfirm,
  saving = false,
}) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!employee) return;
    setPassword("");
    setConfirm("");
    setError("");
  }, [employee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!password || password.length < 6) {
      return setError("كلمة المرور يجب أن لا تقل عن 6 أحرف");
    }
    if (password !== confirm) {
      return setError("كلمتا المرور غير متطابقتين");
    }

    try {
      await onConfirm({ userId: employee.id, newPassword: password, password });
      onClose();
    } catch (err) {
      setError(err.message || "تعذر تغيير كلمة المرور");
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
          <DialogTitle fontWeight={700}>
            تغيير كلمة المرور: {employee.full_name}
          </DialogTitle>

          <Box component="form" onSubmit={handleSubmit}>
            <DialogContent dividers>
              <Stack spacing={1.75}>
                {error && <Alert severity="error">{error}</Alert>}

                <TextField
                  fullWidth
                  size="small"
                  type="password"
                  label="كلمة المرور الجديدة *"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />

                <TextField
                  fullWidth
                  size="small"
                  type="password"
                  label="تأكيد كلمة المرور *"
                  value={confirm}
                  onChange={(e) => setConfirm(e.target.value)}
                />
              </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 2.5, py: 1.5 }}>
              <Button onClick={onClose} color="inherit" disabled={saving}>
                إلغاء
              </Button>
              <Button type="submit" variant="contained" disabled={saving}>
                {saving ? "جاري التحديث..." : "تحديث كلمة المرور"}
              </Button>
            </DialogActions>
          </Box>
        </>
      )}
    </ResponsiveDialog>
  );
});

export default ResetPasswordDialog;
