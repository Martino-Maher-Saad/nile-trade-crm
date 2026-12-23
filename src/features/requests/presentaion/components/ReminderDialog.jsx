import { memo, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";
import { setRequestReminder } from "../../data/requestsRepo";

const toDateTimeLocal = (value) => {
  if (!value) {
    const d = new Date(Date.now() + 1000 * 60 * 60);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
  return String(value).slice(0, 16);
};

const ReminderDialog = memo(function ReminderDialog({
  request,
  canAssignOthers = false,
  employeeOptions = [],
  onClose,
}) {
  const queryClient = useQueryClient();
  const [remindAt, setRemindAt] = useState("");
  const [note, setNote] = useState("");
  const [targetUserId, setTargetUserId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!request) return;
    setRemindAt(toDateTimeLocal(request.reminderAt));
    setNote(request.reminderNote || "");
    setTargetUserId(request.assignedTo || "");
    setError("");
  }, [request]);

  const mutation = useMutation({
    mutationFn: setRequestReminder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
      queryClient.invalidateQueries({ queryKey: ["reminders"] });
      onClose();
    },
    onError: (err) => {
      setError(err.message || "تعذر حفظ التذكير");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!request) return;
    setError("");
    if (!remindAt) return setError("يرجى اختيار تاريخ ووقت التذكير");

    mutation.mutate({
      requestId: request.id,
      remindAt: `${remindAt}:00`,
      note: note.trim() || null,
      targetUserId: canAssignOthers ? targetUserId || null : null,
    });
  };

  const handleClear = () => {
    if (!request) return;
    mutation.mutate({
      requestId: request.id,
      remindAt: null,
      note: null,
    });
  };

  return (
    <ResponsiveDialog
      open={Boolean(request)}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
    >
      {request && (
        <>
          <DialogTitle
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1,
              fontWeight: 700,
            }}
          >
            <NotificationsActiveOutlinedIcon color="warning" />
            تذكير للطلب {request.code || `#${request.id}`}
          </DialogTitle>

          <Box component="form" onSubmit={handleSubmit}>
            <DialogContent dividers>
              <Stack spacing={1.75}>
                {error && <Alert severity="error">{error}</Alert>}

                <TextField
                  type="datetime-local"
                  fullWidth
                  size="small"
                  label="موعد التذكير *"
                  value={remindAt}
                  onChange={(e) => setRemindAt(e.target.value)}
                  slotProps={{ inputLabel: { shrink: true } }}
                />

                {canAssignOthers && employeeOptions.length > 0 && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="تعيين التذكير للموظف"
                    value={targetUserId}
                    onChange={(e) => setTargetUserId(e.target.value)}
                  >
                    {employeeOptions.map((emp) => (
                      <MenuItem key={emp.id} value={emp.id}>
                        {emp.full_name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}

                <TextField
                  fullWidth
                  size="small"
                  multiline
                  maxRows={2}
                  label="سبب التذكير / ملاحظة (اختياري)"
                  placeholder="مثال: متابعة عرض السعر..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </Stack>
            </DialogContent>

            <DialogActions sx={{ px: 2.5, py: 1.5, justifyContent: "space-between" }}>
              <Box>
                {request.reminderAt && (
                  <Button
                    color="error"
                    size="small"
                    disabled={mutation.isPending}
                    onClick={handleClear}
                  >
                    إلغاء التذكير
                  </Button>
                )}
              </Box>
              <Stack direction="row" spacing={1}>
                <Button onClick={onClose} color="inherit" disabled={mutation.isPending}>
                  إغلاق
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={mutation.isPending}
                >
                  {mutation.isPending ? "جاري الحفظ..." : "حفظ التذكير"}
                </Button>
              </Stack>
            </DialogActions>
          </Box>
        </>
      )}
    </ResponsiveDialog>
  );
});

export default ReminderDialog;
