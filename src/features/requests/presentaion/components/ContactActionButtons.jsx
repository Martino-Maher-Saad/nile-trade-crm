import { memo } from "react";
import { IconButton, Stack, Tooltip } from "@mui/material";
import PhoneOutlinedIcon from "@mui/icons-material/PhoneOutlined";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { useQueryClient } from "@tanstack/react-query";
import {
  isAndroidDevice,
  isPhoneDevice,
  sanitizeDigitsOnly,
  toWhatsAppUrl,
} from "../../../../core/utils/phoneUtils";
import { logContactActionRpc } from "../../data/requestsDataSource";

const ContactActionButtons = memo(function ContactActionButtons({
  requestId,
  phone,
  size = "small",
}) {
  const queryClient = useQueryClient();
  const cleanPhone = sanitizeDigitsOnly(phone);
  const waUrl = toWhatsAppUrl(cleanPhone);
  const showCall = isPhoneDevice();

  if (!cleanPhone || !requestId) return null;

  const logAction = (channel) => {
    logContactActionRpc({ requestId, channel })
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["daily-reports", "list"] });
      })
      .catch(() => {
        // لا نمنع فتح الاتصال أو الواتساب لو فشل التسجيل
      });
  };

  const handleCall = (e) => {
    e.stopPropagation();
    logAction("call");
    window.location.href = `tel:${cleanPhone}`;
  };

  const handleWhatsApp = (e) => {
    e.stopPropagation();
    logAction("whatsapp");
    if (isAndroidDevice()) {
      window.location.href = waUrl;
    } else {
      window.open(waUrl, "_blank", "noopener,noreferrer");
    }
  };

  return (
    <Stack direction="row" spacing={0.25} sx={{ alignItems: "center" }}>
      {showCall && (
        <Tooltip title="اتصال تليفون">
          <IconButton size={size} color="primary" onClick={handleCall}>
            <PhoneOutlinedIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title="مراسلة واتساب">
        <IconButton size={size} color="success" onClick={handleWhatsApp}>
          <WhatsAppIcon fontSize="small" />
        </IconButton>
      </Tooltip>
    </Stack>
  );
});

export default ContactActionButtons;
