import { useEffect, useMemo, useState } from "react";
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
  Typography,
} from "@mui/material";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import ResponsiveDialog from "../../../../shared/components/ResponsiveDialog";
import { useLookups } from "../../../../shared/lookups/useLookups";
import {
  filterDepartmentsByEmployee,
  filterEmployeesByDepartment,
} from "../../../../shared/lookups/deptEmployeeUtils";
import { useAuth } from "../../../auth/context/AuthContext";
import { createRequest, updateRequest } from "../../../requests/data/requestsRepo";
import {
  getOyaMachineLabel,
  getOyaProductLabel,
} from "../../constants/oyaOptions";

function buildPrimaryRequestText(lead) {
  const lines = [];
  const wanted = (lead?.machines_wanted || []).filter((c) => c !== "none");
  if (wanted.length) {
    lines.push(`الماكينات المطلوبة: ${wanted.map(getOyaMachineLabel).join("، ")}`);
  }
  if (lead?.products?.length) {
    lines.push(`المنتجات: ${lead.products.map(getOyaProductLabel).join("، ")}`);
  }
  if (lead?.machines_now?.length) {
    lines.push(
      `الماكينات الحالية: ${lead.machines_now.map(getOyaMachineLabel).join("، ")}`,
    );
  }
  return lines.join("\n");
}

function extractRequestId(result) {
  if (typeof result === "number") return result;
  if (!result || typeof result !== "object") return null;
  return result.id ?? result.request_id ?? result.data?.id ?? null;
}

