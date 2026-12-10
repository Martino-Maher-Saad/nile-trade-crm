import { memo, useState } from "react";
import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import DriveFileMoveOutlinedIcon from "@mui/icons-material/DriveFileMoveOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import { useLookups } from "../../../../shared/lookups/useLookups";

const RequestsBulkBar = memo(function RequestsBulkBar({
  selectedIds,
  canTransfer = false,
  canDelete = false,
  onTransfer,
  onClone,
  onDelete,
  busy = false,
}) {
  const { data: lookups } = useLookups();
  const [actionType, setActionType] = useState(null); // "transfer" | "clone" | "delete"
  const [targetUserId, setTargetUserId] = useState("");
  const [error, setError] = useState("");

  if (!selectedIds.length || (!canTransfer && !canDelete)) return null;

  const closeDialog = () => {
    setActionType(null);
    setTargetUserId("");
    setError("");
  };

  const handleConfirm = async () => {
    setError("");
    try {
      if (actionType === "delete") {
        await onDelete(selectedIds);
      } else {
        if (!targetUserId) {
          return setError("يرجى اختيار الموظف الهدف");
        }
        if (actionType === "transfer") {
          await onTransfer({ ids: selectedIds, targetUserId });
        } else if (actionType === "clone") {
          await onClone({ ids: selectedIds, targetUserId });
        }
      }
      closeDialog();
    } catch (err) {
      setError(err.message || "تعذر تنفيذ العملية");
    }
  };

  return (
    <>
      <Paper
        elevation={0}
        sx={{
          px: 2,
          py: 1,
          border: 1,
          borderColor: "primary.main",
          bgcolor: "primary.light",
          borderRadius: 2.5,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography variant="body2" fontWeight={700} color="primary.dark">
          تم تحديد {selectedIds.length} طلب
        </Typography>

        <Stack direction="row" spacing={1}>
          {canTransfer && (
            <>
              <Button
                size="small"
                variant="contained"
                startIcon={<DriveFileMoveOutlinedIcon />}
                onClick={() => setActionType("transfer")}
                disabled={busy}
              >
                نقل لموظف
              </Button>
              <Button
                size="small"
                variant="outlined"
                startIcon={<ContentCopyOutlinedIcon />}
                onClick={() => setActionType("clone")}
                disabled={busy}
              >
                نسخ لموظف
              </Button>
            </>
          )}

          {canDelete && (
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<DeleteOutlinedIcon />}
              onClick={() => setActionType("delete")}
              disabled={busy}
            >
              حذف المحدد
            </Button>
          )}
        </Stack>
      </Paper>

      <Dialog open={Boolean(actionType)} onClose={closeDialog} maxWidth="xs" fullWidth>
        <DialogTitle fontWeight={700}>
          {actionType === "transfer" && "نقل الطلبات المحددة"}
          {actionType === "clone" && "نسخ الطلبات المحددة"}
          {actionType === "delete" && "تأكيد حذف الطلبات"}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            {actionType === "delete" ? (
              <Typography variant="body2">
                هل أنت متأكد من حذف {selectedIds.length} طلب نهائياً؟ لا يمكن التراجع عن هذه العملية.
              </Typography>
            ) : (
              <TextField
                select
                fullWidth
                size="small"
                label="اختر الموظف"
                value={targetUserId}
                onChange={(e) => setTargetUserId(e.target.value)}
              >
                {(lookups?.employees ?? []).map((emp) => (
                  <MenuItem key={emp.id} value={emp.id}>
                    {emp.full_name}
                  </MenuItem>
                ))}
              </TextField>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5 }}>
          <Button onClick={closeDialog} color="inherit" disabled={busy}>
            إلغاء
          </Button>
          <Button
            variant="contained"
            color={actionType === "delete" ? "error" : "primary"}
            onClick={handleConfirm}
            disabled={busy}
          >
            {busy ? "جاري التنفيذ..." : "تأكيد"}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
});

export default RequestsBulkBar;
