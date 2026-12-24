export const OYA_RESULTS = [
  { code: "fits", label: "مناسب", color: "info" },
  { code: "interested", label: "مهتم", color: "primary" },
  { code: "no_answer", label: "لم يرد", color: "default" },
  { code: "doesnt_fit", label: "غير مناسب", color: "error" },
  { code: "already_client", label: "عميل حالي", color: "warning" },
  { code: "sold", label: "تم البيع", color: "success" },
];

export const OYA_PRODUCTS = [
  { code: "grains", label: "حبوب" },
  { code: "rice", label: "أرز" },
  { code: "legumes", label: "بقوليات" },
  { code: "seeds", label: "بذور" },
  { code: "sesame", label: "سمسم" },
  { code: "herbs", label: "أعشاب ونباتات طبية" },
  { code: "spices", label: "توابل وبهارات" },
  { code: "nuts", label: "مكسرات" },
  { code: "peanuts", label: "فول سوداني" },
  { code: "dates", label: "تمور" },
  { code: "fruit_veg", label: "خضروات وفواكه" },
  { code: "coffee", label: "بن" },
  { code: "flour", label: "دقيق" },
  { code: "feed", label: "أعلاف" },
];

export const OYA_MACHINES = [
  { code: "none", label: "لا يوجد حالياً" },
  { code: "color_sorter", label: "فرازة ألوان" },
  { code: "cleaning", label: "غربال / تنظيف" },
  { code: "packing", label: "ماكينة تعبئة وتغليف" },
  { code: "xray", label: "أشعة X-Ray / كشف معادن" },
  { code: "rice_mill", label: "مضرب أرز" },
  { code: "flour_mill", label: "مطحن دقيق" },
  { code: "grinder", label: "مطحنة / جرش" },
  { code: "feed_line", label: "خط أعلاف" },
  { code: "fruit_line", label: "خط فرز وتجهيز فاكهة" },
  { code: "date_prep", label: "خط تجهيز تمور" },
  { code: "oil_press", label: "معصرة زيوت" },
  { code: "silo", label: "صومعة تخزين" },
  { code: "compressor", label: "كمبروسور هواء" },
];

// يشمل "none" لإلزام المدير العام باختيار قيمة صريحة في الواجهة،
// وعند الإرسال لـ OYA يتم حذف "none" وإرسال مصفوفة فاضية [] حتى لا نخالف عقد OYA.
export const OYA_MACHINES_WANTED = [
  { code: "none", label: "لا يوجد طلب ماكينة حالياً" },
  ...OYA_MACHINES.filter((m) => m.code !== "none"),
];

const PRODUCT_MAP = new Map(OYA_PRODUCTS.map((p) => [p.code, p.label]));
const MACHINE_MAP = new Map([
  ...OYA_MACHINES.map((m) => [m.code, m.label]),
  ["none", "لا يوجد"],
]);
const RESULT_MAP = new Map(OYA_RESULTS.map((r) => [r.code, r]));

export const getOyaProductLabel = (code) => PRODUCT_MAP.get(code) || code;
export const getOyaMachineLabel = (code) => MACHINE_MAP.get(code) || code;
export const getOyaResultMeta = (code) =>
  RESULT_MAP.get(code) || { code: "", label: "غير محدد", color: "default" };
