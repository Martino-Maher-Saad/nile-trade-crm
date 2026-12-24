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
  Tab,
  Tabs,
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
import CheckCircleOutlinedIcon from "@mui/icons-material/CheckCircleOutlined";
import RadioButtonUncheckedIcon from "@mui/icons-material/RadioButtonUnchecked";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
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

function applySoloNone(selected) {
  const codes = selected.map((item) => item.code);
  if (codes.includes("none") && codes.length > 1) {
    const last = codes[codes.length - 1];
    return last === "none" ? ["none"] : codes.filter((c) => c !== "none");
  }
  return codes;
}

function arraysEqual(a = [], b = []) {
  if (a.length !== b.length) return false;
  const sa = [...a].sort();
  const sb = [...b].sort();
  return sa.every((val, idx) => val === sb[idx]);
}

export default function OyaLeadDrawer({ lead, onClose }) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const updateMutation = useUpdateOyaLead();

  const [activeTab, setActiveTab] = useState(0);
  const [claimedBy, setClaimedBy] = useState(null);
  const [products, setProducts] = useState([]);
  const [machinesNow, setMachinesNow] = useState([]);
  const [machinesWanted, setMachinesWanted] = useState([]);
  const [whatsappText, setWhatsappText] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [whatsappOpened, setWhatsappOpened] = useState(false);
  const [result, setResult] = useState("");
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const [convertOpen, setConvertOpen] = useState(false);
  const [savedSnapshot, setSavedSnapshot] = useState(null);

  const leadId = lead?.external_id || null;

  // لا يعيد تصفير الفورم إلا عند فتح عميل مختلف فقط
  useEffect(() => {
    if (!leadId || !lead) return;
    const initialWanted = lead.machines_wanted || [];
    const alreadyCompletedInDb = Boolean(
      lead.claimed_by &&
        lead.whatsapp_text?.trim() &&
        lead.whatsapp_consent_at &&
        lead.result,
    );

    const snapshot = {
      claimedBy: lead.claimed_by || null,
      products: lead.products || [],
      machinesNow: lead.machines_now || [],
      machinesWanted: initialWanted.filter((c) => c !== "none"),
      whatsappText: (lead.whatsapp_text || "").trim(),
      consentChecked: Boolean(lead.whatsapp_consent_at),
      result: lead.result || "",
    };

    setActiveTab(0);
    setClaimedBy(lead.claimed_by || null);
    setProducts(lead.products || []);
    setMachinesNow(lead.machines_now || []);
    setMachinesWanted(initialWanted);
    setWhatsappText(lead.whatsapp_text || "");
    setConsentChecked(Boolean(lead.whatsapp_consent_at));
    setWhatsappOpened(alreadyCompletedInDb);
    setResult(lead.result || "");
    setSavedSnapshot(snapshot);
    setFeedback(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leadId]);

  const govName = useMemo(() => {
    const govId = lead?.organization?.governorate_id;
    if (!govId) return lead?.organization?.address || "غير محدد";
    const found = (lookups?.governorates ?? []).find((g) => g.id === govId);
    return found?.name_ar || lead?.organization?.address || "غير محدد";
  }, [lookups?.governorates, lead]);

  const claimedByName = useMemo(() => {
    if (!claimedBy) return "غير مستلم";
    const emp = (lookups?.employees ?? []).find((e) => e.id === claimedBy);
    return emp?.full_name || "موظف";
  }, [lookups?.employees, claimedBy]);

  if (!lead) return null;

  const resultMeta = getOyaResultMeta(result || lead.result);
  const canCall = isPhoneDevice();
  const isConverted = Boolean(lead.converted_request_id);

  // إزالة "none" من machines_wanted قبل إرسالها لـ OYA أو حفظها في العمود
  const cleanWantedForOya = machinesWanted.filter((c) => c !== "none");

  // مقارنة التغييرات الفعلية مع آخر نسخة محفوظة في الداتابيز
  const hasChanges = savedSnapshot
    ? claimedBy !== savedSnapshot.claimedBy ||
      !arraysEqual(products, savedSnapshot.products) ||
      !arraysEqual(machinesNow, savedSnapshot.machinesNow) ||
      !arraysEqual(cleanWantedForOya, savedSnapshot.machinesWanted) ||
      whatsappText.trim() !== savedSnapshot.whatsappText ||
      consentChecked !== savedSnapshot.consentChecked ||
      result !== savedSnapshot.result
    : false;

  // التسلسل الإجباري في المتصفح (كلها بتتجمع في ريكويست حفظ واحد فقط!)
  const isClaimed = Boolean(claimedBy);
  const hasMachinesSelected = isClaimed && machinesWanted.length > 0;
  const hasWhatsappText = hasMachinesSelected && Boolean(whatsappText.trim());
  const hasConsent = hasWhatsappText && consentChecked;
  const hasSentWhatsapp = hasConsent && whatsappOpened;
  const hasResult = hasSentWhatsapp && Boolean(result);

  const canSave = hasResult && hasChanges;
  const canConvert = hasResult && !hasChanges;

  const handleClaimLocal = () => {
    setClaimedBy(user?.id || null);
    setFeedback({
      type: "info",
      text: "تم الاستلام مؤقتاً في المتصفح — سيُحفظ كل شيء في ريكويست واحد عند الضغط على «7. حفظ التعديلات»",
    });
  };

  const handleGenerateMessage = async () => {
    if (!hasMachinesSelected) {
      setActiveTab(0);
      setFeedback({
        type: "warning",
        text: "يرجى استلام العميل واختيار الماكينات المطلوبة أولاً",
      });
      return;
    }

    setFeedback(null);
    setGenerating(true);
    try {
      const data = await requestOyaMessage({
        external_id: lead.external_id,
        products,
        machines_now: machinesNow,
        machines_wanted: cleanWantedForOya,
      });

      const fileLines =
        Array.isArray(data?.files) && data.files.length > 0
          ? `\n\n${data.files.map((f) => `${f.title || "رابط"}: ${f.url}`).join("\n")}`
          : "";

      const combined = `${(data?.message || "").trim()}${fileLines}`.trim();
      if (combined) {
        setWhatsappText(combined);
      }

      setFeedback({
        type: "success",
        text: "تم توليد الرسالة ودمج الروابط في المتصفح — ستُحفظ مع باقي البيانات عند الضغط على «حفظ التعديلات»",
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

  const handleOpenWhatsApp = () => {
    const url = buildWhatsAppUrlWithText(lead.phone, whatsappText.trim());
    if (!url) return;
    if (isAndroidDevice()) {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
    setWhatsappOpened(true);
    setFeedback({
      type: "info",
      text: "تم فتح واتساب بيزنس — اختر نتيجة التواصل ثم اضغط «حفظ التعديلات»",
    });
  };

  const handleSave = async () => {
    if (!canSave) return;
    setFeedback(null);
    try {
      await updateMutation.mutateAsync({
        externalId: lead.external_id,
        patch: {
          claimed_by: claimedBy,
          products,
          machines_now: machinesNow,
          machines_wanted: cleanWantedForOya,
          whatsapp_text: whatsappText.trim() || null,
          result: result || null,
          whatsapp_consent_at: consentChecked
            ? lead.whatsapp_consent_at || new Date().toISOString()
            : null,
        },
      });
      setSavedSnapshot({
        claimedBy,
        products: [...products],
        machinesNow: [...machinesNow],
        machinesWanted: [...cleanWantedForOya],
        whatsappText: whatsappText.trim(),
        consentChecked,
        result,
      });
      setFeedback({
        type: "success",
        text: "تم حفظ كل البيانات في ريكويست واحد بنجاح — يمكنك الآن الضغط على «تحويل لطلب»",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        text: err.message || "حدث خطأ أثناء الحفظ",
      });
    }
  };

  const draftLead = {
    ...lead,
    claimed_by: claimedBy,
    products,
    machines_now: machinesNow,
    machines_wanted: cleanWantedForOya,
    whatsapp_text: whatsappText,
  };

  const stepChips = [
    { label: "1. استلام", done: isClaimed },
    { label: "2. الماكينات", done: hasMachinesSelected },
    { label: "3. الرسالة", done: hasWhatsappText },
    { label: "4. موافقة", done: hasConsent },
    { label: "5. إرسال واتساب", done: hasSentWhatsapp },
    { label: "6. النتيجة", done: hasResult },
    { label: "7. حفظ", done: canConvert },
  ];

  return (
    <>
      <Drawer
        anchor="right"
        open={Boolean(lead)}
        onClose={onClose}
        PaperProps={{
          sx: {
            width: { xs: "100%", sm: 680, md: 740 },
            maxWidth: "100vw",
            display: "flex",
            flexDirection: "column",
          },
        }}
      >
        {/* Header */}
        <Box sx={{ px: 2.5, pt: 2, pb: 1, borderBottom: 1, borderColor: "divider" }}>
          <Stack
            direction="row"
            sx={{
              alignItems: "flex-start",
              justifyContent: "space-between",
              gap: 1,
            }}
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
                {isConverted && (
                  <Chip
                    size="small"
                    color="success"
                    variant="outlined"
                    icon={<CheckCircleOutlinedIcon />}
                    label={`تم التحويل (#${lead.converted_request_id})`}
                  />
                )}
              </Stack>
            </Box>
            <IconButton onClick={onClose} size="small">
              <CloseIcon />
            </IconButton>
          </Stack>

          <Tabs
            value={activeTab}
            onChange={(_, val) => {
              if (val === 1 && !hasMachinesSelected) return;
              setActiveTab(val);
            }}
            sx={{ mt: 1, minHeight: 40 }}
          >
            <Tab
              label="1. المكالمة والتأهيل"
              sx={{ minHeight: 40, py: 0.5, fontWeight: 600 }}
            />
            <Tab
              label="2. الواتساب والنتيجة"
              disabled={!hasMachinesSelected}
              sx={{ minHeight: 40, py: 0.5, fontWeight: 600 }}
            />
          </Tabs>

          {!isConverted && (
            <Stack
              direction="row"
              spacing={0.75}
              sx={{
                mt: 1,
                mb: 0.5,
                flexWrap: "wrap",
                gap: 0.5,
                alignItems: "center",
              }}
            >
              {stepChips.map((step) => (
                <Chip
                  key={step.label}
                  size="small"
                  color={step.done ? "success" : "default"}
                  variant={step.done ? "filled" : "outlined"}
                  icon={
                    step.done ? (
                      <CheckCircleOutlinedIcon />
                    ) : (
                      <RadioButtonUncheckedIcon />
                    )
                  }
                  label={step.label}
                />
              ))}
            </Stack>
          )}
        </Box>

        {/* Body */}
        <Box sx={{ p: 2.5, overflowY: "auto", flex: 1 }}>
          <Stack spacing={2}>
            {feedback && (
              <Alert severity={feedback.type} onClose={() => setFeedback(null)}>
                {feedback.text}
              </Alert>
            )}

            {activeTab === 0 && (
              <Stack spacing={2}>
                <Box
                  sx={{
                    p: 1.75,
                    borderRadius: 2,
                    border: 1,
                    borderColor: "divider",
                    bgcolor: "action.hover",
                  }}
                >
                  <Stack spacing={1.25}>
                    <Stack
                      direction="row"
                      sx={{
                        alignItems: "center",
                        justifyContent: "space-between",
                        flexWrap: "wrap",
                        gap: 1,
                      }}
                    >
                      <Box>
                        <Typography variant="body2" fontWeight={700} dir="ltr">
                          {lead.phone}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {govName}
                        </Typography>
                      </Box>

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
                        {!isClaimed ? (
                          <Button
                            size="small"
                            variant="contained"
                            onClick={handleClaimLocal}
                          >
                            1. استلام الليد
                          </Button>
                        ) : (
                          <Chip
                            size="small"
                            color="success"
                            variant="outlined"
                            label={
                              lead.claimed_by
                                ? `المستلم: ${claimedByName}`
                                : `مستلم (بانتظار الحفظ): ${claimedByName}`
                            }
                          />
                        )}
                      </Stack>
                    </Stack>

                    <Divider />

                    <Box>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="primary.main"
                      >
                        جملة افتتاحية للمكالمة
                      </Typography>
                      <Typography variant="body2">
                        {lead.opening_line}
                      </Typography>
                    </Box>

                    <Box>
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="text.secondary"
                      >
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
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.4,
                          }}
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
                          sx={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 0.4,
                          }}
                        >
                          الموقع <OpenInNewIcon sx={{ fontSize: 13 }} />
                        </Link>
                      )}
                    </Stack>
                  </Stack>
                </Box>

                {!isClaimed && (
                  <Alert severity="info">
                    اضغط <strong>«1. استلام الليد»</strong> أولاً لفتح خطوة اختيار الماكينات والمنتجات.
                  </Alert>
                )}

                <Autocomplete
                  multiple
                  size="small"
                  disabled={!isClaimed}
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
                  disabled={!isClaimed}
                  options={OYA_MACHINES}
                  getOptionLabel={(opt) => opt.label}
                  value={OYA_MACHINES.filter((m) =>
                    machinesNow.includes(m.code),
                  )}
                  onChange={(_, val) => setMachinesNow(applySoloNone(val))}
                  renderInput={(params) => (
                    <TextField {...params} label="الماكينات الحالية لدى العميل" />
                  )}
                />

                <Autocomplete
                  multiple
                  size="small"
                  disabled={!isClaimed}
                  options={OYA_MACHINES_WANTED}
                  getOptionLabel={(opt) => opt.label}
                  value={OYA_MACHINES_WANTED.filter((m) =>
                    machinesWanted.includes(m.code),
                  )}
                  onChange={(_, val) => setMachinesWanted(applySoloNone(val))}
                  renderInput={(params) => (
                    <TextField
                      {...params}
                      required
                      error={isClaimed && machinesWanted.length === 0}
                      label="2. الماكينات المطلوبة *"
                      helperText={
                        !isClaimed
                          ? "تُفتح بعد استلام العميل"
                          : machinesWanted.length === 0
                            ? "إجباري: اختر الماكينة أو «لا يوجد طلب ماكينة حالياً»"
                            : "اختيار «لا يوجد» لا يُرسل كقيمة لـ OYA"
                      }
                    />
                  )}
                />

                <Box sx={{ display: "flex", justifyContent: "flex-end", pt: 0.5 }}>
                  <Button
                    variant="contained"
                    endIcon={<ArrowBackIcon />}
                    disabled={!hasMachinesSelected}
                    onClick={() => setActiveTab(1)}
                  >
                    التالي: الواتساب والنتيجة
                  </Button>
                </Box>
              </Stack>
            )}

            {activeTab === 1 && (
              <Stack spacing={2}>
                <Stack
                  direction="row"
                  sx={{
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                  }}
                >
                  <Typography variant="subtitle2" fontWeight={700}>
                    3. رسالة الواتساب والروابط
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
                    disabled={generating || !hasMachinesSelected}
                  >
                    {generating ? "جاري التوليد..." : "توليد من OYA"}
                  </Button>
                </Stack>

                <TextField
                  fullWidth
                  multiline
                  minRows={6}
                  maxRows={12}
                  size="small"
                  disabled={!hasMachinesSelected}
                  placeholder="اكتب رسالة الواتساب هنا أو اضغط «توليد من OYA» (تُحفظ الرسالة مع الروابط تلقائياً في ريكويست الحفظ)"
                  value={whatsappText}
                  onChange={(e) => {
                    const nextVal = e.target.value;
                    setWhatsappText(nextVal);
                    if (!nextVal.trim()) {
                      setConsentChecked(false);
                      setWhatsappOpened(false);
                    }
                  }}
                />

                <FormControlLabel
                  disabled={!hasWhatsappText}
                  control={
                    <Checkbox
                      checked={consentChecked}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setConsentChecked(checked);
                        if (!checked) setWhatsappOpened(false);
                      }}
                      size="small"
                    />
                  }
                  label={
                    <Typography variant="body2">
                      4. العميل وافق على استقبال رسالة واتساب
                    </Typography>
                  }
                />

                <Button
                  variant={hasSentWhatsapp ? "outlined" : "contained"}
                  color="success"
                  startIcon={<WhatsAppIcon />}
                  disabled={!hasConsent}
                  onClick={handleOpenWhatsApp}
                >
                  5. فتح واتساب بيزنس وإرسال الرسالة
                </Button>

                <Divider />

                <TextField
                  select
                  required
                  disabled={!hasSentWhatsapp}
                  error={hasSentWhatsapp && !result}
                  fullWidth
                  size="small"
                  label="6. نتيجة التواصل (OYA Result) *"
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                  helperText={
                    !hasSentWhatsapp
                      ? "تُفتح بعد الضغط على إرسال رسالة الواتساب"
                      : !result
                        ? "اختر النتيجة لفتح زرار «حفظ التعديلات»"
                        : undefined
                  }
                >
                  <MenuItem value="">— اختر النتيجة —</MenuItem>
                  {OYA_RESULTS.map((r) => (
                    <MenuItem key={r.code} value={r.code}>
                      {r.label}
                    </MenuItem>
                  ))}
                </TextField>
              </Stack>
            )}
          </Stack>
        </Box>

        {/* Footer */}
        <Box sx={{ p: 2, borderTop: 1, borderColor: "divider" }}>
          {!isConverted && !hasResult && (
            <Typography
              variant="caption"
              color="text.secondary"
              sx={{ display: "block", mb: 1 }}
            >
              كل الخطوات بتتجمع في المتصفح وتُرسل في ريكويست واحد فقط عند الضغط على «7. حفظ التعديلات».
            </Typography>
          )}
          <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
            <Button
              fullWidth
              variant="contained"
              startIcon={<SaveOutlinedIcon />}
              disabled={!canSave || updateMutation.isPending}
              onClick={handleSave}
            >
              {updateMutation.isPending ? "جاري الحفظ..." : "7. حفظ التعديلات"}
            </Button>
            <Button
              fullWidth
              variant={isConverted ? "text" : "outlined"}
              color={isConverted ? "success" : "secondary"}
              disabled={!isConverted && !canConvert}
              startIcon={
                isConverted ? (
                  <CheckCircleOutlinedIcon />
                ) : (
                  <AssignmentTurnedInOutlinedIcon />
                )
              }
              onClick={() => setConvertOpen(true)}
            >
              {isConverted
                ? `تم التحويل (#${lead.converted_request_id})`
                : "8. تحويل لطلب"}
            </Button>
          </Stack>
        </Box>
      </Drawer>

      <ConvertOyaLeadDialog
        open={convertOpen}
        lead={draftLead}
        onClose={() => setConvertOpen(false)}
        onConverted={() => {
          setFeedback({
            type: "success",
            text: "تم تحويل العميل لطلب بنجاح وتحديث سجل الطلبات والملاحظات",
          });
        }}
      />
    </>
  );
}
