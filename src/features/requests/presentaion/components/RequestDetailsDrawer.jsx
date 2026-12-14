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
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { useAuth } from "../../../auth/context/AuthContext";
import StatusChip from "../../../../shared/components/StatusChip";
import OrganizationAutocomplete from "./OrganizationAutocomplete";

const RequestDetailsDrawer = memo(function RequestDetailsDrawer({
  request,
  onClose,
  onSave,
  saving = false,
}) {
  const { can } = useAuth();
  const { data: lookups } = useLookups();

  const canEdit = can("requests.edit");
  const canTransfer = can("requests.transfer");

  const [form, setForm] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!request) {
      setForm(null);
      return;
    }
    setError("");
    setForm({
      stageId: String(request.stageId || ""),
      organization: request.organizationId
        ? { id: request.organizationId, name: request.organizationName }
        : null,
      clearOrganization: false,
      address: request.address || "",
      locationUrl: request.locationUrl || "",
      primaryRequest: request.primaryRequest || "",
      secondaryRequest: request.secondaryRequest || "",
      assignedTo: request.assignedTo || "",
      note: "",
    });
  }, [request]);

  const stagesForType = useMemo(() => {
    if (!request?.requestTypeId) return [];
    return (lookups?.requestStages ?? []).filter(
      (s) => s.request_type_id === request.requestTypeId,
    );
  }, [lookups?.requestStages, request?.requestTypeId]);

  const reversedDetails = useMemo(
    () => [...(request?.details ?? [])].reverse(),
    [request?.details],
  );

  const reversedHistory = useMemo(
    () => [...(request?.historyPoints ?? [])].reverse(),
    [request?.historyPoints],
  );

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form || !request) return;
    setError("");

    if (!form.primaryRequest.trim()) {
      return setError("الطلب الرئيسي لا يمكن أن يكون فارغاً");
    }

    try {
      await onSave({
        requestId: request.id,
        stageId: Number(form.stageId),
        organizationId: form.organization?.id || null,
        clearOrganization: !form.organization && Boolean(request.organizationId),
        address: form.address.trim(),
        locationUrl: form.locationUrl.trim(),
        primaryRequest: form.primaryRequest.trim(),
        secondaryRequest: form.secondaryRequest.trim(),
        assignedTo: canTransfer ? form.assignedTo || null : null,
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
            width: { xs: "100%", md: 820 },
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
              <StatusChip label={request.requestTypeName} tone="info" />
              <StatusChip label={request.stageName} tone="success" dot />
            </Stack>
            <IconButton onClick={onClose}>
              <CloseIcon />
            </IconButton>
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
                  {[request.governorateName, request.centerName]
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
                  select
                  fullWidth
                  size="small"
                  label="المرحلة"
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
                    {(lookups?.employees ?? []).map((emp) => (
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

                <OrganizationAutocomplete
                  label="المؤسسة"
                  value={form.organization}
                  onChange={(org) =>
                    setForm((prev) => ({ ...prev, organization: org }))
                  }
                />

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
                  minRows={2}
                  label="الطلب الرئيسي"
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
                  minRows={2}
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

              {canEdit && (
                <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
                  <TextField
                    fullWidth
                    size="small"
                    label="إضافة ملاحظة جديدة (تُسجل في سجل التفاصيل)"
                    value={form.note}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, note: e.target.value }))
                    }
                  />
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={saving}
                    startIcon={<SaveOutlinedIcon />}
                    sx={{ minWidth: 160 }}
                  >
                    {saving ? "جاري الحفظ..." : "حفظ التعديلات"}
                  </Button>
                </Stack>
              )}
            </Stack>
          </Paper>

          {/* عمودين جنب بعض: سجل التفاصيل والملاحظات | سجل المراحل والتحويلات */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", md: "1fr 1fr" },
              gap: 2,
            }}
          >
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
                سجل التفاصيل والملاحظات ({reversedDetails.length})
              </Typography>
              <Stack spacing={1.25} divider={<Divider />}>
                {reversedDetails.length === 0 ? (
                  <Typography variant="caption" color="text.muted">
                    لا توجد تفاصيل مسجلة
                  </Typography>
                ) : (
                  reversedDetails.map((item, idx) => (
                    <Box key={idx}>
                      {item.note && (
                        <Typography variant="body2" fontWeight={600} color="primary.main">
                          ملاحظة: {item.note}
                        </Typography>
                      )}
                      {item.primary_request && (
                        <Typography variant="body2">
                          الرئيسي: {item.primary_request}
                        </Typography>
                      )}
                      {item.secondary_request && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          الفرعي: {item.secondary_request}
                        </Typography>
                      )}
                      <Typography variant="caption" color="text.muted">
                        بواسطة: {item.by_name || "—"} • {item.at || "—"}
                      </Typography>
                    </Box>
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
                    <Box key={idx}>
                      <Typography variant="body2" fontWeight={600}>
                        {item.stage_name || item.note || "تحديث"}
                      </Typography>
                      <Typography variant="caption" color="text.muted">
                        بواسطة: {item.by_name || "—"} • {item.at || "—"}
                      </Typography>
                    </Box>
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
