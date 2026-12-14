import { memo, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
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
  useMediaQuery,
  useTheme,
} from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { checkAreaOrganizations } from "../../data/organizationsRepo";

const INITIAL_FORM = {
  governorateId: "",
  centerId: "",
  name: "",
  address: "",
  locationUrl: "",
};

const OrganizationFormDialog = memo(function OrganizationFormDialog({
  open,
  editingOrg = null,
  onClose,
  onSave,
  saving = false,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const { data: lookups } = useLookups();
  const isEdit = Boolean(editingOrg);

  const [form, setForm] = useState(INITIAL_FORM);
  const [debouncedName, setDebouncedName] = useState("");
  const [confirmDuplicate, setConfirmDuplicate] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setConfirmDuplicate(false);

    if (editingOrg) {
      setForm({
        governorateId: String(editingOrg.governorateId || ""),
        centerId: String(editingOrg.centerId || ""),
        name: editingOrg.name || "",
        address: editingOrg.address || "",
        locationUrl: editingOrg.locationUrl || "",
      });
      setDebouncedName(editingOrg.name || "");
    } else {
      setForm(INITIAL_FORM);
      setDebouncedName("");
    }
  }, [open, editingOrg]);

  // تأخير بسيط أثناء كتابة اسم المؤسسة للبحث عن المتشابهين
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedName(form.name.trim());
    }, 250);
    return () => clearTimeout(timer);
  }, [form.name]);

  // لو تغير الاسم نلغي تأكيد التشابه عشان يراجعه من جديد
  useEffect(() => {
    setConfirmDuplicate(false);
  }, [debouncedName, form.governorateId, form.centerId]);

  const centersForGov = useMemo(() => {
    if (!form.governorateId) return [];
    return (lookups?.centers ?? []).filter(
      (c) => c.governorate_id === Number(form.governorateId),
    );
  }, [lookups?.centers, form.governorateId]);

  const areaReady = Boolean(form.governorateId && form.centerId);

  const { data: areaCheck, isFetching: checkingArea } = useQuery({
    queryKey: [
      "organizations",
      "area-check",
      {
        govId: form.governorateId,
        centerId: form.centerId,
        query: debouncedName,
      },
    ],
    queryFn: () =>
      checkAreaOrganizations(
        {
          governorateId: Number(form.governorateId),
          centerId: Number(form.centerId),
          query: debouncedName,
        },
        lookups,
      ),
    enabled: Boolean(open && !isEdit && areaReady && lookups),
    staleTime: 0,
    gcTime: 0,
  });

  const similarItems = areaCheck?.items ?? [];
  const hasHighSimilarity = !isEdit && Boolean(areaCheck?.hasExactOrHighMatch);

  const handleChange = (key, value) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };
      if (key === "governorateId") next.centerId = "";
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.governorateId || !form.centerId) {
      return setError("يجب اختيار المحافظة والمركز أولاً");
    }
    if (!form.name.trim()) {
      return setError("اسم المؤسسة مطلوب");
    }
    if (hasHighSimilarity && !confirmDuplicate) {
      return setError("يرجى تأكيد إضافة المؤسسة رغم وجود تشابه كبير في الاسم");
    }

    try {
      await onSave(form, editingOrg?.id || null);
      onClose();
    } catch (err) {
      setError(err.message || "حدث خطأ أثناء حفظ المؤسسة");
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullScreen={isMobile}
      maxWidth="md"
      fullWidth
    >
      <DialogTitle fontWeight={700}>
        {isEdit ? `تعديل مؤسسة (${editingOrg.code})` : "إضافة مؤسسة جديدة"}
      </DialogTitle>

      <Box component="form" onSubmit={handleSubmit}>
        <DialogContent dividers>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            {/* 1. المحافظة والمركز أولاً */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
              }}
            >
              <TextField
                select
                fullWidth
                size="small"
                label="المحافظة *"
                value={form.governorateId}
                onChange={(e) => handleChange("governorateId", e.target.value)}
              >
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
                label="المركز *"
                value={form.centerId}
                disabled={!form.governorateId}
                onChange={(e) => handleChange("centerId", e.target.value)}
              >
                {centersForGov.map((c) => (
                  <MenuItem key={c.id} value={String(c.id)}>
                    {c.name_ar}
                  </MenuItem>
                ))}
              </TextField>
            </Box>

            {/* 2. بيانات المؤسسة (تُفتح بعد اختيار المحافظة والمركز في حالة الإضافة) */}
            <TextField
              fullWidth
              size="small"
              label="اسم المؤسسة *"
              placeholder={
                areaReady || isEdit
                  ? "اكتب اسم المؤسسة..."
                  : "اختر المحافظة والمركز أولاً..."
              }
              disabled={!isEdit && !areaReady}
              value={form.name}
              onChange={(e) => handleChange("name", e.target.value)}
            />

            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" },
                gap: 1.5,
              }}
            >
              <TextField
                fullWidth
                size="small"
                label="العنوان بالتفصيل (اختياري)"
                disabled={!isEdit && !areaReady}
                value={form.address}
                onChange={(e) => handleChange("address", e.target.value)}
              />
              <TextField
                fullWidth
                size="small"
                label="لينك اللوكيشن (اختياري)"
                placeholder="https://maps.google.com/..."
                disabled={!isEdit && !areaReady}
                value={form.locationUrl}
                onChange={(e) => handleChange("locationUrl", e.target.value)}
              />
            </Box>

            {/* 3. تحذير التكرار + جدول المؤسسات المسجلة في نفس المركز */}
            {!isEdit && areaReady && (
              <Box>
                {hasHighSimilarity && (
                  <Alert severity="warning" sx={{ mb: 1.5 }}>
                    <Typography variant="body2" fontWeight={700}>
                      تحذير: توجد مؤسسة مسجلة في نفس المركز باسم مطابق أو متشابه جداً!
                    </Typography>
                    <FormControlLabel
                      sx={{ mt: 0.5 }}
                      control={
                        <Checkbox
                          size="small"
                          checked={confirmDuplicate}
                          onChange={(e) => setConfirmDuplicate(e.target.checked)}
                        />
                      }
                      label={
                        <Typography variant="caption" fontWeight={600}>
                          راجعت القائمة وأوافق على إضافة هذه المؤسسة على مسؤوليتي
                        </Typography>
                      }
                    />
                  </Alert>
                )}

                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", mb: 1 }}
                >
                  <Typography variant="subtitle2" fontWeight={700}>
                    المؤسسات المسجلة في نفس المركز ({similarItems.length})
                  </Typography>
                  {checkingArea && <CircularProgress size={16} />}
                </Stack>

                <TableContainer
                  component={Paper}
                  elevation={0}
                  sx={{
                    maxHeight: 210,
                    border: 1,
                    borderColor: "divider",
                    borderRadius: 2,
                  }}
                >
                  <Table size="small" stickyHeader>
                    <TableHead>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 700 }}>الكود</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>اسم المؤسسة</TableCell>
                        <TableCell sx={{ fontWeight: 700 }}>العنوان</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {similarItems.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={3} align="center">
                            <Typography variant="caption" color="text.muted">
                              لا توجد مؤسسات مطابقة في هذا المركز — يمكنك الإضافة بأمان
                            </Typography>
                          </TableCell>
                        </TableRow>
                      ) : (
                        similarItems.map((org) => (
                          <TableRow key={org.id} hover>
                            <TableCell>{org.code}</TableCell>
                            <TableCell sx={{ fontWeight: 600 }}>{org.name}</TableCell>
                            <TableCell>{org.address || "—"}</TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </TableContainer>
              </Box>
            )}
          </Stack>
        </DialogContent>

        <DialogActions sx={{ px: 3, py: 1.5 }}>
          <Button onClick={onClose} color="inherit" disabled={saving}>
            إلغاء
          </Button>
          <Button
            type="submit"
            variant="contained"
            disabled={saving || (hasHighSimilarity && !confirmDuplicate)}
          >
            {saving
              ? "جاري الحفظ..."
              : isEdit
                ? "حفظ التعديلات"
                : "إضافة المؤسسة"}
          </Button>
        </DialogActions>
      </Box>
    </Dialog>
  );
});

export default OrganizationFormDialog;
