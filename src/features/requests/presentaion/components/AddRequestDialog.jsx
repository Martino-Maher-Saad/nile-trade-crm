import { memo, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";
import { useLookups } from "../../../../shared/lookups/useLookups";
import {
  filterDepartmentsByEmployee,
  filterEmployeesByDepartment,
  getEmployeeDepartmentIds,
} from "../../../../shared/lookups/deptEmployeeUtils";
import { useAuth } from "../../../auth/context/AuthContext";
import {
  checkDuplicateRequests,
  checkLeadByPhone,
} from "../../data/requestsRepo";
import ExtraPhonesInput from "./ExtraPhonesInput";

const UNKNOWN_LOCATION = "__unknown__";

const INITIAL_FORM = {
  leadPhone: "",
  leadName: "",
  roleInOrg: "",
  whatsappPhone: "",
  extraPhones: [],
  requestTypeId: "",
  stageId: "",
  countryId: "",
  governorateId: "",
  centerId: "",
  address: "",
  locationUrl: "",
  primaryRequest: "",
  secondaryRequest: "",
  assignedTo: "",
  departmentId: "",
  sourceId: "",
};

const AddRequestDialog = memo(function AddRequestDialog({
  open,
  onClose,
  onSubmit,
  submitting = false,
}) {
  const { user, can } = useAuth();
  const { data: lookups } = useLookups();
  const canAssignOthers = can("requests.transfer");

  const [form, setForm] = useState(INITIAL_FORM);
  const [leadStatus, setLeadStatus] = useState("idle"); // idle | checking | existing | new
  const [existingPrevNames, setExistingPrevNames] = useState([]);
  const [deptManuallySet, setDeptManuallySet] = useState(false);
  const [checkingDupes, setCheckingDupes] = useState(false);
  const [duplicateMatches, setDuplicateMatches] = useState([]);
  const [error, setError] = useState("");

  const effectiveAssignedTo = canAssignOthers
    ? form.assignedTo || user?.id
    : user?.id;

  const effectiveAssignee = useMemo(
    () => (lookups?.employees ?? []).find((e) => e.id === effectiveAssignedTo),
    [lookups?.employees, effectiveAssignedTo],
  );

  const assigneeDeptIds = useMemo(
    () => getEmployeeDepartmentIds(effectiveAssignee, lookups?.departments ?? []),
    [effectiveAssignee, lookups?.departments],
  );

  const deptOptions = useMemo(
    () =>
      filterDepartmentsByEmployee(
        lookups?.departments ?? [],
        lookups?.employees ?? [],
        effectiveAssignedTo,
        deptManuallySet ? form.departmentId : null,
      ),
    [
      lookups?.departments,
      lookups?.employees,
      effectiveAssignedTo,
      deptManuallySet,
      form.departmentId,
    ],
  );

  const empOptions = useMemo(
    () =>
      filterEmployeesByDepartment(
        lookups?.employees ?? [],
        lookups?.departments ?? [],
        deptManuallySet ? form.departmentId : null,
        effectiveAssignedTo,
      ),
    [
      lookups?.employees,
      lookups?.departments,
      deptManuallySet,
      form.departmentId,
      effectiveAssignedTo,
    ],
  );

  const effectiveDepartmentId = deptManuallySet
    ? form.departmentId
    : assigneeDeptIds.length === 1
      ? String(assigneeDeptIds[0])
      : "";

  const effectiveCountryId = form.countryId || "";
  const isEgypt = useMemo(() => {
    const selected = (lookups?.countries ?? []).find(
      (c) => String(c.id) === String(effectiveCountryId),
    );
    return selected?.name_ar === "مصر";
  }, [lookups?.countries, effectiveCountryId]);

  const defaultRequestTypeId = useMemo(() => {
    const types = lookups?.requestTypes ?? [];
    const sales = types.find((t) => t.code === "sales") || types[0];
    return sales ? String(sales.id) : "1";
  }, [lookups?.requestTypes]);

  const effectiveRequestTypeId = form.requestTypeId || defaultRequestTypeId;

  const defaultSourceId = "";

  const effectiveSourceId = form.sourceId || defaultSourceId;

  const stagesForType = useMemo(() => {
    const stages = lookups?.requestStages ?? [];
    const filtered = stages.filter(
      (s) => String(s.request_type_id) === String(effectiveRequestTypeId),
    );
    return filtered.length > 0 ? filtered : stages;
  }, [lookups?.requestStages, effectiveRequestTypeId]);

  const hasRealGov =
    isEgypt && form.governorateId && form.governorateId !== UNKNOWN_LOCATION;

  const centersForGov = useMemo(() => {
    if (!hasRealGov) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(form.governorateId),
    );
  }, [lookups?.centers, hasRealGov, form.governorateId]);

  const handleClose = () => {
    setForm(INITIAL_FORM);
    setLeadStatus("idle");
    setExistingPrevNames([]);
    setDeptManuallySet(false);
    setDuplicateMatches([]);
    setCheckingDupes(false);
    setError("");
    onClose();
  };

  const handleCheckPhone = async () => {
    const cleanPhone = form.leadPhone.trim();
    if (!cleanPhone) return;

    setError("");
    setLeadStatus("checking");
    try {
      const existing = await checkLeadByPhone(cleanPhone);
      if (existing) {
        setLeadStatus("existing");
        setExistingPrevNames(
          Array.isArray(existing.previous_names) ? existing.previous_names : [],
        );
        setForm((prev) => ({
          ...prev,
          leadName: existing.full_name || "",
          roleInOrg: existing.role_in_org || "",
          whatsappPhone: existing.whatsapp_phone || "",
          extraPhones: existing.extra_phones || [],
        }));
      } else {
        setLeadStatus("new");
        setExistingPrevNames([]);
        setForm((prev) => ({
          ...prev,
          leadName: "",
          roleInOrg: "",
          whatsappPhone: "",
          extraPhones: [],
        }));
      }
    } catch (err) {
      setLeadStatus("idle");
      setError(err.message || "تعذر فحص رقم العميل");
    }
  };

  const handleChange = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "leadPhone") {
        setLeadStatus("idle");
        setExistingPrevNames([]);
      }
      if (key === "whatsappPhone") {
        const cleanWa = sanitizeDigitsOnly(value);
        if (cleanWa) {
          next.extraPhones = (prev.extraPhones || []).filter(
            (p) => sanitizeDigitsOnly(p) !== cleanWa,
          );
        }
      }
      if (key === "requestTypeId") {
        const firstStage = (lookups?.requestStages ?? []).find(
          (s) => s.request_type_id === Number(value),
        );
        next.stageId = firstStage ? String(firstStage.id) : "";
      }
      if (key === "countryId") {
        next.governorateId = "";
        next.centerId = "";
      }
      if (key === "governorateId") {
        next.centerId = "";
      }
      return next;
    });
  };

  const performSave = async () => {
    setError("");
    try {
      const cleanPrimary = sanitizeDigitsOnly(form.leadPhone);
      const cleanWa = sanitizeDigitsOnly(form.whatsappPhone);
      const cleanExtras = [
        ...new Set(
          (form.extraPhones || [])
            .map(sanitizeDigitsOnly)
            .filter((p) => p && p !== cleanPrimary && p !== cleanWa),
        ),
      ];

      await onSubmit({
        leadPhone: cleanPrimary,
        leadName: form.leadName.trim() || null,
        roleInOrg: form.roleInOrg.trim() || null,
        whatsappPhone: cleanWa || null,
        extraPhones: cleanExtras,
        requestTypeId: Number(effectiveRequestTypeId),
        stageId: Number(form.stageId),
        countryId: Number(effectiveCountryId),
        governorateId:
          hasRealGov ? Number(form.governorateId) : null,
        centerId:
          hasRealGov && form.centerId && form.centerId !== UNKNOWN_LOCATION
            ? Number(form.centerId)
            : null,
        organizationId: null,
        address: form.address.trim() || null,
        locationUrl: form.locationUrl.trim() || null,
        primaryRequest: form.primaryRequest.trim(),
        secondaryRequest: form.secondaryRequest.trim() || null,
        assignedTo: effectiveAssignedTo,
        departmentId: effectiveDepartmentId
          ? Number(effectiveDepartmentId)
          : null,
        sourceId: effectiveSourceId ? Number(effectiveSourceId) : null,
      });
      handleClose();
    } catch (err) {
      setDuplicateMatches([]);
      setError(err.message || "حدث خطأ أثناء حفظ الطلب");
    }
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.leadPhone.trim()) return setError("رقم تليفون العميل مطلوب");
    if (leadStatus === "idle") {
      await handleCheckPhone();
      return;
    }
    if ((leadStatus === "new" || leadStatus === "existing") && !form.leadName.trim()) {
      return setError("اسم العميل مطلوب");
    }
    if (!form.stageId) {
      return setError("يرجى اختيار المرحلة");
    }
    if (!effectiveCountryId) {
      return setError("يرجى اختيار الدولة");
    }
    if (isEgypt && !form.governorateId) {
      return setError("يرجى اختيار المحافظة (أو «غير محدد» لو لسه غير معروفة)");
    }
    if (hasRealGov && !form.centerId) {
      return setError("يرجى اختيار المركز (أو «غير محدد» لو لسه غير معروف)");
    }
    if (!effectiveSourceId) {
      return setError("يرجى اختيار مصدر الطلب");
    }
    if (!form.primaryRequest.trim()) {
      return setError("الطلب الرئيسي مطلوب");
    }
    if (assigneeDeptIds.length !== 1 && !effectiveDepartmentId) {
      return setError("يرجى اختيار القسم لهذا الطلب");
    }

    // فحص تلقائي قبل الحفظ عن أي طلب سابق لنفس العميل عند نفس الموظف
    if (leadStatus === "existing") {
      setCheckingDupes(true);
      try {
        const dupes = await checkDuplicateRequests(
          {
            leadPhone: form.leadPhone.trim(),
            assignedTo: effectiveAssignedTo,
          },
          lookups,
        );
        if (dupes.length > 0) {
          setDuplicateMatches(dupes);
          return;
        }
      } catch (err) {
        return setError(err.message || "تعذر التحقق من الطلبات السابقة");
      } finally {
        setCheckingDupes(false);
      }
    }

    await performSave();
  };

  return (
    <ResponsiveDialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle fontWeight={700}>إضافة طلب جديد</DialogTitle>

      <Box component="form" onSubmit={handleFormSubmit}>
        <DialogContent dividers>
          <Stack spacing={2.5}>
            {error && <Alert severity="error">{error}</Alert>}

            {/* 1. بيانات العميل */}
            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
                1. بيانات العميل
              </Typography>
              <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                <TextField
                  fullWidth
                  size="small"
                  label="رقم تليفون العميل *"
                  placeholder="01xxxxxxxxx"
                  value={form.leadPhone}
                  slotProps={{ htmlInput: { inputMode: "numeric" } }}
                  onChange={(e) =>
                    handleChange("leadPhone", sanitizeDigitsOnly(e.target.value))
                  }
                  onBlur={() => {
                    if (form.leadPhone.trim() && leadStatus === "idle") {
                      handleCheckPhone();
                    }
                  }}
                />
                <Button
                  variant="outlined"
                  onClick={handleCheckPhone}
                  disabled={!form.leadPhone.trim() || leadStatus === "checking"}
                  startIcon={
                    leadStatus === "checking" ? (
                      <CircularProgress size={16} />
                    ) : (
                      <SearchIcon />
                    )
                  }
                  sx={{ minWidth: 150, height: 40 }}
                >
                  فحص الرقم
                </Button>
              </Stack>

              {leadStatus === "existing" && (
                <Alert severity="success" sx={{ mt: 1.5 }}>
                  العميل مسجل مسبقاً — يمكنك مراجعة بياناته أو تعديلها/استكمالها هنا قبل الحفظ.
                </Alert>
              )}
              {leadStatus === "new" && (
                <Alert severity="info" sx={{ mt: 1.5 }}>
                  عميل جديد — يرجى إدخال اسمه (الوظيفة والواتساب والأرقام الإضافية اختيارية).
                </Alert>
              )}

              {(leadStatus === "existing" || leadStatus === "new") && (
                <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                  <Box
                    sx={{
                      display: "grid",
                      gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                      gap: 1.5,
                    }}
                  >
                    <Box>
                      <TextField
                        fullWidth
                        size="small"
                        label="اسم العميل *"
                        value={form.leadName}
                        onChange={(e) => handleChange("leadName", e.target.value)}
                      />
                      {existingPrevNames.length > 0 && (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                          sx={{ display: "block", mt: 0.35 }}
                        >
                          أسماء سابقة:{" "}
                          {existingPrevNames
                            .map((item) => item?.name || item)
                            .filter(Boolean)
                            .join(" • ")}
                        </Typography>
                      )}
                    </Box>

                    <TextField
                      fullWidth
                      size="small"
                      label="الوظيفة / الدور (اختياري)"
                      value={form.roleInOrg}
                      onChange={(e) => handleChange("roleInOrg", e.target.value)}
                    />

                    <TextField
                      fullWidth
                      size="small"
                      label="رقم الواتساب (اختياري)"
                      placeholder="01xxxxxxxxx"
                      value={form.whatsappPhone}
                      slotProps={{ htmlInput: { inputMode: "numeric", dir: "ltr" } }}
                      onChange={(e) =>
                        handleChange(
                          "whatsappPhone",
                          sanitizeDigitsOnly(e.target.value),
                        )
                      }
                    />
                  </Box>

                  <ExtraPhonesInput
                    phones={form.extraPhones}
                    primaryPhone={form.leadPhone.trim()}
                    whatsappPhone={form.whatsappPhone.trim()}
                    onChange={(next) => handleChange("extraPhones", next)}
                  />
                </Stack>
              )}
            </Box>

            <Divider />

            {/* 2. تفاصيل الطلب والموقع */}
            <Box>
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                2. تفاصيل الطلب والموقع
              </Typography>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                  gap: 1.5,
                }}
              >
                <TextField
                  select
                  fullWidth
                  size="small"
                  label="المرحلة *"
                  value={form.stageId}
                  onChange={(e) => handleChange("stageId", e.target.value)}
                >
                  {stagesForType.map((s) => (
                    <MenuItem key={s.id} value={s.id}>
                      {s.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  required
                  fullWidth
                  size="small"
                  label="الدولة *"
                  value={effectiveCountryId}
                  onChange={(e) => handleChange("countryId", e.target.value)}
                >
                  <MenuItem value="">— اختر الدولة —</MenuItem>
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
                  label={isEgypt ? "المحافظة *" : "المحافظة (لمصر فقط)"}
                  value={isEgypt ? form.governorateId : ""}
                  disabled={!isEgypt}
                  onChange={(e) => handleChange("governorateId", e.target.value)}
                >
                  <MenuItem value={UNKNOWN_LOCATION}>
                    غير محدد (لا يمكن التحديد حالياً)
                  </MenuItem>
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
                  label={hasRealGov ? "المركز *" : "المركز"}
                  value={hasRealGov ? form.centerId : ""}
                  disabled={!hasRealGov}
                  onChange={(e) => handleChange("centerId", e.target.value)}
                >
                  <MenuItem value={UNKNOWN_LOCATION}>
                    غير محدد (لا يمكن التحديد حالياً)
                  </MenuItem>
                  {centersForGov.map((c) => (
                    <MenuItem key={c.id} value={String(c.id)}>
                      {c.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                {canAssignOthers && (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="الموظف المسؤول"
                    value={form.assignedTo || user?.id || ""}
                    onChange={(e) => {
                      setDeptManuallySet(false);
                      handleChange("assignedTo", e.target.value);
                    }}
                  >
                    {empOptions.map((emp) => (
                      <MenuItem key={emp.id} value={emp.id}>
                        {emp.full_name}
                      </MenuItem>
                    ))}
                  </TextField>
                )}

                <TextField
                  select
                  fullWidth
                  size="small"
                  label={
                    assigneeDeptIds.length === 1
                      ? "القسم (مرتبط بالموظف تلقائياً)"
                      : "القسم *"
                  }
                  value={effectiveDepartmentId}
                  onChange={(e) => {
                    setDeptManuallySet(true);
                    handleChange("departmentId", e.target.value);
                  }}
                >
                  {deptOptions.map((d) => (
                    <MenuItem key={d.id} value={String(d.id)}>
                      {d.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  required
                  fullWidth
                  size="small"
                  label="المصدر *"
                  value={effectiveSourceId}
                  onChange={(e) => handleChange("sourceId", e.target.value)}
                >
                  <MenuItem value="">— اختر المصدر —</MenuItem>
                  {(lookups?.requestSources ?? []).map((s) => (
                    <MenuItem key={s.id} value={String(s.id)}>
                      {s.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  fullWidth
                  size="small"
                  label="العنوان بالتفصيل (اختياري)"
                  value={form.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                />

                <TextField
                  fullWidth
                  size="small"
                  label="لينك اللوكيشن (اختياري)"
                  placeholder="https://maps.google.com/..."
                  value={form.locationUrl}
                  onChange={(e) => handleChange("locationUrl", e.target.value)}
                />
              </Box>

              <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  maxRows={2}
                  label="الطلب الرئيسي *"
                  value={form.primaryRequest}
                  onChange={(e) => handleChange("primaryRequest", e.target.value)}
                />
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  maxRows={2}
                  label="الطلب الفرعي / تفاصيل إضافية (اختياري)"
                  value={form.secondaryRequest}
                  onChange={(e) =>
                    handleChange("secondaryRequest", e.target.value)
                  }
                />
              </Stack>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button
            onClick={handleClose}
            color="inherit"
            disabled={submitting || checkingDupes}
          >
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={submitting || checkingDupes}
          >
            {checkingDupes
              ? "جاري الفحص..."
              : submitting
                ? "جاري الحفظ..."
                : "حفظ الطلب"}
          </Button>
        </DialogActions>
      </Box>

      {/* نافذة تأكيد التكرار */}
      <Dialog
        open={duplicateMatches.length > 0}
        onClose={() => setDuplicateMatches([])}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            color: "warning.dark",
            fontWeight: 700,
          }}
        >
          <WarningAmberIcon color="warning" />
          تنبيه: يوجد طلب سابق لنفس العميل
        </DialogTitle>
        <DialogContent dividers>
          <Stack spacing={1.5}>
            <Alert severity="warning">
              {effectiveAssignedTo === user?.id
                ? `لقينا عندك (${duplicateMatches.length}) طلب سابق لنفس العميل. متأكد إنك عايز تضيف طلب جديد ولا تكمل على القديم؟`
                : `لقينا (${duplicateMatches.length}) طلب سابق لنفس العميل عند نفس الموظف (${effectiveAssignee?.full_name || "—"}). متأكد إنك عايز تضيف طلب جديد مختلف؟`}
            </Alert>

            {duplicateMatches.map((item) => (
              <Paper
                key={item.id}
                elevation={0}
                sx={{
                  p: 1.5,
                  border: 1,
                  borderColor: "divider",
                  borderRadius: 2,
                  bgcolor: "background.subtle",
                }}
              >
                <Stack spacing={0.5}>
                  <Typography variant="body2" fontWeight={700} color="primary.main">
                    {item.code} • {item.requestTypeName} • {item.stageName}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    الرقم: {item.leadPhone} • المسؤول: {item.assignedToName}
                  </Typography>
                  <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
                    <strong>الطلب الرئيسي:</strong> {item.primaryRequest}
                  </Typography>
                  {item.secondaryRequest && (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ whiteSpace: "pre-line" }}
                    >
                      <strong>الطلب الفرعي:</strong> {item.secondaryRequest}
                    </Typography>
                  )}
                  <Typography variant="caption" color="text.muted">
                    آخر نشاط:{" "}
                    {item.lastActivityAt
                      ? new Intl.DateTimeFormat("ar-EG", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        }).format(new Date(item.lastActivityAt))
                      : "—"}
                  </Typography>
                </Stack>
              </Paper>
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 2.5, py: 1.5 }}>
          <Button
            onClick={() => setDuplicateMatches([])}
            color="inherit"
            disabled={submitting}
          >
            إلغاء
          </Button>
          <Button
            variant="contained"
            color="warning"
            disabled={submitting}
            onClick={performSave}
          >
            {submitting ? "جاري الحفظ..." : "إضافة طلب جديد رغم التكرار"}
          </Button>
        </DialogActions>
      </Dialog>
    </ResponsiveDialog>
  );
});

export default AddRequestDialog;
