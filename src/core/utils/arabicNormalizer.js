/**
 * توحيد النص العربي ليطابق دالة public.normalize_arabic في قاعدة البيانات
 */
export const normalizeArabic = (text = "") =>
  text
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/\s+/g, " ");
