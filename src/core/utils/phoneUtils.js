/**
 * يحوّل الأرقام العربية إلى إنجليزية ويزيل أي رموز أو حروف أو مسافات
 * بحيث يتبقى أرقام فقط (0-9).
 */
export const sanitizeDigitsOnly = (value = "") =>
  String(value)
    .replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d))
    .replace(/\D/g, "");
