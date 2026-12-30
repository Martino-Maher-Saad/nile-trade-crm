import { supabase } from "../../../core/lib/supabaseClient";

const inFlightRequests = new Map();

/**
 * Fetches aggregated dashboard snapshot via a single Postgres RPC.
 * Deduplicates concurrent calls for the same date range so refreshes /
 * React StrictMode never send more than 1 request.
 */
export const fetchDashboardSnapshot = async ({ fromDate, toDate }) => {
  const key = `${fromDate || ""}:${toDate || ""}`;
  if (inFlightRequests.has(key)) {
    return inFlightRequests.get(key);
  }

  const promise = (async () => {
    const { data, error } = await supabase.rpc("get_dashboard_snapshot", {
      p_from: fromDate || null,
      p_to: toDate || null,
    });
    if (error) throw error;
    return (
      data || {
        from_date: fromDate,
        to_date: toDate,
        scope_level: "self",
        managed_dept_ids: [],
        req_cubes: [],
        work_days: [],
      }
    );
  })().finally(() => {
    inFlightRequests.delete(key);
  });

  inFlightRequests.set(key, promise);
  return promise;
};
