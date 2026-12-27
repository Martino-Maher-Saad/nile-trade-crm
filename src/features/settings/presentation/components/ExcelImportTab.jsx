import { memo, useMemo, useState } from "react";
import * as XLSX from "xlsx";
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  LinearProgress,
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
  Typography,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import AddIcon from "@mui/icons-material/Add";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { getEmployeeDepartmentIds } from "../../../../shared/lookups/deptEmployeeUtils";
import { useEmployeesAdmin } from "../../hooks/useEmployeesAdmin";
import {
  importExcelRequestsRpc,
  insertLookupRow,
  saveImportAliasesRpc,
} from "../../data/settingsDataSource";
import {
  autoDetectColumns,
  autoMatchByName,
  parseExcelPhones,
} from "../../utils/excelImportUtils";
import EmployeeFormDialog from "./EmployeeFormDialog";

const BATCH_SIZE = 100;

const COLUMN_FIELDS = [
  { key: "phone", label: "عمود رقم التليفون *" },
  { key: "leadName", label: "عمود اسم العميل / الشركة" },
  { key: "primaryRequest", label: "عمود المعدات / الطلب الرئيسي" },
  { key: "address", label: "عمود العنوان" },
  { key: "assignee", label: "عمود المهندس المسؤول" },
  { key: "department", label: "عمود القسم" },
  { key: "note", label: "عمود الملاحظات" },
];