export default function ConvertOyaLeadDialog({ open, lead, onClose, onConverted }) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const queryClient = useQueryClient();

  const [leadName, setLeadName] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [assignedTo, setAssignedTo] = useState("");
  const [stageId, setStageId] = useState("");
  const [primaryRequest, setPrimaryRequest] = useState("");
  const [secondaryRequest, setSecondaryRequest] = useState("");
  const [botNote, setBotNote] = useState("");
  const [error, setError] = useState("");

  const egyptId = useMemo(() => {
    const countries = lookups?.countries ?? [];
    const egypt = countries.find((c) => c.name_ar === "مصر") || countries[0];
    return egypt ? egypt.id : null;
  }, [lookups?.countries]);

  const defaultStageId = useMemo(() => {
    const stages = lookups?.requestStages ?? [];
    const first =
      stages.find((s) => s.code === "contacted") ||
      stages.find((s) => s.code === "new") ||
      stages[0];
    return first ? String(first.id) : "";
  }, [lookups?.requestStages]);

  const defaultRequestTypeId = useMemo(() => {
    const types = lookups?.requestTypes ?? [];
    const sales = types.find((t) => t.code === "sales") || types[0];
    return sales ? Number(sales.id) : 1;
  }, [lookups?.requestTypes]);

  const oyaSourceId = useMemo(() => {
    const sources = lookups?.requestSources ?? [];
    const oya = sources.find((s) => s.code === "oya");
    return oya ? Number(oya.id) : null;
  }, [lookups?.requestSources]);

  const employees = lookups?.employees ?? [];
  const departments = lookups?.departments ?? [];
  const stages = lookups?.requestStages ?? [];

  const deptEmployees = useMemo(
    () =>
      filterEmployeesByDepartment(
        employees,
        departments,
        departmentId,
        assignedTo,
      ),
    [employees, departments, departmentId, assignedTo],
  );

  const deptOptions = useMemo(
    () =>
      filterDepartmentsByEmployee(
        departments,
        employees,
        assignedTo,
        departmentId,
      ),
    [departments, employees, assignedTo, departmentId],
  );

  useEffect(() => {
    if (!open || !lead) return;
    setLeadName(lead.organization?.name || "");
    setDepartmentId("");
    setAssignedTo(lead.claimed_by || user?.id || "");
    setStageId(defaultStageId);
    setPrimaryRequest(buildPrimaryRequestText(lead) || "طلب عميل OYA");
    setSecondaryRequest(lead.fit_reason || "");
    setBotNote(lead.whatsapp_text?.trim() || "");
    setError("");
  }, [open, lead, user?.id, defaultStageId]);

  const convertMutation = useMutation({
    mutationFn: async () => {
      const created = await createRequest({
        requestTypeId: defaultRequestTypeId,
        stageId: Number(stageId),
        leadPhone: lead.phone,
        countryId: egyptId,
        governorateId: lead.organization?.governorate_id || null,
        centerId: null,
        leadName: leadName.trim(),
        roleInOrg: null,
        extraPhones: [],
        organizationId: lead.organization_id || null,
        address: lead.organization?.address || null,
        locationUrl: null,
        primaryRequest: primaryRequest.trim(),
        secondaryRequest: secondaryRequest.trim() || null,
        assignedTo: assignedTo || user?.id,
        departmentId: departmentId ? Number(departmentId) : null,
        sourceId: oyaSourceId,
      });

      const createdId = extractRequestId(created);
      if (createdId && botNote.trim()) {
        await updateRequest({
          requestId: createdId,
          note: `رسالة الواتساب / الروابط (OYA):\n${botNote.trim()}`,
        });
      }

      return created;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["requests", "list"] });
      queryClient.invalidateQueries({ queryKey: ["oya-leads"] });
      onConverted?.();
      onClose();
    },
    onError: (err) => {
      setError(err.message || "تعذر تحويل العميل إلى طلب");
    },
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    if (!leadName.trim()) return setError("اسم جهة الاتصال مطلوب");
    if (!departmentId) return setError("يرجى اختيار القسم");
    if (!assignedTo) return setError("يرجى اختيار الموظف المسؤول");
    if (!stageId) return setError("يرجى اختيار المرحلة");
    if (!primaryRequest.trim()) return setError("الطلب الرئيسي مطلوب");
    convertMutation.mutate();
  };

  if (!lead) return null;

  return (
    <ResponsiveDialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle fontWeight={700}>تحويل عميل OYA إلى طلب</DialogTitle>
      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            <Alert severity="info">
              سيتم ربط الطلب بالمؤسسة{" "}
              <strong>{lead.organization?.name || "—"}</strong> والرقم{" "}
              <strong dir="ltr">{lead.phone}</strong> — وسيتحدث تلقائياً{" "}
              <code>converted_request_id</code> و<code>claimed_by</code> في OYA.
            </Alert>

            <TextField
              fullWidth
              size="small"
              label="اسم العميل / جهة الاتصال *"
              value={leadName}
              onChange={(e) => setLeadName(e.target.value)}
            />

            <Stack direction={{ xs: "column", sm: "row" }} spacing={1.5}>
              <TextField
                select
                fullWidth
                size="small"
                label="القسم *"
                value={departmentId}
                onChange={(e) => {
                  const nextDept = e.target.value;
                  setDepartmentId(nextDept);
                  const deptObj = departments.find(
                    (d) => String(d.id) === String(nextDept),
                  );
                  if (deptObj?.manager_id) {
                    setAssignedTo(deptObj.manager_id);
                  } else {
                    const allowed = filterEmployeesByDepartment(
                      employees,
                      departments,
                      nextDept,
                    );
                    if (
                      allowed.length > 0 &&
                      !allowed.some((emp) => emp.id === assignedTo)
                    ) {
                      setAssignedTo(allowed[0].id);
                    }
                  }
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
                fullWidth
                size="small"
                label="الموظف المسؤول *"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
              >
                {deptEmployees.map((emp) => (
                  <MenuItem key={emp.id} value={emp.id}>
                    {emp.full_name}
                  </MenuItem>
                ))}
              </TextField>
            </Stack>

            <TextField
              select
              fullWidth
              size="small"
              label="المرحلة *"
              value={stageId}
              onChange={(e) => setStageId(e.target.value)}
            >
              {stages.map((s) => (
                <MenuItem key={s.id} value={String(s.id)}>
                  {s.name_ar}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              fullWidth
              size="small"
              multiline
              minRows={3}
              maxRows={5}
              label="الطلب الرئيسي (الماكينات والمنتجات) *"
              value={primaryRequest}
              onChange={(e) => setPrimaryRequest(e.target.value)}
            />

            <TextField
              fullWidth
              size="small"
              multiline
              minRows={2}
              maxRows={4}
              label="الطلب الفرعي (سبب ملاءمة العميل)"
              value={secondaryRequest}
              onChange={(e) => setSecondaryRequest(e.target.value)}
            />

            <TextField
              fullWidth
              size="small"
              multiline
              minRows={2}
              maxRows={5}
              label="ملاحظة البوت / رسالة الواتساب واللينكات (تُحفظ في الملاحظات)"
              value={botNote}
              onChange={(e) => setBotNote(e.target.value)}
            />

            <Typography variant="caption" color="text.secondary">
              كود OYA: {lead.external_id}
            </Typography>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={onClose} disabled={convertMutation.isPending}>
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={convertMutation.isPending}
          >
            {convertMutation.isPending ? "جاري التحويل..." : "تأكيد التحويل لطلب"}
          </Button>
        </DialogActions>
      </Box>
    </ResponsiveDialog>
  );
}
