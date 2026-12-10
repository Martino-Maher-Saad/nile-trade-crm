import {
  checkReportExists,
  deleteDailyReportByKey,
  fetchDailyReports,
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
  const exists = await checkReportExists(userId, reportDate);
  if (exists) {
    throw new Error(
      "تم إرسال تقرير هذا اليوم مسبقاً ولا يمكن تكراره أو تعديله",
    );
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
