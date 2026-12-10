import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { useLookups } from "../../../shared/lookups/useLookups";
import { getDailyReports } from "../data/dailyReportsRepo";

const ADMIN_ROLES = ["admin", "director"];

export function useDailyReports(filters = {}) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();

  const isAdminOrDirector = ADMIN_ROLES.includes(user?.roleCode);

  const effectiveFilters = {
    ...filters,
    userId: isAdminOrDirector ? filters.userId || null : user?.id,
  };

  const hasAnyFilter = Boolean(filters.userId || filters.reportDate);

  return useQuery({
    queryKey: ["daily-reports", "list", effectiveFilters],
    queryFn: () => getDailyReports(effectiveFilters, lookups),
    enabled: Boolean(lookups && user),
    placeholderData: keepPreviousData,
    staleTime: hasAnyFilter ? 0 : Infinity,
    gcTime: hasAnyFilter ? 0 : 1000 * 60 * 30,
  });
}
