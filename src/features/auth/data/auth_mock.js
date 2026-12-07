export const ROLES = [
  { id: 1, code: "admin", name: "أدمن" },
  { id: 2, code: "sales_manager", name: "مدير مبيعات" },
  { id: 3, code: "sales", name: "سيلز" },
  { id: 4, code: "marketing", name: "ماركتينج" },
];

export const PERMISSIONS = [
  { id: 1, code: "requests.view_all", name: "عرض جميع الطلبات" },
  { id: 2, code: "requests.view_own", name: "عرض طلباته فقط" },
  { id: 3, code: "requests.create", name: "إضافة طلب" },
  { id: 4, code: "requests.edit", name: "تعديل طلب" },
  { id: 5, code: "requests.delete", name: "حذف طلب" },
  { id: 6, code: "requests.transfer", name: "تحويل الطلبات" },
  { id: 7, code: "orgs.create", name: "إنشاء مؤسسة" },
  { id: 8, code: "reports.approve", name: "اعتماد التقارير المتأخرة" },
];

export const ROLE_PERMISSIONS = {
  admin: [
    "requests.view_all",
    "requests.create",
    "requests.edit",
    "requests.delete",
    "requests.transfer",
    "orgs.create",
    "reports.approve",
  ],
  sales_manager: [
    "requests.view_all",
    "requests.create",
    "requests.edit",
    "requests.transfer",
  ],
  sales: ["requests.view_own", "requests.create", "requests.edit"],
  marketing: ["requests.create"],
};

export const MOCK_PROFILES = [
  {
    id: "u-admin-1",
    full_name: "أحمد المنشاوي",
    phone: "01005585668",
    role_id: 2,
    role_code: "sales_manager",
    is_active: true,
    avatar_initials: "أم",
  },
  {
    id: "u-sales-1",
    full_name: "م. كريم صلاح",
    phone: "01011112222",
    role_id: 3,
    role_code: "sales",
    is_active: true,
    avatar_initials: "كس",
  },
  {
    id: "u-sales-2",
    full_name: "م. حسام الدين",
    phone: "01022223333",
    role_id: 3,
    role_code: "sales",
    is_active: true,
    avatar_initials: "حد",
  },
  {
    id: "u-sales-3",
    full_name: "م. سارة نبيل",
    phone: "01033334444",
    role_id: 3,
    role_code: "sales",
    is_active: true,
    avatar_initials: "سن",
  },
];
