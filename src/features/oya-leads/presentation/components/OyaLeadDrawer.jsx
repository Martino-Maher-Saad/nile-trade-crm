import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  FormControlLabel,
  IconButton,
  Link,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import AutoAwesomeOutlinedIcon from "@mui/icons-material/AutoAwesomeOutlined";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";
import SaveOutlinedIcon from "@mui/icons-material/SaveOutlined";
import AssignmentTurnedInOutlinedIcon from "@mui/icons-material/AssignmentTurnedInOutlined";
import {
  isAndroidDevice,
  isPhoneDevice,
  sanitizeDigitsOnly,
} from "../../../../core/utils/phoneUtils";
import { useLookups } from "../../../../shared/lookups/useLookups";
import { useAuth } from "../../../auth/context/AuthContext";
import {
  OYA_MACHINES,
  OYA_MACHINES_WANTED,
  OYA_PRODUCTS,
  OYA_RESULTS,
  getOyaResultMeta,
} from "../../constants/oyaOptions";
import { requestOyaMessage } from "../../data/oyaLeadsDataSource";
import { useUpdateOyaLead } from "../../hooks/useOyaLeads";
import ConvertOyaLeadDialog from "./ConvertOyaLeadDialog";

function buildWhatsAppUrlWithText(phone, text) {
  const digits = sanitizeDigitsOnly(phone);
  if (!digits) return "";
  const waPhone =
    digits.length === 11 && digits.startsWith("01") ? `2${digits}` : digits;
  const encoded = text ? encodeURIComponent(text) : "";
  const fallback = `https://wa.me/${waPhone}${encoded ? `?text=${encoded}` : ""}`;
  if (isAndroidDevice()) {
    return `intent://send?phone=${waPhone}${encoded ? `&text=${encoded}` : ""}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
  }
  return fallback;
}

export default function OyaLeadDrawer({ lead, onClose }) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const updateMutation = useUpdateOyaLead();

  const [products, setProducts] = useState([]);
  const [machinesNow, setMachinesNow] = useState([]);
  const [machinesWanted, setMachinesWanted] = useState([]);
  const [whatsappText, setWhatsappText] = useState("");
  const [files, setFiles] = useState([]);
  const [consentChecked, setConsentChecked] = useState(false);
  const [result, setResult] = useState("");
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [convertOpen, setConvertOpen] = useState(false);

  const govName = useMemo(() => {
    const govId = lead?.organization?.governorate_id;
    if (!govId) return lead?.organization?.address || "غير محدد";
    const found = (lookups?.governorates ?? []).find((g) => g.id === govId);
    return found?.name_ar || lead?.organization?.address || "غير محدد";
  }, [lookups?.governorates, lead]);

  const claimedByName = useMemo(() => {
    if (!lead?.claimed_by) return "غير مستلم";
    const emp = (lookups?.employees ?? []).find((e) => e.id === lead.claimed_by);
    return emp?.full_name || "موظف";
  }, [lookups?.employees, lead?.claimed_by]);

  useEffect(() => {
    if (!lead) return;
    setProducts(lead.products || []);
    setMachinesNow(lead.machines_now || []);
    setMachinesWanted(lead.machines_wanted || []);
    setWhatsappText(lead.whatsapp_text || "");
    setFiles([]);
    setConsentChecked(Boolean(lead.whatsapp_consent_at));
    setResult(lead.result || "");
    setFeedback(null);
  }, [lead]);

  if (!lead) return null;

  const resultMeta = getOyaResultMeta(result || lead.result);
  const canCall = isPhoneDevice();

  const handleMachinesNowChange = (_, selected) => {
    const codes = selected.map((item) => item.code);
    // قاعدة OYA: خيار "none" يظهر لوحده فقط
    if (codes.includes("none") && codes.length > 1) {
      const last = codes[codes.length - 1];
      setMachinesNow(last === "none" ? ["none"] : codes.filter((c) => c !== "none"));
      return;
    }
    setMachinesNow(codes);
  };

  const handleClaim = async () => {
    setFeedback(null);
    try {
      await updateMutation.mutateAsync({
        externalId: lead.external_id,
        patch: { claimed_by: user?.id },
      });
      setFeedback({ type: "success", text: "تم استلام العميل بنجاح" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "تعذر استلام العميل",
      });
    }
  };

  const handleGenerateMessage = async () => {
    setFeedback(null);
    setGenerating(true);
    try {
      const data = await requestOyaMessage({
        external_id: lead.external_id,
        products,
        machines_now: machinesNow,
        machines_wanted: machinesWanted,
      });
      if (data?.message) setWhatsappText(data.message);
      if (Array.isArray(data?.files)) setFiles(data.files);
      setFeedback({
        type: "success",
        text: "تم توليد رسالة الواتساب بنجاح — يمكنك مراجعتها أو تعديلها قبل الإرسال",
      });
    } catch (err) {
      setFeedback({
        type: "warning",
        text: err.message || "تعذر توليد الرسالة — اكتب الرسالة يدوياً",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async () => {
    setFeedback(null);
    try {
      const patch = {
        products,
        machines_now: machinesNow,
        machines_wanted: machinesWanted,
        whatsapp_text: whatsappText.trim() || null,
        result: result || null,
        whatsapp_consent_at: consentChecked
          ? lead.whatsapp_consent_at || new Date().toISOString()
          : null,
      };
      if (!lead.claimed_by) {
        patch.claimed_by = user?.id;
      }
      await updateMutation.mutateAsync({
        externalId: lead.external_id,
        patch,
      });
      setFeedback({ type: "success", text: "تم حفظ البيانات بنجاح" });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "حدث خطأ أثناء الحفظ",
      });
    }
  };

  const handleOpenWhatsApp = () => {
    const fileLines =
      files.length > 0
        ? `\n\n${files.map((f) => `${f.title || "رابط"}: ${f.url}`).join("\n")}`
        : "";
    const url = buildWhatsAppUrlWithText(
      lead.phone,
      `${whatsappText.trim()}${fileLines}`,
    );
    if (!url) return;
    if (isAndroidDevice()) {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <>
      <Drawer
        anchor="right"
        open={Boolean(lead)}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 520 },
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        {/* Header */}
        <Box sx={{ p: 2, borderBottom: 1, borderColor: "divider" }}>
          <Stack
            direction="row"
            sx={{ alignItems: "flex-start", justifyContent: "space-between", gap: 1 }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="h6" fontWeight={700} noWrap>
                {lead.organization?.name || "شركة بدون اسم"}
              </Typography>
              <Stack
                direction="row"
                spacing={0.75}
                sx={{ mt: 0.75, flexWrap: "wrap", gap: 0.5 }}
              >
                <Chip size="small" label={lead.external_id} variant="outlined" />
                <Chip
                  size="small"
                  color={lead.score >= 75 ? "success" : "primary"}
                  label={`التقييم: ${lead.score}`}
                />
                <Chip
                  size="small"
                  color={resultMeta.color}
                  label={resultMeta.label}
                />
              </Stack>
            </Box>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Stack>
        </Box>

        {/* Body */}
        <Box sx={{ p: 2, overflowY: "auto", flex: 1 }}>
          <Stack spacing={2}>
            {feedback && (
              <Alert severity={feedback.type} onClose={() => setFeedback(null)}>
                {feedback.text}
              </Alert>
            )}

            {/* Pre-call info */}
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                bgcolor: "action.hover",
              }}
            >
              <Stack spacing={1}>
                <Stack
                  direction="row"
                  sx={{ alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 1 }}
                >
                  <Typography variant="body2" fontWeight={700} dir="ltr">
                    {lead.phone}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {canCall && (
                      <Button
                        size="small"
                        variant="outlined"
                        startIcon={<PhoneOutlinedIcon />}
                        href={`tel:${lead.phone}`}
                      >
                        اتصال
                      </Button>
                    )}
                    {!lead.claimed_by ? (
                      <Button
                        size="small"
                        variant="contained"
                        onClick={handleClaim}
                        disabled={updateMutation.isPending}
                      >
                        استلام الليد
                      </Button>
                    ) : (
                      <Chip size="small" label={`المستلم: ${claimedByName}`} />
                    )}
                  </Stack>
                </Stack>

                <Typography variant="caption" color="text.secondary">
                  المحافظة / العنوان: {govName}
                </Typography>

                <Divider />

                <Box>
                  <Typography variant="caption" fontWeight={700} color="primary.main">
                    جملة افتتاحية للمكالمة
                  </Typography>
                  <Typography variant="body2">{lead.opening_line}</Typography>
                </Box>

                <Box>
                  <Typography variant="caption" fontWeight={700} color="text.secondary">
                    سبب ملاءمة العميل
                  </Typography>
                  <Typography variant="body2">{lead.fit_reason}</Typography>
                </Box>

                <Stack direction="row" spacing={2} sx={{ flexWrap: "wrap" }}>
                  {lead.proof_url && (
                    <Link
                      href={lead.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="caption"
                      sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                    >
                      الدليل <OpenInNewIcon sx={{ fontSize: 13 }} />
                    </Link>
                  )}
                  {lead.website && (
                    <Link
                      href={lead.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      variant="caption"
                      sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                    >
                      الموقع <OpenInNewIcon sx={{ fontSize: 13 }} />
                    </Link>
                  )}
                </Stack>
              </Stack>
            </Box>

            {/* 3 Multi-select lists */}
            <Autocomplete
              multiple
              size="small"
              options={OYA_PRODUCTS}
              getOptionLabel={(opt) => opt.label}
              value={OYA_PRODUCTS.filter((p) => products.includes(p.code))}
              onChange={(_, val) => setProducts(val.map((v) => v.code))}
              renderInput={(params) => (
                <TextField {...params} label="المنتجات (تأكيد في المكالمة)" />
              )}
            />

            <Autocomplete
              multiple
              size="small"
              options={OYA_MACHINES}
              getOptionLabel={(opt) => opt.label}
              value={OYA_MACHINES.filter((m) => machinesNow.includes(m.code))}
              onChange={handleMachinesNowChange}
              renderInput={(params) => (
                <TextField {...params} label="الماكينات الحالية لدى العميل" />
              )}
            />

            <Autocomplete
              multiple
              size="small"
              options={OYA_MACHINES_WANTED}
              getOptionLabel={(opt) => opt.label}
              value={OYA_MACHINES_WANTED.filter((m) =>
                machinesWanted.includes(m.code),
              )}
              onChange={(_, val) => setMachinesWanted(val.map((v) => v.code))}
              renderInput={(params) => (
                <TextField {...params} label="الماكينات المطلوبة" />
              )}
            />

            <Divider />

            {/* WhatsApp message box */}
            <Stack spacing={1.25}>
              <Stack
                direction="row"
                sx={{ alignItems: "center", justifyContent: "space-between", gap: 1 }}
              >
                <Typography variant="subtitle2" fontWeight={700}>
                  رسالة الواتساب
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={
                    generating ? (
                      <CircularProgress size={14} />
                    ) : (
                      <AutoAwesomeOutlinedIcon />
                    )
                  }
                  onClick={handleGenerateMessage}
                  disabled={generating}
                >
                  {generating ? "جاري التوليد..." : "توليد من OYA"}
                </Button>
              </Stack>

              <TextField
                fullWidth
                multiline
                minRows={4}
                maxRows={8}
                size="small"
                placeholder="اكتب رسالة الواتساب هنا أو اضغط توليد من OYA..."
                value={whatsappText}
                onChange={(e) => setWhatsappText(e.target.value)}
              />

              {files.length > 0 && (
                <Stack direction="row" spacing={1} sx={{ flexWrap: "wrap", gap: 0.5 }}>
                  {files.map((f, idx) => (
                    <Chip
                      key={idx}
                      size="small"
                      component="a"
                      clickable
                      href={f.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      label={f.title || `ملف ${idx + 1}`}
                      variant="outlined"
                    />
                  ))}
                </Stack>
              )}

              <FormControlLabel
                control={
                  <Checkbox
                    checked={consentChecked}
                    onChange={(e) => setConsentChecked(e.target.checked)}
                    size="small"
                  />
                }
                label={
                  <Typography variant="body2">
                    العميل وافق على استقبال رسالة واتساب
                  </Typography>
                }
              />

              <Button
                variant="outlined"
                color="success"
                startIcon={<WhatsAppIcon />}
                disabled={!consentChecked}
                onClick={handleOpenWhatsApp}
              >
                فتح واتساب بيزنس بالرسالة
              </Button>
            </Stack>

            <Divider />

            {/* Result selector */}
            <TextField
              select
              fullWidth
              size="small"
              label="نتيجة التواصل (OYA Result)"
              value={result}
              onChange={(e) => setResult(e.target.value)}
            >
              <MenuItem value="">— غير محدد —</MenuItem>
              {OYA_RESULTS.map((r) => (
                <MenuItem key={r.code} value={r.code}>
                  {r.label}
                </MenuItem>
              ))}
            </TextField>
          </Stack>
        </Box>

        {/* Footer */}
        <Box sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<SaveOutlinedIcon />}
              disabled={updateMutation.isPending}
              onClick={handleSave}
            >
              {updateMutation.isPending ? "جاري الحفظ..." : "حفظ التعديلات"}
            </Button>
            <Button
              fullWidth
              variant="outlined"
              color="secondary"
              startIcon={<AssignmentTurnedInOutlinedIcon />}
              onClick={() => setConvertOpen(true)}
            >
              تحويل لطلب
            </Button>
          </Stack>
        </Box>
      </Drawer>

      <ConvertOyaLeadDialog
        open={convertOpen}
        lead={lead}
        onClose={() => setConvertOpen(false)}
        onConverted={() => {
          setFeedback({
            type: "success",
            text: "تم تحويل العميل لطلب بنجاح وتحديث سجل الطلبات",
          });
        }}
      />
    </>
  );
}
