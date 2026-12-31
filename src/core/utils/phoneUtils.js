/**
 * يحوّل الأرقام العربية إلى إنجليزية ويزيل أي رموز أو حروف أو مسافات
 * بحيث يتبقى أرقام فقط (0-9).
 */
export const sanitizeDigitsOnly = (value = "") =>
  String(value)
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/\D/g, "");

/**
 * يتحقق من أن الجهاز موبايل حقيقي (Android / iPhone / ...) وليس متصفح كمبيوتر مصغّر.
 */
export const isPhoneDevice = () => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const isMobileUA = /Android|iPhone|iPod|Windows Phone/i.test(ua);
  const hasTouch = navigator.maxTouchPoints > 0;
  return isMobileUA && hasTouch;
};

export const isAndroidDevice = () => {
  if (typeof navigator === "undefined") return false;
  return /Android/i.test(navigator.userAgent || "");
};

/**
 * يحوّل رقم التليفون إلى رابط اتصال (يضيف +20 للأرقام المصرية 01XXXXXXXXX).
 */
export const toTelUrl = (phone = "") => {
  const digits = sanitizeDigitsOnly(phone);
  if (!digits) return "";
  if (digits.length === 11 && digits.startsWith("01")) {
    return `tel:+2${digits}`;
  }
  return `tel:${digits}`;
};

/**
 * يحوّل رقم التليفون إلى رابط واتساب جاهز (يضيف كود مصر 2 للأرقام 01XXXXXXXXX).
 * على أندرويد يفتح واتساب بيزنس مباشرة (com.whatsapp.w4b) مع fallback لـ wa.me.
 */
export const toWhatsAppUrl = (phone = "") => {
  const digits = sanitizeDigitsOnly(phone);
  if (!digits) return "";
  const waPhone =
    digits.length === 11 && digits.startsWith("01") ? `2${digits}` : digits;
  const fallback = `https://wa.me/${waPhone}`;
  if (isAndroidDevice()) {
    return `intent://send?phone=${waPhone}#Intent;scheme=whatsapp;package=com.whatsapp.w4b;S.browser_fallback_url=${encodeURIComponent(fallback)};end`;
  }
  return fallback;
};
