import { memo, useMemo, useState } from "react";
import {
  IconButton,
  ListItemText,
  Menu,
  MenuItem,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import ArrowDropDownIcon from "@mui/icons-material/ArrowDropDown";
import { useQueryClient } from "@tanstack/react-query";
import {
  isAndroidDevice,
  isPhoneDevice,
  sanitizeDigitsOnly,
  toTelUrl,
  toWhatsAppUrl,
} from "../../../../core/utils/phoneUtils";
import { logContactActionRpc } from "../../data/requestsDataSource";

const ContactActionButtons = memo(function ContactActionButtons({
  requestId,
  phone,
  whatsappPhone = "",
  extraPhones = [],
  size = "small",
}) {
  const queryClient = useQueryClient();
  const [menuAnchor, setMenuAnchor] = useState(null);

  const cleanPrimary = sanitizeDigitsOnly(phone);
  const cleanWa = sanitizeDigitsOnly(whatsappPhone);
  const showCall = isPhoneDevice();

  // تجميع أرقام العميل بدون تكرار: الواتساب أولاً، ثم الأساسي، ثم الإضافي
  const waOptions = useMemo(() => {
    const seen = new Set();
    const list = [];

    const pushOpt = (raw, label) => {
      const clean = sanitizeDigitsOnly(raw);
      if (!clean || seen.has(clean)) return;
      seen.add(clean);
      list.push({ phone: clean, label });
    };

    if (cleanWa) pushOpt(cleanWa, "واتساب");
    if (cleanPrimary) pushOpt(cleanPrimary, "أساسي");
    if (Array.isArray(extraPhones)) {
      for (const extra of extraPhones) {
        pushOpt(extra, "إضافي");
      }
    }
    return list;
  }, [cleanPrimary, cleanWa, extraPhones]);

  if (!requestId || (!cleanPrimary && waOptions.length === 0)) return null;

  const logAction = (channel) => {
    logContactActionRpc({ requestId, channel })
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["daily-reports", "list"] });
      })
      .catch(() => {
        // لا نمنع فتح الاتصال أو الواتساب لو فشل التسجيل
      });
  };

  const openWhatsApp = (targetPhone) => {
    const waUrl = toWhatsAppUrl(targetPhone);
    if (!waUrl) return;
    logAction("whatsapp");
    if (isAndroidDevice()) {
      window.location.href = waUrl;
    } else {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleCall = (e) => {
    e.stopPropagation();
    const telUrl = toTelUrl(cleanPrimary);
    if (!telUrl) return;
    logAction("call");
    window.location.href = telUrl;
  };

  const handleWhatsAppClick = (e) => {
    e.stopPropagation();
    if (waOptions.length === 0) return;

    // لو فيه رقم واتساب صريح أو رقم وحيد → يفتح مباشرة بضغطة واحدة
    if (cleanWa || waOptions.length === 1) {
      openWhatsApp(waOptions[0].phone);
      return;
    }

    // لو مفيش واتساب محدد وفيه أكتر من رقم → يفتح قائمة اختيار
    setMenuAnchor(e.currentTarget);
  };

  const handleOpenMenu = (e) => {
    e.stopPropagation();
    setMenuAnchor(e.currentTarget);
  };

  const handleCloseMenu = (e) => {
    e?.stopPropagation?.();
    setMenuAnchor(null);
  };

  const showDropdownArrow = Boolean(cleanWa && waOptions.length > 1);
  const waTooltip = cleanWa
    ? `واتساب (${cleanWa})`
    : waOptions.length > 1
      ? "اختر رقم الواتساب"
      : "مراسلة واتساب";

  return (
    <Stack direction="row" spacing={0} sx={{ alignItems: "center" }}>
      {showCall && cleanPrimary && (
        <Tooltip title="اتصال بالرقم الأساسي">
          <IconButton size={size} color="primary" onClick={handleCall}>
            <PhoneOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}

      {waOptions.length > 0 && (
        <>
          <Tooltip title={waTooltip}>
            <IconButton size={size} color="success" onClick={handleWhatsAppClick}>
              <WhatsAppIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          {showDropdownArrow && (
            <Tooltip title="إرسال لرقم آخر">
              <IconButton
                size="small"
                color="success"
                onClick={handleOpenMenu}
                sx={{ px: 0, ml: -0.5 }}
              >
                <ArrowDropDownIcon fontSize="small" />
              </IconButton>
            </Tooltip>
          )}

          <Menu
            anchorEl={menuAnchor}
            open={Boolean(menuAnchor)}
            onClose={handleCloseMenu}
            onClick={(e) => e.stopPropagation()}
          >
            {waOptions.map((opt) => (
              <MenuItem
                key={opt.phone}
                onClick={(e) => {
                  e.stopPropagation();
                  setMenuAnchor(null);
                  openWhatsApp(opt.phone);
                }}
              >
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} sx={{ alignItems: "center", justifyContent: "space-between", gap: 1.5 }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={700}>
                        {opt.label}
                      </Typography>
                      <Typography
                        variant="body2"
                        fontWeight={600}
                        dir="ltr"
                        style={{ direction: "ltr", fontFamily: "Inter, sans-serif" }}
                      >
                        {opt.phone}
                      </Typography>
                    </Stack>
                  }
                />
              </MenuItem>
            ))}
          </Menu>
        </>
      )}
    </Stack>
  );
});

export default ContactActionButtons;