const ExcelImportTab = memo(function ExcelImportTab() {
  const queryClient = useQueryClient();
  const { data: lookups } = useLookups();
  const { roles, createMutation } = useEmployeesAdmin();

  const [fileName, setFileName] = useState("");
  const [rawRows, setRawRows] = useState([]);
  const [headers, setHeaders] = useState([]);
  const [colMap, setColMap] = useState({
    phone: "",
    leadName: "",
    primaryRequest: "",
    address: "",
    assignee: "",
    department: "",
    note: "",
  });

  const [defaults, setDefaults] = useState({
    requestTypeId: "",
    stageId: "",
    countryId: "",
    governorateId: "",
    assigneeId: "",
    departmentId: "",
  });

  const [assigneeMap, setAssigneeMap] = useState({});
  const [departmentMap, setDepartmentMap] = useState({});
  const [showSkipped, setShowSkipped] = useState(false);

  const [empDialogOpen, setEmpDialogOpen] = useState(false);
  const [deptDialogOpen, setDeptDialogOpen] = useState(false);
  const [newDeptName, setNewDeptName] = useState("");
  const [deptError, setDeptError] = useState("");

  const [importing, setImporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const addDeptMutation = useMutation({
    mutationFn: (name_ar) => insertLookupRow("departments", { name_ar }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["lookups"] });
    },
  });

  const employees = lookups?.employees ?? [];
  const departments = lookups?.departments ?? [];

  const defaultRequestTypeId = useMemo(() => {
    const types = lookups?.requestTypes ?? [];
    const sales = types.find((t) => t.code === "sales") || types[0];
    return sales ? String(sales.id) : "1";
  }, [lookups?.requestTypes]);

  const effectiveRequestTypeId = defaults.requestTypeId || defaultRequestTypeId;

  const stagesForType = useMemo(() => {
    const stages = lookups?.requestStages ?? [];
    const filtered = stages.filter(
      (s) => String(s.request_type_id) === String(effectiveRequestTypeId),
    );
    return filtered.length > 0 ? filtered : stages;
  }, [lookups?.requestStages, effectiveRequestTypeId]);

  const isEgypt = useMemo(() => {
    if (!defaults.countryId) return false;
    const country = (lookups?.countries ?? []).find(
      (c) => String(c.id) === String(defaults.countryId),
    );
    return country?.name_ar === "مصر";
  }, [lookups?.countries, defaults.countryId]);

  const uniqueAssignees = useMemo(() => {
    if (!colMap.assignee) return [];
    const set = new Set();
    for (const row of rawRows) {
      const val = String(row[colMap.assignee] ?? "").trim();
      if (val) set.add(val);
    }
    return [...set];
  }, [rawRows, colMap.assignee]);

  const uniqueDepartments = useMemo(() => {
    if (!colMap.department) return [];
    const set = new Set();
    for (const row of rawRows) {
      const val = String(row[colMap.department] ?? "").trim();
      if (val) set.add(val);
    }
    return [...set];
  }, [rawRows, colMap.department]);

  const { validRows, skippedRows } = useMemo(() => {
    const valid = [];
    const skipped = [];

    rawRows.forEach((row, idx) => {
      const rawPhone = colMap.phone ? row[colMap.phone] : "";
      const { primaryPhone, extraPhones } = parseExcelPhones(rawPhone);
      const leadName = colMap.leadName
        ? String(row[colMap.leadName] ?? "").trim()
        : "";
      const address = colMap.address
        ? String(row[colMap.address] ?? "").trim()
        : "";
      const primaryRequest = colMap.primaryRequest
        ? String(row[colMap.primaryRequest] ?? "").trim()
        : "";
      const rawAssignee = colMap.assignee
        ? String(row[colMap.assignee] ?? "").trim()
        : "";
      const rawDept = colMap.department
        ? String(row[colMap.department] ?? "").trim()
        : "";
      const note = colMap.note ? String(row[colMap.note] ?? "").trim() : "";

      if (!primaryPhone) {
        skipped.push({
          rowNumber: idx + 2,
          leadName: leadName || "—",
          rawPhone: String(rawPhone ?? "").trim() || "فارغ",
          primaryRequest: primaryRequest || "—",
        });
        return;
      }

      const rowAssigneeId = rawAssignee ? assigneeMap[rawAssignee] || "" : "";
      const rowDeptId = rawDept ? departmentMap[rawDept] || "" : "";

      let finalAssignee = defaults.assigneeId || "";
      let finalDept = defaults.departmentId || "";

      if (rowAssigneeId && rowDeptId) {
        const emp = employees.find((e) => e.id === rowAssigneeId);
        const empDeptIds = getEmployeeDepartmentIds(emp, departments);
        finalAssignee = rowAssigneeId;
        finalDept = empDeptIds.includes(Number(rowDeptId)) ? rowDeptId : "";
      } else if (rowDeptId && !rowAssigneeId) {
        const deptObj = departments.find(
          (d) => String(d.id) === String(rowDeptId),
        );
        finalDept = rowDeptId;
        finalAssignee = deptObj?.manager_id || defaults.assigneeId || "";
      } else if (rowAssigneeId && !rowDeptId) {
        const emp = employees.find((e) => e.id === rowAssigneeId);
        const empDeptIds = getEmployeeDepartmentIds(emp, departments);
        finalAssignee = rowAssigneeId;
        finalDept =
          empDeptIds.length === 1
            ? String(empDeptIds[0])
            : defaults.departmentId || "";
      }

      valid.push({
        lead_phone: primaryPhone,
        extra_phones: extraPhones,
        lead_name: leadName || "غير موجود",
        address: address || null,
        primary_request: primaryRequest || null,
        assigned_to: finalAssignee || null,
        department_id: finalDept ? Number(finalDept) : null,
        note: note || null,
      });
    });

    return { validRows: valid, skippedRows: skipped };
  }, [rawRows, colMap, assigneeMap, departmentMap, defaults, employees, departments]);

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError("");
    setResult(null);
    setProgress(0);

    try {
      const buffer = await file.arrayBuffer();
      const workbook = XLSX.read(buffer, { type: "array" });
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]];
      const rows = XLSX.utils.sheet_to_json(firstSheet, {
        defval: "",
        raw: false,
      });

      if (!rows.length) {
        return setError("الملف فارغ ولا يحتوي على بيانات");
      }

      const detectedHeaders = Object.keys(rows[0]);
      const detectedMap = autoDetectColumns(detectedHeaders);

      const initialAssignees = {};
      if (detectedMap.assignee) {
        for (const r of rows) {
          const val = String(r[detectedMap.assignee] ?? "").trim();
          if (val && !(val in initialAssignees)) {
            initialAssignees[val] = autoMatchByName(val, employees, "full_name");
          }
        }
      }

      const initialDepts = {};
      if (detectedMap.department) {
        for (const r of rows) {
          const val = String(r[detectedMap.department] ?? "").trim();
          if (val && !(val in initialDepts)) {
            initialDepts[val] = autoMatchByName(val, departments, "name_ar");
          }
        }
      }

      setFileName(file.name);
      setHeaders(detectedHeaders);
      setRawRows(rows);
      setColMap(detectedMap);
      setAssigneeMap(initialAssignees);
      setDepartmentMap(initialDepts);
    } catch (err) {
      setError(err?.message || "تعذر قراءة ملف الإكسيل");
    } finally {
      e.target.value = "";
    }
  };

  const handleCreateDept = async (e) => {
    e.preventDefault();
    setDeptError("");
    if (!newDeptName.trim()) return setDeptError("اسم القسم مطلوب");
    try {
      await addDeptMutation.mutateAsync(newDeptName.trim());
      setNewDeptName("");
      setDeptDialogOpen(false);
    } catch (err) {
      setDeptError(err?.message || "تعذر إضافة القسم");
    }
  };

  const handleImport = async () => {
    setError("");
    setResult(null);

    if (!defaults.stageId) {
      return setError("يرجى اختيار المرحلة الافتراضية أولاً");
    }
    if (!defaults.assigneeId) {
      return setError("يرجى اختيار الموظف الافتراضي أولاً");
    }
    if (!colMap.phone) {
      return setError("يرجى تحديد عمود رقم التليفون");
    }

    const unmappedAssignees = uniqueAssignees.filter(
      (rawName) => !assigneeMap[rawName],
    );
    if (unmappedAssignees.length > 0) {
      return setError(
        `يوجد أسماء موظفين غير مربوطة (${unmappedAssignees.length}): ${unmappedAssignees.slice(0, 5).join("، ")} — يرجى ربطها يدوياً أولاً`,
      );
    }

    const unmappedDepartments = uniqueDepartments.filter(
      (rawName) => !departmentMap[rawName],
    );
    if (unmappedDepartments.length > 0) {
      return setError(
        `يوجد أسماء أقسام غير مربوطة (${unmappedDepartments.length}): ${unmappedDepartments.slice(0, 5).join("، ")} — يرجى ربطها يدوياً أولاً`,
      );
    }

    if (validRows.length === 0) {
      return setError("لا توجد صفوف صالحة تحتوي على رقم تليفون للاستيراد");
    }

    setImporting(true);
    setProgress(0);
    let totalInserted = 0;
    let totalSkipped = skippedRows.length;

    try {
      // حفظ أي أسماء بديلة (aliases) جديدة ربطها المستخدم يدوياً للموظفين والأقسام
      const newEmployeeAliases = uniqueAssignees
        .filter((rawName) => {
          const mappedId = assigneeMap[rawName];
          if (!mappedId) return false;
          const alreadyKnown = autoMatchByName(rawName, employees, "full_name");
          return !alreadyKnown;
        })
        .map((rawName) => ({
          id: assigneeMap[rawName],
          alias: rawName,
        }));

      const newDepartmentAliases = uniqueDepartments
        .filter((rawDept) => {
          const mappedId = departmentMap[rawDept];
          if (!mappedId) return false;
          const alreadyKnown = autoMatchByName(rawDept, departments, "name_ar");
          return !alreadyKnown;
        })
        .map((rawDept) => ({
          id: Number(departmentMap[rawDept]),
          alias: rawDept,
        }));

      if (newEmployeeAliases.length > 0 || newDepartmentAliases.length > 0) {
        await saveImportAliasesRpc({
          employeeAliases: newEmployeeAliases,
          departmentAliases: newDepartmentAliases,
        });
        queryClient.invalidateQueries({ queryKey: ["lookups"] });
      }

      for (let i = 0; i < validRows.length; i += BATCH_SIZE) {
        const batch = validRows.slice(i, i + BATCH_SIZE);
        const res = await importExcelRequestsRpc({
          rows: batch,
          requestTypeId: Number(effectiveRequestTypeId),
          stageId: Number(defaults.stageId),
          countryId: defaults.countryId ? Number(defaults.countryId) : null,
          governorateId:
            isEgypt && defaults.governorateId
              ? Number(defaults.governorateId)
              : null,
        });
        totalInserted += res?.inserted || 0;
        totalSkipped += res?.skipped || 0;
        setProgress(
          Math.min(100, Math.round(((i + batch.length) / validRows.length) * 100)),
        );
      }

      queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
      setResult({ inserted: totalInserted, skipped: totalSkipped });
    } catch (err) {
      setError(err?.message || "حدث خطأ أثناء استيراد البيانات");
    } finally {
      setImporting(false);
    }
  };

  return (
    <Stack spacing={2} sx={{ pb: 4 }}>
      {/* 1. رفع الملف */}
      <Paper
        elevation={0}
        sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
      >
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={1.5}
          sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={700}>
              استيراد طلبات من ملف إكسيل (.xlsx / .xls / .csv)
            </Typography>
            <Typography variant="caption" color="text.secondary">
              يتم تنظيف أرقام التليفون تلقائياً، وتخطي الصفوف بدون رقم بعد مراجعتها.
            </Typography>
          </Box>

          <Button
            component="label"
            variant="contained"
            startIcon={<UploadFileIcon />}
            disabled={importing}
          >
            {fileName ? "تغيير الملف" : "اختيار ملف إكسيل"}
            <input
              type="file"
              hidden
              accept=".xlsx,.xls,.csv"
              onChange={handleFileChange}
            />
          </Button>
        </Stack>

        {fileName && (
          <Stack direction="row" spacing={1} sx={{ mt: 1.5, flexWrap: "wrap", gap: 1 }}>
            <Chip label={`الملف: ${fileName}`} color="primary" variant="outlined" />
            <Chip label={`إجمالي الصفوف: ${rawRows.length}`} />
            <Chip label={`صالح للاستيراد: ${validRows.length}`} color="success" />
            {skippedRows.length > 0 && (
              <Chip
                icon={<WarningAmberIcon />}
                label={`بدون رقم (سيتم تخطيها): ${skippedRows.length}`}
                color="warning"
                onClick={() => setShowSkipped((p) => !p)}
              />
            )}
          </Stack>
        )}
      </Paper>

      {error && <Alert severity="error">{error}</Alert>}
      {result && (
        <Alert severity="success">
          تم استيراد <strong>{result.inserted}</strong> طلب بنجاح
          {result.skipped > 0 ? `، وتم تخطي ${result.skipped} صف بدون رقم تليفون.` : "."}
        </Alert>
      )}

      {rawRows.length > 0 && (
        <>
          {/* مراجعة الصفوف بدون رقم */}
          {skippedRows.length > 0 && (
            <Paper
              elevation={0}
              sx={{ p: 2, border: 1, borderColor: "warning.main", borderRadius: 3 }}
            >
              <Stack
                direction="row"
                sx={{ alignItems: "center", justifyContent: "space-between" }}
              >
                <Typography variant="subtitle2" fontWeight={700} color="warning.dark">
                  تنبيه: يوجد {skippedRows.length} صف بدون رقم تليفون صحيح وسيتم تجاهلهم
                </Typography>
                <Button size="small" onClick={() => setShowSkipped((p) => !p)}>
                  {showSkipped ? "إخفاء التفاصيل" : "مراجعة الصفوف"}
                </Button>
              </Stack>

              <Collapse in={showSkipped}>
                <TableContainer sx={{ maxHeight: 220, mt: 1.5 }}>
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell>صف #</TableCell>
                        <TableCell>الاسم</TableCell>
                        <TableCell>القيمة في عمود الرقم</TableCell>
                        <TableCell>المعدات المطلوبة</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {skippedRows.slice(0, 50).map((r) => (
                        <TableRow key={r.rowNumber}>
                          <TableCell>{r.rowNumber}</TableCell>
                          <TableCell>{r.leadName}</TableCell>
                          <TableCell>{r.rawPhone}</TableCell>
                          <TableCell>{r.primaryRequest}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Collapse>
            </Paper>
          )}

          {/* 2. مطابقة الأعمدة */}
          <Paper
            elevation={0}
            sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
          >
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              1. مطابقة أعمدة الإكسيل
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(4, 1fr)",
                },
                gap: 1.5,
              }}
            >
              {COLUMN_FIELDS.map((field) => (
                <TextField
                  key={field.key}
                  select
                  fullWidth
                  size="small"
                  label={field.label}
                  value={colMap[field.key]}
                  onChange={(e) =>
                    setColMap((p) => ({ ...p, [field.key]: e.target.value }))
                  }
                >
                  <MenuItem value="">— غير محدد —</MenuItem>
                  {headers.map((h) => (
                    <MenuItem key={h} value={h}>
                      {h}
                    </MenuItem>
                  ))}
                </TextField>
              ))}
            </Box>
          </Paper>

          {/* 3. القيم الافتراضية */}
          <Paper
            elevation={0}
            sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
          >
            <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
              2. القيم الافتراضية للطلبات المستوردة
            </Typography>
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: {
                  xs: "1fr",
                  sm: "repeat(2, 1fr)",
                  md: "repeat(3, 1fr)",
                },
                gap: 1.5,
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="المرحلة الافتراضية *"
                value={defaults.stageId}
                onChange={(e) =>
                  setDefaults((p) => ({ ...p, stageId: e.target.value }))
                }
              >
                {stagesForType.map((s) => (
                  <MenuItem key={s.id} value={String(s.id)}>
                    {s.name_ar}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="الدولة الافتراضية (اختياري)"
                value={defaults.countryId}
                onChange={(e) =>
                  setDefaults((p) => ({
                    ...p,
                    countryId: e.target.value,
                    governorateId: "",
                  }))
                }
              >
                <MenuItem value="">فارغة (تُحدد لاحقاً)</MenuItem>
                {(lookups?.countries ?? []).map((c) => (
                  <MenuItem key={c.id} value={String(c.id)}>
                    {c.name_ar}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="المحافظة الافتراضية (اختياري)"
                disabled={!isEgypt}
                value={isEgypt ? defaults.governorateId : ""}
                onChange={(e) =>
                  setDefaults((p) => ({ ...p, governorateId: e.target.value }))
                }
              >
                <MenuItem value="">فارغة (تُحدد لاحقاً)</MenuItem>
                {(lookups?.governorates ?? []).map((g) => (
                  <MenuItem key={g.id} value={String(g.id)}>
                    {g.name_ar}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="الموظف الافتراضي *"
                value={defaults.assigneeId}
                onChange={(e) =>
                  setDefaults((p) => ({ ...p, assigneeId: e.target.value }))
                }
              >
                <MenuItem value="">— اختر موظفاً —</MenuItem>
                {employees.map((emp) => (
                  <MenuItem key={emp.id} value={emp.id}>
                    {emp.full_name}
                  </MenuItem>
                ))}
              </TextField>

              <TextField
                select
                fullWidth
                size="small"
                label="القسم الافتراضي (اختياري)"
                value={defaults.departmentId}
                onChange={(e) =>
                  setDefaults((p) => ({ ...p, departmentId: e.target.value }))
                }
              >
                <MenuItem value="">بدون قسم (NULL)</MenuItem>
                <MenuItem value="">— اختر قسماً —</MenuItem>
                {departments.map((d) => (
                  <MenuItem key={d.id} value={String(d.id)}>
                    {d.name_ar}
                  </MenuItem>
                ))}
              </TextField>
            </Box>
          </Paper>

          {/* 4. ربط المهندسين والأقسام */}
          {(uniqueAssignees.length > 0 || uniqueDepartments.length > 0) && (
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", md: "repeat(2, 1fr)" },
                gap: 2,
              }}
            >
              {uniqueAssignees.length > 0 && (
                <Paper
                  elevation={0}
                  sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
                >
                  <Stack
                    direction="row"
                    sx={{
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700}>
                      3. ربط المهندسين ({uniqueAssignees.length})
                    </Typography>
                    <Button
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => setEmpDialogOpen(true)}
                    >
                      إضافة موظف
                    </Button>
                  </Stack>

                  <Stack spacing={1.25}>
                    {uniqueAssignees.map((rawName) => (
                      <Stack
                        key={rawName}
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                      >
                        <Typography variant="body2" sx={{ minWidth: 130 }} noWrap>
                          {rawName}
                        </Typography>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          value={assigneeMap[rawName] ?? ""}
                          onChange={(e) =>
                            setAssigneeMap((p) => ({
                              ...p,
                              [rawName]: e.target.value,
                            }))
                          }
                        >
                          <MenuItem value="">استخدام الافتراضي</MenuItem>
                          {employees.map((emp) => (
                            <MenuItem key={emp.id} value={emp.id}>
                              {emp.full_name}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Stack>
                    ))}
                  </Stack>
                </Paper>
              )}

              {uniqueDepartments.length > 0 && (
                <Paper
                  elevation={0}
                  sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
                >
                  <Stack
                    direction="row"
                    sx={{
                      alignItems: "center",
                      justifyContent: "space-between",
                      mb: 1.5,
                    }}
                  >
                    <Typography variant="subtitle2" fontWeight={700}>
                      4. ربط الأقسام ({uniqueDepartments.length})
                    </Typography>
                    <Button
                      size="small"
                      startIcon={<AddIcon />}
                      onClick={() => setDeptDialogOpen(true)}
                    >
                      إضافة قسم
                    </Button>
                  </Stack>

                  <Stack spacing={1.25}>
                    {uniqueDepartments.map((rawDept) => (
                      <Stack
                        key={rawDept}
                        direction="row"
                        spacing={1}
                        sx={{ alignItems: "center" }}
                      >
                        <Typography variant="body2" sx={{ minWidth: 130 }} noWrap>
                          {rawDept}
                        </Typography>
                        <TextField
                          select
                          fullWidth
                          size="small"
                          value={departmentMap[rawDept] ?? ""}
                          onChange={(e) =>
                            setDepartmentMap((p) => ({
                              ...p,
                              [rawDept]: e.target.value,
                            }))
                          }
                        >
                          <MenuItem value="">استخدام الافتراضي</MenuItem>
                          {departments.map((d) => (
                            <MenuItem key={d.id} value={String(d.id)}>
                              {d.name_ar}
                            </MenuItem>
                          ))}
                        </TextField>
                      </Stack>
                    ))}
                  </Stack>
                </Paper>
              )}
            </Box>
          )}

          {/* 5. معاينة وزر البدء */}
          <Paper
            elevation={0}
            sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 3 }}
          >
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={1.5}
              sx={{ alignItems: { sm: "center" }, justifyContent: "space-between" }}
            >
              <Typography variant="subtitle2" fontWeight={700}>
                معاينة أول 10 صفوف صالحة (من أصل {validRows.length})
              </Typography>

              <Button
                variant="contained"
                color="success"
                startIcon={<PlayArrowIcon />}
                disabled={importing || validRows.length === 0}
                onClick={handleImport}
              >
                {importing
                  ? `جاري الاستيراد (${progress}%)...`
                  : `بدء استيراد ${validRows.length} طلب`}
              </Button>
            </Stack>

            {importing && (
              <LinearProgress
                variant="determinate"
                value={progress}
                sx={{ mt: 1.5, borderRadius: 1 }}
              />
            )}

            <Divider sx={{ my: 1.5 }} />

            <TableContainer sx={{ maxHeight: 300 }}>
              <Table size="small" stickyHeader>
                <TableHead>
                  <TableRow>
                    <TableCell>العميل</TableCell>
                    <TableCell>الرقم الأساسي</TableCell>
                    <TableCell>أرقام إضافية</TableCell>
                    <TableCell>الطلب الرئيسي</TableCell>
                    <TableCell>العنوان</TableCell>
                    <TableCell>الملاحظات</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {validRows.slice(0, 10).map((r, idx) => (
                    <TableRow key={idx}>
                      <TableCell>{r.lead_name}</TableCell>
                      <TableCell sx={{ fontFamily: "Inter, sans-serif" }}>
                        {r.lead_phone}
                      </TableCell>
                      <TableCell sx={{ fontFamily: "Inter, sans-serif" }}>
                        {r.extra_phones.join(" / ") || "—"}
                      </TableCell>
                      <TableCell>{r.primary_request || "—"}</TableCell>
                      <TableCell>{r.address || "—"}</TableCell>
                      <TableCell>{r.note || "—"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </>
      )}

      {/* إضافة موظف سريع */}
      <EmployeeFormDialog
        open={empDialogOpen}
        roles={roles}
        departments={departments}
        onClose={() => setEmpDialogOpen(false)}
        onSave={(payload) => createMutation.mutateAsync(payload)}
        saving={createMutation.isPending}
      />

      {/* إضافة قسم سريع */}
      <Dialog
        open={deptDialogOpen}
        onClose={() => setDeptDialogOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle fontWeight={700}>إضافة قسم جديد</DialogTitle>
        <Box component="form" onSubmit={handleCreateDept}>
          <DialogContent dividers>
            <Stack spacing={1.5}>
              {deptError && <Alert severity="error">{deptError}</Alert>}
              <TextField
                fullWidth
                size="small"
                label="اسم القسم *"
                value={newDeptName}
                onChange={(e) => setNewDeptName(e.target.value)}
              />
            </Stack>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5 }}>
            <Button
              onClick={() => setDeptDialogOpen(false)}
              color="inherit"
              disabled={addDeptMutation.isPending}
            >
              إلغاء
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={addDeptMutation.isPending}
            >
              {addDeptMutation.isPending ? "جاري الحفظ..." : "إضافة"}
            </Button>
          </DialogActions>
        </Box>
      </Dialog>
    </Stack>
  );
});

export default ExcelImportTab;
