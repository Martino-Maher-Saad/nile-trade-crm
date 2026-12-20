import { normalizeArabic } from "../../../core/utils/arabicNormalizer";
import { sanitizeDigitsOnly } from "../../../core/utils/phoneUtils";

const ARABIC_DIGITS_MAP = {
  "٠": "0",
  "١": "1",
  "٢": "2",
  "٣": "3",
  "٤": "4",
  "٥": "5",
  "٦": "6",
  "٧": "7",
  "٨": "8",
  "٩": "9",
  "۰": "0",
  "۱": "1",
  "۲": "2",
  "۳": "3",
  "۴": "4",
  "۵": "5",
  "۶": "6",
  "۷": "7",
  "۸": "8",
  "۹": "9",
};

export const toEnglishDigits = (value) =>
  String(value ?? "").replace(/[٠-٩۰-۹]/g, (d) => ARABIC_DIGITS_MAP[d] ?? d);

/**
 * Extracts primary phone and optional extra phones from an Excel cell.
 * Handles Arabic digits, multiple numbers separated by /, -, comma, or newline.
 */
export const parseExcelPhones = (rawValue) => {
  const normalized = toEnglishDigits(rawValue).trim();
  if (!normalized) return { primaryPhone: "", extraPhones: [] };

  const parts = normalized
    .split(/[/\\,\n،؛|]+/)
    .map((part) => sanitizeDigitsOnly(part))
    .filter((digits) => digits.length >= 7);

  if (parts.length > 0) {
    const unique = [...new Set(parts)];
    return {
      primaryPhone: unique[0],
      extraPhones: unique.slice(1),
    };
  }

  const single = sanitizeDigitsOnly(normalized);
  return {
    primaryPhone: single.length >= 7 ? single : "",
    extraPhones: [],
  };
};

const COLUMN_HINTS = {
  leadName: ["اسم العميل", "العميل", "الشركة", "client", "name", "customer"],
  address: ["العنوان", "address", "location", "المكان"],
  phone: ["تليفون", "هاتف", "موبايل", "جوال", "رقم", "phone", "mobile"],
  primaryRequest: ["المعدات", "الطلب", "المطلوب", "request", "equipment"],
  assignee: ["المهندس", "المسئول", "المسؤول", "الموظف", "engineer", "assigned"],
  department: ["القسم", "department", "dept"],
  note: ["ملاحظات", "ملاحظة", "note", "notes"],
};

export const autoDetectColumns = (headers = []) => {
  const mapping = {
    leadName: "",
    address: "",
    phone: "",
    primaryRequest: "",
    assignee: "",
    department: "",
    note: "",
  };

  for (const [field, keywords] of Object.entries(COLUMN_HINTS)) {
    const match = headers.find((header) => {
      const h = normalizeArabic(header);
      return keywords.some((kw) => h.includes(normalizeArabic(kw)));
    });
    if (match) mapping[field] = match;
  }

  return mapping;
};

/**
 * Exact match only (after Arabic normalization) against the primary name
 * or any saved alias in `candidate.aliases`.
 */
export const autoMatchByName = (rawName, candidates = [], nameKey = "name_ar") => {
  const target = normalizeArabic(rawName);
  if (!target) return "";

  const matched = candidates.find((c) => {
    if (normalizeArabic(c[nameKey]) === target) return true;
    const aliases = Array.isArray(c.aliases) ? c.aliases : [];
    return aliases.some((alias) => normalizeArabic(alias) === target);
  });

  return matched ? String(matched.id) : "";
};
