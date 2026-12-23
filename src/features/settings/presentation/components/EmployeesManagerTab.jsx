import { memo, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RefreshIcon from "@mui/icons-material/Refresh";
import SearchIcon from "@mui/icons-material/Search";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import LockResetOutlinedIcon from "@mui/icons-material/LockResetOutlined";
import DeleteOutlinedIcon from "@mui/icons-material/DeleteOutlined";
import BlockOutlinedIcon from "@mui/icons-material/BlockOutlined";
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import { useAuth } from "../../../auth/context/AuthContext";
import { useIsMobile } from "../../../../shared/hooks/useIsMobile";
import { useLookups } from "../../../../shared/lookups/useLookups";
import StatusChip from "../../../../shared/components/StatusChip";
import { useEmployeesAdmin } from "../../hooks/useEmployeesAdmin";
import EmployeeFormDialog from "./EmployeeFormDialog";
import ResetPasswordDialog from "./ResetPasswordDialog";
import DeleteEmployeeDialog from "./DeleteEmployeeDialog";

const EmployeesManagerTab = memo(function EmployeesManagerTab() {
  const isMobile = useIsMobile();
  const { user: currentUser } = useAuth();
  const { data: lookups } = useLookups();
  const {
    employees,
    isLoading,
    isFetching,
    error,
    refetch,
    roles,
    createMutation,
    updateMutation,
    resetPasswordMutation,
    deleteMutation,
  } = useEmployeesAdmin();

  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [passwordTarget, setPasswordTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const deptMap = useMemo(
    () => new Map((lookups?.departments ?? []).map((d) => [d.id, d.name_ar])),
    [lookups?.departments],
  );

  const getDeptNames = (emp) => {
    const ids =
      emp.department_ids?.length > 0
        ? emp.department_ids
        : emp.department?.id
          ? [emp.department.id]
          : [];
    return ids.map((id) => deptMap.get(id)).filter(Boolean);
  };

  const filteredEmployees = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter(
      (e) =>
        e.full_name?.toLowerCase().includes(q) ||
        e.email?.toLowerCase().includes(q) ||
        e.phone?.includes(q) ||
        getDeptNames(e).some((name) => name.toLowerCase().includes(q)),
    );
  }, [employees, search, deptMap]);

  const handleOpenAdd = () => {
    setEditingEmployee(null);
    setFormOpen(true);
  };

  const handleOpenEdit = (emp) => {
    setEditingEmployee(emp);
    setFormOpen(true);
  };

  const handleSaveEmployee = async (payload, isEdit) => {
    if (isEdit) {
      await updateMutation.mutateAsync(payload);
    } else {
      await createMutation.mutateAsync(payload);
    }
  };

  const handleQuickToggleActive = async (emp) => {
    const ids =
      emp.department_ids?.length > 0
        ? emp.department_ids
        : emp.department?.id
          ? [emp.department.id]
          : [];
    await updateMutation.mutateAsync({
      userId: emp.id,
      fullName: emp.full_name,
      phone: emp.phone || "",
      roleId: emp.role?.id,
      departmentIds: ids,
      departmentId: ids[0] ?? null,
      isActive: !emp.is_active,
    });
  };

  const renderActions = (emp) => {
    const isSelf = emp.id === currentUser?.id;
    return (
      <Stack direction="row" spacing={0.5} sx={{ justifyContent: "center" }}>
        <Tooltip title="تعديل البيانات والدور">
          <IconButton size="small" onClick={() => handleOpenEdit(emp)}>
            <EditOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        <Tooltip title="تغيير كلمة المرور">
          <IconButton
            size="small"
            color="primary"
            onClick={() => setPasswordTarget(emp)}
          >
            <LockResetOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>

        {!isSelf && (
          <>
            <Tooltip title={emp.is_active ? "تعطيل الحساب" : "تفعيل الحساب"}>
              <IconButton
                size="small"
                color={emp.is_active ? "warning" : "success"}
                disabled={updateMutation.isPending}
                onClick={() => handleQuickToggleActive(emp)}
              >
                {emp.is_active ? (
                  <BlockOutlinedIcon fontSize="small" />
                ) : (
                  <CheckCircleOutlinedIcon fontSize="small" />
                )}
              </IconButton>
            </Tooltip>

            <Tooltip title="نقل البيانات وحذف الحساب">
              <IconButton
                size="small"
                color="error"
                onClick={() => setDeleteTarget(emp)}
              >
                <DeleteOutlinedIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          </>
        )}
      </Stack>
    );
  };

  return (
    <Stack spacing={1.5} sx={{ height: isMobile ? "auto" : "100%" }}>
      {/* الشريط العلوي */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          display: "flex",
          flexWrap: "wrap",
          gap: 1.25,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <TextField
          size="small"
          placeholder="بحث بالاسم أو الإيميل أو التليفون..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          sx={{ flexGrow: 1, minWidth: { xs: "100%", sm: 260 }, maxWidth: { sm: 360 } }}
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            },
          }}
        />

        <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
          <Typography variant="caption" color="text.secondary" fontWeight={700}>
            الموظفون: {filteredEmployees.length}
          </Typography>

          <Tooltip title="تحديث">
            <span>
              <IconButton
                size="small"
                onClick={() => refetch()}
                disabled={isFetching}
                sx={{ border: 1, borderColor: "divider", borderRadius: 1.5 }}
              >
                <RefreshIcon fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>

          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            sx={{ height: 40 }}
          >
            إضافة موظف
          </Button>
        </Stack>
      </Paper>

      {/* العرض: كروت للموبايل أو جدول للكمبيوتر */}
      {error && (
        <Alert severity="error">
          {error.message || "تعذر تحميل بيانات الموظفين"}
        </Alert>
      )}
      {isLoading ? (
        <Stack spacing={1.25}>
          {[1, 2, 3].map((n) => (
            <Skeleton key={n} variant="rounded" height={64} />
          ))}
        </Stack>
      ) : isMobile ? (
        <Stack spacing={1.25}>
          {filteredEmployees.map((emp) => (
            <Card
              key={emp.id}
              elevation={0}
              sx={{ flexShrink: 0, border: 1, borderColor: "divider", borderRadius: 2.5 }}
            >
              <CardContent sx={{ p: 1.75, "&:last-child": { pb: 1.75 } }}>
                <Stack spacing={1}>
                  <Stack
                    direction="row"
                    sx={{ alignItems: "center", justifyContent: "space-between" }}
                  >
                    <Typography variant="subtitle1" fontWeight={700}>
                      {emp.full_name}
                    </Typography>
                    <StatusChip
                      label={emp.is_active ? "نشط" : "معطل"}
                      tone={emp.is_active ? "success" : "error"}
                      dot
                    />
                  </Stack>

                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      display="block"
                      sx={{ fontFamily: "Inter, sans-serif" }}
                    >
                      {emp.email}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {emp.role?.name || "—"}
                      {getDeptNames(emp).length > 0
                        ? ` • ${getDeptNames(emp).join("، ")}`
                        : ""}
                      {emp.phone ? ` • ${emp.phone}` : ""}
                    </Typography>
                  </Box>

                  <Divider />
                  {renderActions(emp)}
                </Stack>
              </CardContent>
            </Card>
          ))}
        </Stack>
      ) : (
        <TableContainer
          component={Paper}
          elevation={0}
          sx={{
            flex: 1,
            minHeight: 0,
            border: 1,
            borderColor: "divider",
            borderRadius: 3,
          }}
        >
          <Table size="small" stickyHeader>
            <TableHead>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>الاسم</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>البريد الإلكتروني</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>التليفون</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>الدور</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>القسم</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>الحالة</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700 }}>
                  إجراءات
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredEmployees.map((emp) => (
                <TableRow key={emp.id} hover>
                  <TableCell sx={{ fontWeight: 600 }}>{emp.full_name}</TableCell>
                  <TableCell sx={{ fontFamily: "Inter, sans-serif" }}>
                    {emp.email || "—"}
                  </TableCell>
                  <TableCell sx={{ fontFamily: "Inter, sans-serif" }}>
                    {emp.phone || "—"}
                  </TableCell>
                  <TableCell>{emp.role?.name || "—"}</TableCell>
                  <TableCell>
                    {getDeptNames(emp).length > 0
                      ? getDeptNames(emp).join("، ")
                      : "—"}
                  </TableCell>
                  <TableCell>
                    <StatusChip
                      label={emp.is_active ? "نشط" : "معطل"}
                      tone={emp.is_active ? "success" : "error"}
                      dot
                    />
                  </TableCell>
                  <TableCell align="center">{renderActions(emp)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}

      <EmployeeFormDialog
        open={formOpen}
        editingEmployee={editingEmployee}
        roles={roles}
        departments={lookups?.departments ?? []}
        isSelf={editingEmployee?.id === currentUser?.id}
        onClose={() => setFormOpen(false)}
        onSave={handleSaveEmployee}
        saving={createMutation.isPending || updateMutation.isPending}
      />

      <ResetPasswordDialog
        employee={passwordTarget}
        onClose={() => setPasswordTarget(null)}
        onConfirm={resetPasswordMutation.mutateAsync}
        saving={resetPasswordMutation.isPending}
      />

      <DeleteEmployeeDialog
        employee={deleteTarget}
        allEmployees={employees}
        onClose={() => setDeleteTarget(null)}
        onConfirm={deleteMutation.mutateAsync}
        busy={deleteMutation.isPending}
      />
    </Stack>
  );
});

export default EmployeesManagerTab;
