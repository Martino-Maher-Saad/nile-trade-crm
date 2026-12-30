import { useCallback, useEffect, useState } from "react";
import { useAuth } from "../../auth/context/AuthContext";
import { fetchDashboardSnapshot } from "../data/dashboardDataSource";
import {
  getCairoRefreshSlot,
  readDashboardCache,
  writeDashboardCache,
} from "../utils/dashboardCache";

/**
 * Loads dashboard snapshot with strict localStorage caching:
 *  - Within the same Cairo AM/PM slot, refreshes NEVER hit Supabase (0 requests!).
 *  - Even on first load or force-refresh, concurrent calls are deduplicated to 1 request.
 */
export function useDashboardSnapshot({ fromDate, toDate }) {
  const { user } = useAuth();
  const userId = user?.id || "";
  const roleCode = user?.roleCode || "";

  const [snapshot, setSnapshot] = useState(null);
  const [fetchedAt, setFetchedAt] = useState(null);
  const [slot, setSlot] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadSnapshot = useCallback(
    async ({ force = false } = {}) => {
      if (!userId || !roleCode || !fromDate || !toDate) return;

      const params = { userId, roleCode, fromDate, toDate };
      const currentSlot = getCairoRefreshSlot();

      if (!force) {
        const cached = readDashboardCache(params);
        if (cached && cached.slot === currentSlot) {
          setSnapshot(cached.data);
          setFetchedAt(cached.fetchedAt);
          setSlot(cached.slot);
          setError(null);
          return;
        }
      }

      setLoading(true);
      setError(null);
      try {
        const data = await fetchDashboardSnapshot({ fromDate, toDate });
        const entry = writeDashboardCache(params, data);
        setSnapshot(data);
        setFetchedAt(entry.fetchedAt);
        setSlot(entry.slot);
      } catch (err) {
        setError(err);
      } finally {
        setLoading(false);
      }
    },
    [userId, roleCode, fromDate, toDate],
  );

  useEffect(() => {
    loadSnapshot({ force: false });
  }, [loadSnapshot]);

  const refresh = useCallback(() => loadSnapshot({ force: true }), [loadSnapshot]);

  return {
    snapshot,
    fetchedAt,
    slot,
    loading,
    error,
    refresh,
  };
}
