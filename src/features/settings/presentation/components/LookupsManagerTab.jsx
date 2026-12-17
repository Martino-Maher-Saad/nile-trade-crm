import { memo, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  MenuItem,
  Paper,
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
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { insertLookupRow, updateLookupRow } from "../../data/settingsDataSource";

const LOOKUP_TABLES = [
  { key: "countries", table: "countries", label: "الدول" },
  { key: "governorates", table: "governorates", label: "المحافظات" },
  { key: "centers", table: "centers", label: "المراكز" },
  { key: "requestTypes", table: "request_types", label: "أنواع الطلبات" },
  { key: "requestStages", table: "request_stages", label: "مراحل الطلبات" },
  {
    key: "reportActivityTypes",
    table: "report_activity_types",
    label: "أنشطة التقرير اليومي",
  },
  { key: "departments", table: "departments", label: "الأقسام" },
];

const INITIAL_FORM = {
  name_ar: "",
  code: "",
  prefix: "",
  governorate_id: "",
  request_type_id: "",
  manager_id: "",
  sort_order: 1,
  is_terminal: false,
};

const LookupsManagerTab = memo(function LookupsManagerTab() {
  const queryClient = useQueryClient();
  const { data: lookups } = useLookups();

  const [activeKey, setActiveKey] = useState("governorates");
  const [filterGovId, setFilterGovId] = useState("");
  const [filterTypeId, setFilterTypeId] = useState("");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRow, setEditingRow] = useState(null);
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState("");

  const activeConfig = LOOKUP_TABLES.find((t) => t.key === activeKey);

  const saveMutation = useMutation({
    mutationFn: ({ table, id, payload }) =>
      id ? updateLookupRow(table, id, payload) : insertLookupRow(table, payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lookups"] });
    },
  });

  const govMap = useMemo(
    () => new Map((lookups?.governorates ?? []).map((g) => [g.id, g.name_ar])),
    [lookups?.governorates],
  );

  const typeMap = useMemo(
    () => new Map((lookups?.requestTypes ?? []).map((t) => [t.id, t.name_ar])),
    [lookups?.requestTypes],
  );

  const empMap = useMemo(
    () => new Map((lookups?.employees ?? []).map((e) => [e.id, e.full_name])),
    [lookups?.employees],
  );

  const rows = useMemo(() => {
    const list = lookups?.[activeKey] ?? [];
    if (activeKey === "centers" && filterGovId) {
      return list.filter((c) => c.governorate_id === Number(filterGovId));
    }
    if (activeKey === "requestStages" && filterTypeId) {
      return list.filter((s) => s.request_type_id === Number(filterTypeId));
    }
    return list;
  }, [lookups, activeKey, filterGovId, filterTypeId]);

  const handleOpenAdd = () => {
    setEditingRow(null);
    setError("");
    setForm({
      ...INITIAL_FORM,
      governorate_id: filterGovId || "",
      request_type_id: filterTypeId || "",
    });
    setDialogOpen(true);
  };

  const handleOpenEdit = (row) => {
    setEditingRow(row);
    setError("");
    setForm({
      name_ar: row.name_ar || "",
      code: row.code || "",
      prefix: row.prefix || "",
      governorate_id: row.governorate_id ? String(row.governorate_id) : "",
      request_type_id: row.request_type_id ? String(row.request_type_id) : "",
      manager_id: row.manager_id || "",
      sort_order: row.sort_order ?? 1,
      is_terminal: Boolean(row.is_terminal),
    });
    setDialogOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.name_ar.trim()) return setError("الاسم بالعربية مطلوب");

    const payload = { name_ar: form.name_ar.trim() };

    if (activeKey === "centers") {
      if (!form.governorate_id) return setError("يرجى اختيار المحافظة");
      payload.governorate_id = Number(form.governorate_id);
    } else if (activeKey === "requestTypes") {
      if (!form.code.trim() || !form.prefix.trim()) {
        return setError("الكود والبادئة (Prefix) مطلوبان");
      }
      payload.code = form.code.trim();
      payload.prefix = form.prefix.trim().toUpperCase();
    } else if (activeKey === "requestStages") {
      if (!form.request_type_id || !form.code.trim()) {
        return setError("نوع الطلب والكود مطلوبان");
      }
      payload.request_type_id = Number(form.request_type_id);
      payload.code = form.code.trim();
      payload.sort_order = Number(form.sort_order) || 1;
      payload.is_terminal = Boolean(form.is_terminal);
    } else if (activeKey === "departments") {
      payload.manager_id = form.manager_id || null;
    }

    try {
      await saveMutation.mutateAsync({
        table: activeConfig.table,
        id: editingRow?.id || null,
        payload,
      });
      setDialogOpen(false);
    } catch (err) {
      setError(err.message || "تعذر حفظ البيانات");
    }
  };

  return (
    <Stack spacing={2} sx={{ height: "100%" }}>
      {/* اختيار الجدول + الفلتر + زرار الإضافة */}
      <Paper
        elevation={0}
        sx={{
          p: 1.5,
          border: 1,
          borderColor: "divider",
          borderRadius: 3,
          display: "flex",
          flexWrap: "wrap",
          gap: 1.5,
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 1 }}>
          {LOOKUP_TABLES.map((item) => (
            <Button
              key={item.key}
              size="small"
              variant={activeKey === item.key ? "contained" : "outlined"}
              color={activeKey === item.key ? "primary" : "inherit"}
              onClick={() => setActiveKey(item.key)}
            >
              {item.label}
            </Button>
          ))}
        </Stack>

        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
          {activeKey === "centers" && (
            <TextField
              select
              size="small"
              label="تصفية بالمحافظة"
              value={filterGovId}
              onChange={(e) => setFilterGovId(e.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">كل المحافظات</MenuItem>
              {(lookups?.governorates ?? []).map((g) => (
                <MenuItem key={g.id} value={String(g.id)}>
                  {g.name_ar}
                </MenuItem>
              ))}
            </TextField>
          )}

          {activeKey === "requestStages" && (
            <TextField
              select
              size="small"
              label="تصفية بنوع الطلب"
              value={filterTypeId}
              onChange={(e) => setFilterTypeId(e.target.value)}
              sx={{ minWidth: 180 }}
            >
              <MenuItem value="">كل الأنواع</MenuItem>
              {(lookups?.requestTypes ?? []).map((t) => (
                <MenuItem key={t.id} value={String(t.id)}>
                  {t.name_ar}
                </MenuItem>
              ))}
            </TextField>
          )}

          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            onClick={handleOpenAdd}
            sx={{ height: 40 }}
          >
            إضافة جديد
          </Button>
        </Stack>
      </Paper>

      {/* جدول العرض (إضافة وتعديل فقط بدون حذف) */}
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
              <TableCell sx={{ fontWeight: 700, width: 70 }}>#</TableCell>
              <TableCell sx={{ fontWeight: 700 }}>الاسم</TableCell>
              {activeKey === "centers" && (
                <TableCell sx={{ fontWeight: 700 }}>المحافظة</TableCell>
              )}
              {activeKey === "requestTypes" && (
                <>
                  <TableCell sx={{ fontWeight: 700 }}>الكود</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>البادئة (Prefix)</TableCell>
                </>
              )}
              {activeKey === "requestStages" && (
                <>
                  <TableCell sx={{ fontWeight: 700 }}>نوع الطلب</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>الكود</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>الترتيب</TableCell>
                  <TableCell sx={{ fontWeight: 700 }}>مرحلة إغلاق؟</TableCell>
                </>
              )}
              {activeKey === "departments" && (
                <TableCell sx={{ fontWeight: 700 }}>مدير القسم</TableCell>
              )}
              <TableCell align="center" sx={{ fontWeight: 700, width: 90 }}>
                تعديل
              </TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.id} hover>
                <TableCell>{row.id}</TableCell>
                <TableCell sx={{ fontWeight: 600 }}>{row.name_ar}</TableCell>
                {activeKey === "centers" && (
                  <TableCell>{govMap.get(row.governorate_id) || "—"}</TableCell>
                )}
                {activeKey === "requestTypes" && (
                  <>
                    <TableCell>{row.code}</TableCell>
                    <TableCell>{row.prefix}</TableCell>
                  </>
                )}
                {activeKey === "requestStages" && (
                  <>
                    <TableCell>{typeMap.get(row.request_type_id) || "—"}</TableCell>
                    <TableCell>{row.code}</TableCell>
                    <TableCell>{row.sort_order}</TableCell>
                    <TableCell>{row.is_terminal ? "نعم" : "لا"}</TableCell>
                  </>
                )}
                {activeKey === "departments" && (
                  <TableCell>{empMap.get(row.manager_id) || "—"}</TableCell>
                )}
                <TableCell align="center">
                  <Tooltip title="تعديل">
                    <IconButton size="small" onClick={() => handleOpenEdit(row)}>
                      <EditOutlinedIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      {/* نافذة الإضافة والتعديل */}
      <Dialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={700}>
          {editingRow
            ? `تعديل في ${activeConfig?.label}`
            : `إضافة في ${activeConfig?.label}`}
        </DialogTitle>

        <Box component="form" onSubmit={handleSave}>
          <DialogContent dividers>
            <Stack spacing={1.5}>
              {error && <Alert severity="error">{error}</Alert>}

              {activeKey === "centers" && (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="المحافظة *"
                  value={form.governorate_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, governorate_id: e.target.value }))
                  }
                >
                  {(lookups?.governorates ?? []).map((g) => (
                    <MenuItem key={g.id} value={String(g.id)}>
                      {g.name_ar}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {activeKey === "departments" && (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="مدير القسم (اختياري)"
                  value={form.manager_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, manager_id: e.target.value }))
                  }
                >
                  <MenuItem value="">بدون مدير</MenuItem>
                  {(lookups?.employees ?? []).map((emp) => (
                    <MenuItem key={emp.id} value={emp.id}>
                      {emp.full_name}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              {activeKey === "requestStages" && (
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="نوع الطلب *"
                  value={form.request_type_id}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, request_type_id: e.target.value }))
                  }
                >
                  {(lookups?.requestTypes ?? []).map((t) => (
                    <MenuItem key={t.id} value={String(t.id)}>
                      {t.name_ar}
                    </MenuItem>
                  ))}
                </TextField>
              )}

              <TextField
                fullWidth
                size="small"
                label="الاسم بالعربية *"
                value={form.name_ar}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name_ar: e.target.value }))
                }
              />

              {(activeKey === "requestTypes" || activeKey === "requestStages") && (
                <TextField
                  fullWidth
                  size="small"
                  label="الكود الإنجليزي (code) *"
                  value={form.code}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, code: e.target.value }))
                  }
                />
              )}

              {activeKey === "requestTypes" && (
                <TextField
                  fullWidth
                  size="small"
                  label="البادئة (مثال: SAL) *"
                  value={form.prefix}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, prefix: e.target.value }))
                  }
                />
              )}

              {activeKey === "requestStages" && (
                <>
                  <TextField
                    type="number"
                    fullWidth
                    size="small"
                    label="الترتيب"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, sort_order: e.target.value }))
                    }
                  />
                  <FormControlLabel
                    control={
                      <Checkbox
                        size="small"
                        checked={form.is_terminal}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, is_terminal: e.target.checked }))
                        }
                      />
                    }
                    label={
                      <Typography variant="body2">
                        مرحلة إغلاق نهائية (Terminal)
                      </Typography>
                    }
                  />
                </>
              )}
            </Stack>
          </DialogContent>

          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button
              onClick={() => setDialogOpen(false)}
              color="inherit"
              disabled={saveMutation.isPending}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={saveMutation.isPending}
            >
              {saveMutation.isPending ? "جاري الحفظ..." : "حفظ"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
});

export default LookupsManagerTab;
