import { memo, useEffect, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";

const INITIAL_FORM = {
  fullName: "",
  email: "",
  password: "",
  phone: "",
  roleId: "",
  departmentIds: [],
  isActive: true,
};

const EmployeeFormDialog = memo(function EmployeeFormDialog({
  open,
  editingEmployee = null,
  roles = [],
  departments = [],
  isSelf = false,
  onClose,
  onSave,
  saving = false,
}) {
  const isEdit = Boolean(editingEmployee);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    if (editingEmployee) {
      setForm({
        fullName: editingEmployee.full_name || "",
        email: editingEmployee.email || "",
        password: "",
        phone: editingEmployee.phone || "",
        roleId: editingEmployee.role?.id ? String(editingEmployee.role.id) : "",
        departmentIds:
          editingEmployee.department_ids?.length > 0
            ? editingEmployee.department_ids.map(String)
            : editingEmployee.department?.id
              ? [String(editingEmployee.department.id)]
              : [],
        isActive: Boolean(editingEmployee.is_active),
      });
    } else {
      setForm(INITIAL_FORM);
    }
  }, [open, editingEmployee]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim()) return setError("اسم الموظف مطلوب");
    if (!form.roleId) return setError("يرجى اختيار الدور");

    if (!isEdit) {
      if (!form.email.trim()) return setError("البريد الإلكتروني مطلوب");
      if (!form.password || form.password.length < 6) {
        return setError("كلمة المرور يجب أن لا تقل عن 6 أحرف");
      }
    }

    try {
      await onSave(
        {
          userId: editingEmployee?.id,
          fullName: form.fullName.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone,
          roleId: Number(form.roleId),
          departmentIds: form.departmentIds.map(Number),
          departmentId: form.departmentIds.length
            ? Number(form.departmentIds[0])
            : null,
          isActive: form.isActive,
        },
        isEdit,
      );
      onClose();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء حفظ البيانات");
    }
  };

  return (
    <ResponsiveDialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle fontWeight={700}>
        {isEdit ? `تعديل حساب: ${editingEmployee.full_name}` : "إضافة موظف جديد"}
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={1.75}>
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              fullWidth
              size="small"
              label="الاسم بالكامل *"
              value={form.fullName}
              onChange={(e) =>
                setForm((p) => ({ ...p, fullName: e.target.value }))
              }
            />

            <TextField
              fullWidth
              size="small"
              type="email"
              label="البريد الإلكتروني *"
              disabled={isEdit}
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />

            {!isEdit && (
              <TextField
                fullWidth
                size="small"
                type="password"
                label="كلمة المرور (6 أحرف على الأقل) *"
                value={form.password}
                onChange={(e) =>
                  setForm((p) => ({ ...p, password: e.target.value }))
                }
              />
            )}

            <TextField
              fullWidth
              size="small"
              label="رقم التليفون (اختياري)"
              value={form.phone}
              slotProps={{ htmlInput: { inputMode: "numeric" } }}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  phone: sanitizeDigitsOnly(e.target.value),
                }))
              }
            />

            <TextField
              select
              fullWidth
              size="small"
              label="الدور والصلاحية *"
              value={form.roleId}
              onChange={(e) => setForm((p) => ({ ...p, roleId: e.target.value }))}
            >
              {roles.map((r) => (
                <MenuItem key={r.id} value={String(r.id)}>
                  {r.name}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="الأقسام (يمكن اختيار أكثر من قسم)"
              value={form.departmentIds}
              onChange={(e) => {
                const value = e.target.value;
                setForm((p) => ({
                  ...p,
                  departmentIds: Array.isArray(value) ? value : [value],
                }));
              }}
              slotProps={{
                select: {
                  multiple: true,
                  renderValue: (selected) =>
                    selected.length === 0
                      ? "بدون قسم"
                      : departments
                          .filter((d) => selected.includes(String(d.id)))
                          .map((d) => d.name_ar)
                          .join("، "),
                },
              }}
            >
              {departments.map((d) => (
                <MenuItem key={d.id} value={String(d.id)}>
                  <Checkbox
                    size="small"
                    checked={form.departmentIds.includes(String(d.id))}
                  />
                  {d.name_ar}
                </MenuItem>
              ))}
            </TextField>

            {isEdit && !isSelf && (
              <FormControlLabel
                control={
                  <Checkbox
                    size="small"
                    checked={form.isActive}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isActive: e.target.checked }))
                    }
                  />
                }
                label="الحساب نشط (مسموح له بالدخول)"
              />
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            إلغاء
          </Button>
          <Button type="submit" variant="contained" disabled={saving}>
            {saving ? "جاري الحفظ..." : isEdit ? "حفظ التعديلات" : "إنشاء الحساب"}
          </Button>
        </DialogActions>
      </Box>
    </ResponsiveDialog>
  );
});

export default EmployeeFormDialog;
