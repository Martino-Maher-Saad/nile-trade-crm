export const MOCK_DAILY_REPORTS = [
  {
    report_date: "2026-12-03",
    user_id: "u-sales-1",
    status: "pending_approval",
    is_late: true,
    reviewed_by: null,
    reviewed_at: null,
    items: [
      {
        start: "09:00",
        end: "11:00",
        category_id: 1,
        request_id: 42,
        note: "متابعة 6 عملاء في قطاع الدلتا",
      },
      {
        start: "11:30",
        end: "13:30",
        category_id: 2,
        request_id: 42,
        note: "تجهيز عرض سعر سورتكس CY-4",
      },
    ],
  },
  {
    report_date: "2026-12-02",
    user_id: "u-sales-2",
    status: "pending_approval",
    is_late: true,
    reviewed_by: null,
    reviewed_at: null,
    items: [
      {
        start: "10:00",
        end: "13:00",
        category_id: 3,
        request_id: 43,
        note: "معاينة مطاحن الدلتا المتحدة",
      },
    ],
  },
  {
    report_date: "2026-12-07",
    user_id: "u-sales-1",
    status: "approved",
    is_late: false,
    reviewed_by: null,
    reviewed_at: null,
    items: [
      {
        start: "09:30",
        end: "11:00",
        category_id: 1,
        request_id: 41,
        note: "تأكيد استلام الدفعة المقدمة من مضرب البركة",
      },
    ],
  },
];
