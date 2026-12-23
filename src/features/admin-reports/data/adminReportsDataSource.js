import { supabase } from "../../../core/lib/supabaseClient";

export const fetchDailyReportsRange = async ({
  fromDate,
  toDate,
  userId = null,
}) => {
  let query = supabase
    .from("daily_reports")
    .select("report_date, user_id, items, system_actions, status")
    .gte("report_date", fromDate)
    .lte("report_date", toDate);

  if (userId) {
    query = query.eq("user_id", userId);
  }

  const { data, error } = await query.order("report_date", {
    ascending: false,
  });

  if (error) throw error;
  return data ?? [];
};
