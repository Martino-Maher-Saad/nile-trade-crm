export const MOCK_REQUESTS = [
  {
    id: 42, // يعرض SAL-0042
    request_type_id: 1,
    stage_id: 4, // عرض سعر مرسل
    lead_phone: "01012345678",
    organization_id: 14,
    assigned_to: "u-sales-1",
    primary_product_id: 40, // سورتكس CY
    secondary_product_id: 1, // غربال هزاز
    details: {
      description:
        "العميل يطلب ماكينة سورتكس CY بطاقة إنتاجية 4 طن/ساعة مع ضاغط هواء مرفق وتدريب طاقم التشغيل بالمضرب.",
      custom_product_note: null,
      image_url: null,
      quotes: [
        {
          title: "عرض سعر سورتكس CY-4 — النسخة النهائية PDF",
          url: "https://drive.google.com/example",
          amount: 1450000,
          date: "2026-12-04",
        },
      ],
    },
    history_points: [
      {
        at: "2026-12-01 09:40:00",
        by: "الاستقبال",
        stage: "جديد",
        note: "استفسار هاتفي وارد لطلب ماكينة فرز أرز سورتكس CY.",
      },
      {
        at: "2026-12-02 11:00:00",
        by: "أحمد المنشاوي",
        stage: "تم التواصل",
        note: "تم تحويل الطلب إلى م. كريم صلاح (مسؤول قطاع الدقهلية).",
      },
      {
        at: "2026-12-04 14:15:00",
        by: "م. كريم صلاح",
        stage: "عرض سعر مرسل",
        note: "تم إرسال عرض سعر سورتكس CY-4 عبر الواتساب وتأكيد استلامه مع م. طارق.",
      },
    ],
    last_activity_at: "2026-12-04 14:15:00",
    created_at: "2026-12-01 09:40:00",
  },
  {
    id: 43, // MNT-0043
    request_type_id: 2,
    stage_id: 10, // زيارة مهندس مجدولة
    lead_phone: "01223456789",
    organization_id: 15,
    assigned_to: "u-sales-2",
    primary_product_id: 14, // قشارة بنوماتيكية DRH
    secondary_product_id: null,
    details: {
      description:
        "مراجعة حساسات ضغط الهواء بالقشارة البنوماتيكية وتغيير الكاوتشات.",
      custom_product_note: "حساسات ضغط هواء",
      image_url: null,
      quotes: [],
    },
    history_points: [
      {
        at: "2026-12-06 10:00:00",
        by: "م. حسام الدين",
        stage: "مفتوح",
        note: "اتصال من أ. محمود الشناوي بخصوص عطل في ضغط القشارة.",
      },
      {
        at: "2026-12-07 11:00:00",
        by: "م. حسام الدين",
        stage: "زيارة مهندس مجدولة",
        note: "تم تحديد موعد زيارة الفني يوم الثلاثاء.",
      },
    ],
    last_activity_at: "2026-12-07 11:00:00",
    created_at: "2026-12-06 10:00:00",
  },
  {
    id: 44, // CMP-0044
    request_type_id: 3,
    stage_id: 15, // تصعيد عاجل
    lead_phone: "01119876543",
    organization_id: 16,
    assigned_to: "u-sales-3",
    primary_product_id: 52, // تعبئة Q9
    secondary_product_id: null,
    details: {
      description:
        "تأخير وصول قطع غيار ماكينة التعبئة Q9 عن الموعد المتفق عليه.",
      custom_product_note: null,
      image_url: null,
      quotes: [],
    },
    history_points: [
      {
        at: "2026-12-07 09:00:00",
        by: "م. سارة نبيل",
        stage: "تصعيد عاجل",
        note: "العميل مستعجل جداً على قطع الغيار وتم التصعيد للإدارة.",
      },
    ],
    last_activity_at: "2026-12-07 09:00:00",
    created_at: "2026-12-07 09:00:00",
  },
  {
    id: 41, // SAL-0041
    request_type_id: 1,
    stage_id: 6, // مغلق — تم التعاقد
    lead_phone: "01098765432",
    organization_id: null,
    assigned_to: "u-sales-1",
    primary_product_id: null, // اختار "أخرى"
    secondary_product_id: null,
    details: {
      description: "تعديل خط سير قديم + سيور ناقلة بطول 6 متر.",
      custom_product_note: "أخرى — سيور ناقلة خاصة",
      image_url: null,
      quotes: [],
    },
    history_points: [
      {
        at: "2026-12-05 16:20:00",
        by: "م. كريم صلاح",
        stage: "مغلق — تم التعاقد",
        note: "تم التوقيع ودفع العربون.",
      },
    ],
    last_activity_at: "2026-12-05 16:20:00",
    created_at: "2026-11-28 12:00:00",
  },
  {
    id: 31, // MNT-0031 (طلب تاني لنفس مؤسسة مضرب النيل لتجربة تعدد الطلبات)
    request_type_id: 2,
    stage_id: 12, // تم الإصلاح
    lead_phone: "01055443322",
    organization_id: 14,
    assigned_to: "u-sales-2",
    primary_product_id: 19,
    secondary_product_id: null,
    details: {
      description: "صيانة دورية لخط التبييض ومعايرة السير الناقل.",
      custom_product_note: null,
      image_url: null,
      quotes: [],
    },
    history_points: [
      {
        at: "2026-12-03 10:30:00",
        by: "أ. سامي العشري",
        stage: "تم الإصلاح",
        note: "إتمام معايرة الحساسات وتغيير السير الناقل بالمضرب.",
      },
    ],
    last_activity_at: "2026-12-03 10:30:00",
    created_at: "2026-12-02 10:00:00",
  },
];
