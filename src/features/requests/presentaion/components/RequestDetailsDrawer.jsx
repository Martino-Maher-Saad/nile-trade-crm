import { memo, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Divider,
  Drawer,
  IconButton,
  Link,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { sanitizeDigitsOnly } from "../../../../core/utils/phoneUtils";
import { useLookups } from "../../../../shared/lookups/useLookups";
import {
  filterDepartmentsByEmployee,
  filterEmployeesByDepartment,
  getEmployeeDepartmentIds,
} from "../../../../shared/lookups/deptEmployeeUtils";
import { useAuth } from "../../../auth/context/AuthContext";
import { useRequestScope } from "../../hooks/useRequests";
import StatusChip from "../../../../shared/components/StatusChip";
import ExtraPhonesInput from "./ExtraPhonesInput";
import ContactActionButtons from "./ContactActionButtons";

const UNKNOWN_LOCATION = "__unknown__";

const formatLogDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("ar-EG", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const RequestDetailsDrawer = memo(function RequestDetailsDrawer({
  request,
  onClose,
  onSave,
  saving = false,
}) {
  const { user, can } = useAuth();
  const { data: lookups } = useLookups();
  const scope = useRequestScope();

  const canEdit = can("requests.edit");
  // التحويل مسموح لمدير القسم فأعلى (حتى لو دوره sales) من الفرونت فقط
  const canTransfer = scope.canToggleScope;
  const isTopManager = scope.isTopManager;

  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!request) {
      setForm(null);
      return;
    }
    setError("");
    setForm({
      leadPhone: request.leadPhone || "",
      leadName: request.leadName || "",
      roleInOrg: request.roleInOrg || "",
      whatsappPhone: request.whatsappPhone || "",
      extraPhones: request.extraPhones || [],
      requestTypeId: String(request.requestTypeId || ""),
      stageId: String(request.stageId || ""),
      countryId: String(request.countryId || ""),
      governorateId: String(request.governorateId || ""),
      centerId: request.centerId ? String(request.centerId) : "",
      address: request.address || "",
      locationUrl: request.locationUrl || "",
      primaryRequest: request.primaryRequest || "",
      secondaryRequest: request.secondaryRequest || "",
      assignedTo: request.assignedTo || "",
      departmentId: request.departmentId ? String(request.departmentId) : "",
      sourceId: request.sourceId ? String(request.sourceId) : "",
      note: "",
    });
  }, [request]);

  const stagesForType = useMemo(() => {
    if (!form?.requestTypeId) return [];
    return (lookups?.requestStages ?? []).filter(
      (s) => s.request_type_id === Number(form.requestTypeId),
    );
  }, [lookups?.requestStages, form?.requestTypeId]);

  const isEgypt = useMemo(() => {
    const selected = (lookups?.countries ?? []).find(
      (c) => String(c.id) === String(form?.countryId),
    );
    return selected?.name_ar === "مصر";
  }, [lookups?.countries, form?.countryId]);

  const hasRealGov =
    isEgypt && form?.governorateId && form.governorateId !== UNKNOWN_LOCATION;

  const centersForGov = useMemo(() => {
    if (!hasRealGov) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(form.governorateId),
    );
  }, [lookups?.centers, hasRealGov, form?.governorateId]);

  const targetDepartment = useMemo(() => {
    if (!form?.departmentId) return null;
    return (lookups?.departments ?? []).find(
      (d) => String(d.id) === String(form.departmentId),
    );
  }, [lookups?.departments, form?.departmentId]);

  const targetDeptManager = useMemo(() => {
    if (!targetDepartment?.manager_id) return null;
    return (lookups?.employees ?? []).find(
      (e) => e.id === targetDepartment.manager_id,
    );
  }, [lookups?.employees, targetDepartment?.manager_id]);

  const isOwnRequest = Boolean(request && request.assignedTo === user?.id);
  const selectedDeptIsManaged =
    isTopManager ||
    !form?.departmentId ||
    scope.managedDepartmentIds.includes(Number(form.departmentId));

  const employeeOptions = useMemo(() => {
    if (!isTopManager && scope.isDeptManager && !selectedDeptIsManaged) {
      const selfEmp = (lookups?.employees ?? []).find(
        (emp) => emp.id === (form?.assignedTo || user?.id),
      );
      return selfEmp ? [selfEmp] : [];
    }
    const baseEmployees = isTopManager
      ? lookups?.employees ?? []
      : scope.allowedEmployees;
    return filterEmployeesByDepartment(
      baseEmployees,
      lookups?.departments ?? [],
      form?.departmentId,
      form?.assignedTo,
    );
  }, [
    isTopManager,
    scope.isDeptManager,
    selectedDeptIsManaged,
    scope.allowedEmployees,
    lookups?.employees,
    lookups?.departments,
    form?.departmentId,
    form?.assignedTo,
    user?.id,
  ]);

  const departmentOptions = useMemo(() => {
    const canSeeMemberDepts =
      isTopManager ||
      !scope.isDeptManager ||
      (isOwnRequest && (form?.assignedTo || request?.assignedTo) === user?.id);
    const baseDepartments = canSeeMemberDepts
      ? lookups?.departments ?? []
      : scope.allowedDepartments;
    return filterDepartmentsByEmployee(
      baseDepartments,
      lookups?.employees ?? [],
      canTransfer ? form?.assignedTo : request?.assignedTo,
      form?.departmentId,
    );
  }, [
    isTopManager,
    scope.isDeptManager,
    isOwnRequest,
    scope.allowedDepartments,
    lookups?.departments,
    lookups?.employees,
    canTransfer,
    form?.assignedTo,
    request?.assignedTo,
    form?.departmentId,
    user?.id,
  ]);

  const departmentChanged =
    Boolean(request && form?.departmentId) &&
    String(form.departmentId) !== String(request.departmentId || "");

  const reversedNotes = useMemo(
    () => [...(request?.notes ?? [])].reverse(),
    [request?.notes],
  );

  const reversedDetails = useMemo(
    () => [...(request?.details ?? [])].reverse(),
    [request?.details],
  );

  const reversedHistory = useMemo(
    () => [...(request?.historyPoints ?? [])].reverse(),
    [request?.historyPoints],
  );

  const hasChanges = useMemo(() => {
    if (!form || !request) return false;

    const origExtra = (request.extraPhones || []).map((p) => String(p).trim()).filter(Boolean);
    const currExtra = (form.extraPhones || []).map((p) => String(p).trim()).filter(Boolean);
    const extraChanged =
      origExtra.length !== currExtra.length ||
      origExtra.some((p, i) => p !== currExtra[i]);

    const normalizeLoc = (val) =>
      !val || val === UNKNOWN_LOCATION ? "" : String(val);
    const effectiveGov = isEgypt ? normalizeLoc(form.governorateId) : "";
    const effectiveCenter = hasRealGov ? normalizeLoc(form.centerId) : "";

    return (
      Boolean(form.note.trim()) ||
      extraChanged ||
      form.leadPhone.trim() !== (request.leadPhone || "") ||
      form.leadName.trim() !== (request.leadName || "") ||
      form.roleInOrg.trim() !== (request.roleInOrg || "") ||
      form.whatsappPhone.trim() !== (request.whatsappPhone || "") ||
      form.requestTypeId !== String(request.requestTypeId || "") ||
      form.stageId !== String(request.stageId || "") ||
      form.countryId !== String(request.countryId || "") ||
      effectiveGov !== String(request.governorateId || "") ||
      effectiveCenter !== (request.centerId ? String(request.centerId) : "") ||
      (form.departmentId || "") !== (request.departmentId ? String(request.departmentId) : "") ||
      (form.sourceId || "") !== (request.sourceId ? String(request.sourceId) : "") ||
      form.address.trim() !== (request.address || "") ||
      form.locationUrl.trim() !== (request.locationUrl || "") ||
      form.primaryRequest.trim() !== (request.primaryRequest || "") ||
      form.secondaryRequest.trim() !== (request.secondaryRequest || "") ||
      (canTransfer && (form.assignedTo || "") !== (request.assignedTo || ""))
    );
  }, [form, request, isEgypt, canTransfer]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form || !request) return;
    if (!hasChanges) {
      onClose();
      return;
    }
    setError("");

    if (!form.leadPhone.trim()) {
      return setError("رقم العميل الأساسي مطلوب");
    }
    if (!form.leadName.trim()) {
      return setError("اسم العميل لا يمكن أن يكون فارغاً");
    }
    if (!form.requestTypeId || !form.stageId) {
      return setError("نوع الطلب والمرحلة مطلوبان");
    }
    if (!form.countryId) {
      return setError("يرجى اختيار الدولة");
    }
    if (isEgypt && !form.governorateId) {
      return setError(
        "يرجى تحديد المحافظة (أو اختيار «غير محدد» إن لم تكن متوفرة حالياً)",
      );
    }
    if (hasRealGov && !form.centerId) {
      return setError(
        "يرجى تحديد المركز (أو اختيار «غير محدد» إن لم يكن متوفراً حالياً)",
      );
    }
    if (!form.primaryRequest.trim()) {
      return setError("الطلب الرئيسي لا يمكن أن يكون فارغاً");
    }

    // لو الطلب بدون قسم وتم تعديل الطلب الرئيسي/الفرعي/الملاحظة/المرحلة:
    // نملأ القسم تلقائياً لو للموظف المسؤول قسم واحد فقط، وإلا نُلزم المستخدم باختيار قسم من أقسامه.
    let effectiveDeptId = form.departmentId || "";
    const coreFieldEdited =
      Boolean(form.note.trim()) ||
      form.primaryRequest.trim() !== (request.primaryRequest || "") ||
      form.secondaryRequest.trim() !== (request.secondaryRequest || "") ||
      form.stageId !== String(request.stageId || "");

    if (!request.departmentId && !effectiveDeptId && coreFieldEdited) {
      const targetEmpId = canTransfer
        ? form.assignedTo || request.assignedTo
        : request.assignedTo;
      const targetEmp = (lookups?.employees ?? []).find(
        (emp) => emp.id === targetEmpId,
      );
      const empDeptIds = getEmployeeDepartmentIds(
        targetEmp,
        lookups?.departments ?? [],
      );
      if (empDeptIds.length === 1) {
        effectiveDeptId = String(empDeptIds[0]);
      } else {
        return setError("يرجى تحديد القسم التابع له الطلب قبل حفظ التعديلات");
      }
    }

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

      await onSave({
        requestId: request.id,
        leadPhone: cleanPrimary,
        leadName: form.leadName.trim(),
        roleInOrg: form.roleInOrg.trim(),
        whatsappPhone: cleanWa,
        extraPhones: cleanExtras,
        requestTypeId: Number(form.requestTypeId),
        stageId: Number(form.stageId),
        countryId: Number(form.countryId),
        governorateId: hasRealGov ? Number(form.governorateId) : null,
        clearGovernorate: !hasRealGov && Boolean(request.governorateId),
        centerId:
          hasRealGov && form.centerId && form.centerId !== UNKNOWN_LOCATION
            ? Number(form.centerId)
            : null,
        clearCenter:
          (!hasRealGov || !form.centerId || form.centerId === UNKNOWN_LOCATION) &&
          Boolean(request.centerId),
        organizationId: null,
        clearOrganization: false,
        address: form.address.trim(),
        locationUrl: form.locationUrl.trim(),
        primaryRequest: form.primaryRequest.trim(),
        secondaryRequest: form.secondaryRequest.trim(),
        assignedTo: canTransfer ? form.assignedTo || null : null,
        departmentId: effectiveDeptId ? Number(effectiveDeptId) : null,
        clearDepartment: !effectiveDeptId && Boolean(request.departmentId),
        sourceId: form.sourceId ? Number(form.sourceId) : null,
        note: form.note.trim() || null,
      });
      onClose();
    } catch (err) {
      setError(err.message || "تعذر حفظ التعديلات");
    }
  };

  return (
    <Drawer
      anchor="right"
      open={Boolean(request)}
      onClose={onClose}
      slotProps={{
        paper: {
          sx: {
            width: { xs: "100%", md: 980 },
            bgcolor: "background.default",
            p: { xs: 2, md: 3 },
            pb: { xs: 5, md: 6 },
          },
        },
      }}
    >
      {request && form && (
        <Stack spacing={2.5} sx={{ pb: 4 }}>
          {/* الهيدر */}
          <Stack
            direction="row"
            sx={{ alignItems: "center", justifyContent: "space-between" }}
          >
            <Stack direction="row" spacing={1.5} sx={{ alignItems: "center" }}>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                {request.code}
              </Typography>
              <StatusChip label={request.stageName} tone="info" dot />
            </Stack>
            <Stack direction="row" spacing={0.5} sx={{ alignItems: "center" }}>
              <ContactActionButtons
                requestId={request.id}
                phone={request.leadPhone}
                whatsappPhone={request.whatsappPhone}
                extraPhones={request.extraPhones}
              />
              <IconButton onClick={onClose}>
                <CloseIcon />
              </IconButton>
            </Stack>
          </Stack>

          {/* ملخص سريع للعميل والموقع */}
          <Paper
            elevation={0}
            sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2.5 }}
          >
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" },
                gap: 1.5,
              }}
            >
              <Box>
                <Typography variant="caption" color="text.muted">
                  العميل
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {request.leadName || "—"} ({request.leadPhone})
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.muted">
                  الموقع
                </Typography>
                <Typography variant="body2" fontWeight={500}>
                  {[request.countryName, request.governorateName, request.centerName]
                    .filter(Boolean)
                    .join(" - ")}
                </Typography>
              </Box>
              <Box>
                <Typography variant="caption" color="text.muted">
                  تاريخ الإنشاء / آخر نشاط
                </Typography>
                <Typography variant="caption" display="block">
                  {request.createdAt} | {request.lastActivityAt}
                </Typography>
              </Box>
            </Box>
          </Paper>

          {/* فورم التعديل وإضافة ملاحظة */}
          <Paper
            component="form"
            onSubmit={handleSave}
            elevation={0}
            sx={{ p: 2, border: 1, borderColor: "divider", borderRadius: 2.5 }}
          >
            <Stack spacing={1.5}>
              <Typography variant="subtitle2" fontWeight={700}>
                تعديل الطلب / إضافة تحديث
              </Typography>

              {error && <Alert severity="error">{error}</Alert>}

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                  gap: 1.5,
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  label="رقم العميل الأساسي *"
                  disabled={!canEdit}
                  value={form.leadPhone}
                  slotProps={{ htmlInput: { inputMode: "numeric", dir: "ltr" } }}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      leadPhone: sanitizeDigitsOnly(e.target.value),
                    }))
                  }
                />

                <Box>
                  <TextField
                    fullWidth
                    size="small"
                    label="اسم العميل *"
                    disabled={!canEdit}
                    value={form.leadName}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, leadName: e.target.value }))
                    }
                  />
                  {request.previousNames?.length > 0 && (
                    <Tooltip
                      arrow
                      title={
                        <Stack spacing={0.5} sx={{ p: 0.25 }}>
                          {[...request.previousNames].reverse().map((item, idx) => (
                            <Typography key={idx} variant="caption" display="block">
                              {item?.name || item}
                              {item?.by_name ? ` — عدّله: ${item.by_name}` : ""}
                              {item?.changed_at ? ` (${formatLogDate(item.changed_at)})` : ""}
                            </Typography>
                          ))}
                        </Stack>
                      }
                    >
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{
                          display: "inline-block",
                          mt: 0.35,
                          cursor: "help",
                          borderBottom: "1px dotted",
                          borderColor: "text.disabled",
                        }}
                      >
                        أسماء سابقة:{" "}
                        {[...request.previousNames]
                          .reverse()
                          .map((item) => item?.name || item)
                          .filter(Boolean)
                          .join(" • ")}
                      </Typography>
                    </Tooltip>
                  )}
                </Box>

                <TextField
                  fullWidth
                  size="small"
                  label="رقم الواتساب (اختياري)"
                  placeholder="01xxxxxxxxx"
                  disabled={!canEdit}
                  value={form.whatsappPhone}
                  slotProps={{ htmlInput: { inputMode: "numeric", dir: "ltr" } }}
                  onChange={(e) => {
                    const cleanWa = sanitizeDigitsOnly(e.target.value);
                    setForm((prev) => ({
                      ...prev,
                      whatsappPhone: cleanWa,
                      extraPhones: cleanWa
                        ? (prev.extraPhones || []).filter(
                            (p) => sanitizeDigitsOnly(p) !== cleanWa,
                          )
                        : prev.extraPhones,
                    }));
                  }}
                />

                <TextField
                  fullWidth
                  size="small"
                  label="الوظيفة / الدور (اختياري)"
                  disabled={!canEdit}
                  value={form.roleInOrg}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, roleInOrg: e.target.value }))
                  }
                />

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="الدولة *"
                  disabled={!canEdit}
                  value={form.countryId}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      countryId: e.target.value,
                      governorateId: "",
                      centerId: "",
                    }))
                  }
                >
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
                  error={canEdit && isEgypt && !form.governorateId}
                  disabled={!canEdit || !isEgypt}
                  value={isEgypt ? form.governorateId : ""}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      governorateId: e.target.value,
                      centerId: "",
                    }))
                  }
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
                  error={canEdit && hasRealGov && !form.centerId}
                  disabled={!canEdit || !hasRealGov}
                  value={hasRealGov ? form.centerId : ""}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, centerId: e.target.value }))
                  }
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

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="المرحلة *"
                  disabled={!canEdit}
                  value={form.stageId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, stageId: e.target.value }))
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
                  label="القسم (اختياري)"
                  disabled={!canEdit}
                  value={form.departmentId}
                  onChange={(e) => {
                    const nextDeptId = e.target.value;
                    setForm((prev) => {
                      const next = { ...prev, departmentId: nextDeptId };
                      const nextIsManaged =
                        isTopManager ||
                        !nextDeptId ||
                        scope.managedDepartmentIds.includes(Number(nextDeptId));
                      if (canTransfer && nextDeptId && nextIsManaged) {
                        const baseEmps = isTopManager
                          ? lookups?.employees ?? []
                          : scope.allowedEmployees;
                        const allowed = filterEmployeesByDepartment(
                          baseEmps,
                          lookups?.departments ?? [],
                          nextDeptId,
                        );
                        if (
                          allowed.length > 0 &&
                          !allowed.some((emp) => emp.id === prev.assignedTo)
                        ) {
                          const deptObj = (lookups?.departments ?? []).find(
                            (d) => String(d.id) === String(nextDeptId),
                          );
                          const mgrInAllowed =
                            deptObj?.manager_id &&
                            allowed.some((emp) => emp.id === deptObj.manager_id);
                          next.assignedTo = mgrInAllowed
                            ? deptObj.manager_id
                            : allowed[0].id;
                        }
                      }
                      return next;
                    });
                  }}
                >
                  <MenuItem value="">بدون قسم</MenuItem>
                  {departmentOptions.map((d) => (
                    <MenuItem key={d.id} value={String(d.id)}>
                      {d.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                <TextField
                  select
                  fullWidth
                  size="small"
                  label="المصدر"
                  disabled={!canEdit}
                  value={form.sourceId}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, sourceId: e.target.value }))
                  }
                >
                  {(lookups?.requestSources ?? []).map((s) => (
                    <MenuItem key={s.id} value={String(s.id)}>
                      {s.name_ar}
                    </MenuItem>
                  ))}
                </TextField>

                {canTransfer ? (
                  <TextField
                    select
                    fullWidth
                    size="small"
                    label="الموظف المسؤول"
                    value={form.assignedTo}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, assignedTo: e.target.value }))
                    }
                  >
                    {employeeOptions.map((emp) => (
                      <MenuItem key={emp.id} value={emp.id}>
                        {emp.full_name}
                      </MenuItem>
                    ))}
                  </TextField>
                ) : (
                  <TextField
                    fullWidth
                    size="small"
                    label="الموظف المسؤول"
                    value={request.assignedToName}
                    disabled
                  />
                )}

                {isTopManager && canTransfer && departmentChanged && (
                  <Alert
                    severity="info"
                    sx={{ gridColumn: { sm: "1 / -1" }, alignItems: "center" }}
                    action={
                      targetDeptManager ? (
                        <Button
                          size="small"
                          variant="contained"
                          onClick={() =>
                            setForm((prev) => ({
                              ...prev,
                              assignedTo: targetDeptManager.id,
                            }))
                          }
                        >
                          تحويل لمدير القسم ({targetDeptManager.full_name})
                        </Button>
                      ) : null
                    }
                  >
                    تم تغيير القسم إلى <strong>{targetDepartment?.name_ar}</strong>.
                    {targetDeptManager
                      ? " يمكنك تحويل الطلب لمدير القسم أو اختيار موظف محدد من القائمة."
                      : " لا يوجد مدير محدد لهذا القسم بعد — اختر موظفاً من قائمة الموظف المسؤول."}
                  </Alert>
                )}

                <TextField
                  fullWidth
                  size="small"
                  label="العنوان"
                  disabled={!canEdit}
                  value={form.address}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, address: e.target.value }))
                  }
                />
              </Box>

              <ExtraPhonesInput
                phones={form.extraPhones}
                primaryPhone={form.leadPhone}
                whatsappPhone={form.whatsappPhone}
                disabled={!canEdit}
                onChange={(next) =>
                  setForm((prev) => ({ ...prev, extraPhones: next }))
                }
              />

              <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                <TextField
                  fullWidth
                  size="small"
                  label="لينك اللوكيشن"
                  disabled={!canEdit}
                  value={form.locationUrl}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, locationUrl: e.target.value }))
                  }
                />
                {form.locationUrl && (
                  <Link
                    href={form.locationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ display: "inline-flex", alignItems: "center", p: 1 }}
                  >
                    <OpenInNewIcon fontSize="small" />
                  </Link>
                )}
              </Stack>

              <Box
                sx={{
                  display: "grid",
                  gridTemplateColumns: { xs: "1fr", sm: "repeat(2, 1fr)" },
                  gap: 1.5,
                }}
              >
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  maxRows={2}
                  label="الطلب الرئيسي *"
                  disabled={!canEdit}
                  value={form.primaryRequest}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      primaryRequest: e.target.value,
                    }))
                  }
                />
                <TextField
                  fullWidth
                  size="small"
                  multiline
                  maxRows={2}
                  label="الطلب الفرعي"
                  disabled={!canEdit}
                  value={form.secondaryRequest}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      secondaryRequest: e.target.value,
                    }))
                  }
                />
              </Box>

              {reversedNotes.length > 0 && (() => {
                const latestNote = reversedNotes[0];
                const latestText = latestNote?.note || latestNote?.text || "";
                const latestAuthor = latestNote?.by_name || latestNote?.by || "—";
                return (
                  <Box
                    sx={{
                      p: 1.25,
                      borderRadius: 2,
                      bgcolor: "action.hover",
                      border: 1,
                      borderColor: "divider",
                    }}
                  >
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 1,
                        mb: 0.25,
                      }}
                    >
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="primary.main"
                      >
                        آخر ملاحظة
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {latestAuthor} • {formatLogDate(latestNote?.at)}
                      </Typography>
                    </Stack>
                    <Typography
                      variant="body2"
                      sx={{ whiteSpace: "pre-line" }}
                    >
                      {latestText || "—"}
                    </Typography>
                  </Box>
                );
              })()}

              {canEdit && (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <TextField
                    fullWidth
                    size="small"
                    multiline
                    maxRows={2}
                    label="إضافة ملاحظة جديدة (تُسجل في سجل الملاحظات)"
                    value={form.note}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, note: e.target.value }))
                    }
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving || !hasChanges}
                    startIcon={<SaveOutlinedIcon />}
                    sx={{ minWidth: 160 }}
                  >
                    {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
                  </Button>
                </Stack>
              )}
            </Stack>
          </Paper>

          {/* 3 أعمدة جنب بعض: الملاحظات | تفاصيل الطلب | سجل المراحل والتحويلات */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "repeat(3, 1fr)" },
              gap: 2,
            }}
          >
            {/* عمود الـ notes */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                border: 1,
                borderColor: "divider",
                borderRadius: 2.5,
                minHeight: { xs: 280, md: 360 },
                maxHeight: { xs: 380, md: 480 },
                overflowY: "auto",
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                سجل الملاحظات ({reversedNotes.length})
              </Typography>
              <Stack spacing={1.25} divider={<Divider />}>
                {reversedNotes.length === 0 ? (
                  <Typography variant="caption" color="text.muted">
                    لا توجد ملاحظات مسجلة
                  </Typography>
                ) : (
                  reversedNotes.map((item, idx) => (
                    <Stack key={idx} spacing={0.25}>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        color="primary.main"
                        sx={{ whiteSpace: "pre-line" }}
                      >
                        {item.note || item.text || "—"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        بواسطة: {item.by_name || item.by || "—"}
                      </Typography>
                      <Typography variant="caption" color="text.muted">
                        التاريخ: {formatLogDate(item.at)}
                      </Typography>
                    </Stack>
                  ))
                )}
              </Stack>
            </Paper>

            {/* عمود الـ details */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                border: 1,
                borderColor: "divider",
                borderRadius: 2.5,
                minHeight: { xs: 280, md: 360 },
                maxHeight: { xs: 380, md: 480 },
                overflowY: "auto",
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                سجل تفاصيل الطلب ({reversedDetails.length})
              </Typography>
              <Stack spacing={1.25} divider={<Divider />}>
                {reversedDetails.length === 0 ? (
                  <Typography variant="caption" color="text.muted">
                    لا توجد تفاصيل مسجلة
                  </Typography>
                ) : (
                  reversedDetails.map((item, idx) => (
                    <Stack key={idx} spacing={0.25}>
                      {item.note && (
                        <Typography
                          variant="body2"
                          fontWeight={600}
                          color="primary.main"
                          sx={{ whiteSpace: "pre-line" }}
                        >
                          ملاحظة: {item.note}
                        </Typography>
                      )}
                      {item.primary_request && (
                        <Typography
                          variant="body2"
                          sx={{ whiteSpace: "pre-line" }}
                        >
                          الرئيسي (قبل التحديث): {item.primary_request}
                        </Typography>
                      )}
                      {item.secondary_request && (
                        <Typography
                          variant="body2"
                          color="text.secondary"
                          sx={{ whiteSpace: "pre-line" }}
                        >
                          الفرعي (قبل التحديث): {item.secondary_request}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.secondary">
                        بواسطة: {item.by_name || item.by || "—"}
                      </Typography>
                      <Typography variant="caption" color="text.muted">
                        التاريخ: {formatLogDate(item.at)}
                      </Typography>
                    </Stack>
                  ))
                )}
              </Stack>
            </Paper>

            {/* عمود الـ history_points */}
            <Paper
              elevation={0}
              sx={{
                p: 2,
                border: 1,
                borderColor: "divider",
                borderRadius: 2.5,
                minHeight: { xs: 280, md: 360 },
                maxHeight: { xs: 380, md: 480 },
                overflowY: "auto",
              }}
            >
              <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1.5 }}>
                سجل المراحل والتحويلات ({reversedHistory.length})
              </Typography>
              <Stack spacing={1.25} divider={<Divider />}>
                {reversedHistory.length === 0 ? (
                  <Typography variant="caption" color="text.muted">
                    لا يوجد سجل مراحل
                  </Typography>
                ) : (
                  reversedHistory.map((item, idx) => (
                    <Stack key={idx} spacing={0.25}>
                      <Typography variant="body2" fontWeight={600}>
                        {item.stage_name || item.label || item.note || "تحديث"}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        بواسطة: {item.by_name || item.by || "—"}
                      </Typography>
                      <Typography variant="caption" color="text.muted">
                        التاريخ: {formatLogDate(item.at)}
                      </Typography>
                    </Stack>
                  ))
                )}
              </Stack>
            </Paper>
          </Box>
        </Stack>
      )}
    </Drawer>
  );
});

export default RequestDetailsDrawer;
