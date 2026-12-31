import { supabase } from "../../../core/lib/supabaseClient";

export const fetchDailyReports = async ({
  page = 0,
  pageSize = 31,
  userId = null,
  userIds = null,
  reportDate = null,
  dateFrom = null,
  dateTo = null,
} = {}) => {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("daily_reports")
    .select(
      "report_date, user_id, items, system_actions, status, is_late, reviewed_by, reviewed_at, created_at",
      { count: "exact" },
    );

  if (userId) {
    query = query.eq("user_id", userId);
  } else if (Array.isArray(userIds) && userIds.length > 0) {
    query = query.in("user_id", userIds);
  }
  if (reportDate) {
    query = query.eq("report_date", reportDate);
  } else {
    if (dateFrom) query = query.gte("report_date", dateFrom);
    if (dateTo) query = query.lte("report_date", dateTo);
  }

  const { data, error, count } = await query
    .order("report_date", { ascending: false })
    .order("created_at", { ascending: false })
    .range(from, to);

  if (error) throw error;

  return {
    rows: data ?? [],
    totalCount: count ?? 0,
  };
};

export const fetchReportItemsState = async (userId, reportDate) => {
  const { data, error } = await supabase
    .from("daily_reports")
    .select("report_date, items")
    .eq("user_id", userId)
    .eq("report_date", reportDate)
    .maybeSingle();

  if (error) throw error;
  if (!data) return { exists: false, hasManualItems: false };

  return {
    exists: true,
    hasManualItems: Array.isArray(data.items) && data.items.length > 0,
  };
};

export const insertDailyReport = async (payload) => {
  const { data, error } = await supabase
    .from("daily_reports")
    .insert(payload)
    .select("report_date, user_id")
    .single();

  if (error) throw error;
  return data;
};

export const updateDailyReportItems = async ({ reportDate, userId, items }) => {
  const { error } = await supabase
    .from("daily_reports")
    .update({ items })
    .eq("report_date", reportDate)
    .eq("user_id", userId);

  if (error) throw error;
};

export const deleteDailyReportByKey = async ({ reportDate, userId }) => {
  const { error } = await supabase
    .from("daily_reports")
    .delete()
    .eq("report_date", reportDate)
    .eq("user_id", userId);

  if (error) throw error;
};
