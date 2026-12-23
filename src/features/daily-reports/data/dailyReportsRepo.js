import {
  deleteDailyReportByKey,
  fetchDailyReports,
  fetchReportItemsState,
  insertDailyReport,
  updateDailyReportItems,
} from "./dailyReportsDataSource";
import { mapDailyReportRow } from "./dailyReportsMapper";

export const getDailyReports = async (filters, lookups) => {
  const { rows, totalCount } = await fetchDailyReports(filters);
  const employeesMap = new Map(
    (lookups?.employees ?? []).map((e) => [e.id, e]),
  );

  return {
    items: rows.map((row) => mapDailyReportRow(row, employeesMap)),
    totalCount,
  };
};

export const submitDailyReport = async ({ reportDate, userId, items }) => {
  const state = await fetchReportItemsState(userId, reportDate);

  if (state.hasManualItems) {
    throw new Error(
      "تم إرسال تقرير هذا اليوم مسبقاً ولا يمكن تكراره أو تعديله",
    );
  }

  // لو صف اليوم اتعمل تلقائياً بسبب نظام تسجيل الحركات (system_actions)،
  // نحدّث عمود items فقط بدون لمس system_actions
  if (state.exists) {
    await updateDailyReportItems({ reportDate, userId, items });
    return { report_date: reportDate, user_id: userId };
  }

  return insertDailyReport({
    report_date: reportDate,
    user_id: userId,
    items,
    status: "approved",
    is_late: false,
  });
};

export const editDailyReport = ({ reportDate, userId, items }) =>
  updateDailyReportItems({ reportDate, userId, items });

export const removeDailyReport = ({ reportDate, userId }) =>
  deleteDailyReportByKey({ reportDate, userId });
