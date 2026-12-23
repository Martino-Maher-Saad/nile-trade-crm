import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLookups } from "../../../shared/lookups/useLookups";
import { fetchDailyReportsRange } from "../data/adminReportsDataSource";
import { aggregateAdminReports } from "../utils/adminReportsAggregator";

export function useAdminReports({
  fromDate,
  toDate,
  userId = null,
  enabled = false,
}) {
  const { data: lookups } = useLookups();

  const query = useQuery({
    queryKey: ["admin-reports", { fromDate, toDate, userId: userId || "all" }],
    queryFn: () => fetchDailyReportsRange({ fromDate, toDate, userId }),
    enabled: Boolean(enabled && lookups && fromDate && toDate),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    refetchOnMount: false,
  });

  const aggregated = useMemo(
    () => aggregateAdminReports(query.data ?? [], lookups ?? {}),
    [query.data, lookups],
  );

  return {
    ...query,
    ...aggregated,
  };
}
