import { memo, useMemo, useState } from "react";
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
import AccountTreeOutlinedIcon from "@mui/icons-material/AccountTreeOutlined";
import { useLookups } from "../../../../shared/lookups/useLookups";

const RequestsBulkBar = memo(function RequestsBulkBar({
  selectedIds,
  canTransfer = false,
  canTransferDepartment = false,
  canDelete = false,
  allowedEmployees = null,
  allowedDepartments = null,
  onTransfer,
  onTransferToDepartment,
  onClone,
  onDelete,
  busy = false,
}) {
  const { data: lookups } = useLookups();
  const [actionType, setActionType] = useState(null); // "transfer" | "clone" | "department" | "delete"
  const [targetUserId, setTargetUserId] = useState("");
  const [targetDeptId, setTargetDeptId] = useState("");
  const [error, setError] = useState("");

  const departments = lookups?.departments ?? [];
  const allEmployees = lookups?.employees ?? [];
  const employeeOptions = allowedEmployees ?? allEmployees;
  const transferDeptOptions = allowedDepartments ?? departments;

  const transferEmployeeOptions = useMemo(() => {
    if (!targetDeptId) return employeeOptions;
    const targetNum = Number(targetDeptId);
    const dept = departments.find((d) => Number(d.id) === targetNum);
    return employeeOptions.filter((e) => {
      if (dept?.manager_id && e.id === dept.manager_id) return true;
      const ids = e.department_ids ?? (e.department_id ? [e.department_id] : []);
      return ids.includes(targetNum);
    });
  }, [employeeOptions, departments, targetDeptId]);

  const selectedDept = useMemo(
    () => departments.find((d) => String(d.id) === String(targetDeptId)),
    [departments, targetDeptId],
  );

  const deptManager = useMemo(() => {
    if (!selectedDept?.manager_id) return null;
    return allEmployees.find((e) => e.id === selectedDept.manager_id) || null;
  }, [allEmployees, selectedDept]);

  const deptEmployees = useMemo(() => {
    if (!targetDeptId) return [];
    const targetNum = Number(targetDeptId);
    return allEmployees.filter((e) => {
      const ids = e.department_ids ?? (e.department_id ? [e.department_id] : []);
      return ids.includes(targetNum);
    });
  }, [allEmployees, targetDeptId]);

  if (!selectedIds.length || (!canTransfer && !canTransferDepartment && !canDelete)) {
    return null;
  }

  const closeDialog = () => {
    setActionType(null);
    setTargetUserId("");
    setTargetDeptId("");
    setError("");
  };

  const handleConfirm = async () => {
    setError("");
    try {
      if (actionType === "delete") {
        await onDelete(selectedIds);
      } else if (actionType === "department") {
        if (!targetDeptId) {
          return setError("يرجى اختيار القسم المستهدف");
        }
        await onTransferToDepartment({
          ids: selectedIds,
          departmentId: Number(targetDeptId),
          targetUserId: targetUserId || null,
        });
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

        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 0.75 }}>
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

          {canTransferDepartment && (
            <Button
              size="small"
              variant="outlined"
              color="secondary"
              startIcon={<AccountTreeOutlinedIcon />}
              onClick={() => setActionType("department")}
              disabled={busy}
            >
              نقل لقسم
            </Button>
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
          {actionType === "department" && "نقل الطلبات المحددة إلى قسم"}
          {actionType === "delete" && "تأكيد حذف الطلبات"}
        </DialogTitle>

        <DialogContent dividers>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            {actionType === "delete" ? (
              <Typography variant="body2">
                هل أنت متأكد من حذف {selectedIds.length} طلب نهائياً؟ لا يمكن التراجع عن هذه العملية.
              </Typography>
            ) : actionType === "department" ? (
              <>
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="القسم المستهدف *"
                  value={targetDeptId}
                  onChange={(e) => {
                    setTargetDeptId(e.target.value);
                    setTargetUserId("");
                  }}
                >
                  {departments.map((d) => (
                    <MenuItem key={d.id} value={String(d.id)}>
                      {d.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="توجيه الطلبات إلى"
                  disabled={!targetDeptId}
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                >
                  <MenuItem value="">
                    {deptManager
                      ? `تلقائياً لمدير القسم (${deptManager.full_name})`
                      : "بدون تغيير المسؤول (نقل القسم فقط)"}
                  </MenuItem>
                  {deptEmployees.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </MenuItem>
                  ))}
                </TextField>
              </>
            ) : (
              <>
                {transferDeptOptions.length > 0 && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="تصفية حسب القسم"
                    value={targetDeptId}
                    onChange={(e) => {
                      setTargetDeptId(e.target.value);
                      setTargetUserId("");
                    }}
                  >
                    <MenuItem value="">كل الأقسام المتاحة</MenuItem>
                    {transferDeptOptions.map((d) => (
                      <MenuItem key={d.id} value={String(d.id)}>
                        {d.name_ar}
                      </MenuItem>
                    ))}
                  </TextField>
                )}

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="اختر الموظف *"
                  value={targetUserId}
                  onChange={(e) => setTargetUserId(e.target.value)}
                >
                  {transferEmployeeOptions.map((emp) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </MenuItem>
                  ))}
                </TextField>
              </>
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
