import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { useLookups } from "../../../shared/lookups/useLookups";
import { useRequestScope } from "../../requests/hooks/useRequests";
import { useViewScope } from "../../../shared/context/ViewScopeContext";
import { getDailyReports } from "../data/dailyReportsRepo";

export function useDailyReports(filters = {}) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const scope = useRequestScope();
  const { viewScope } = useViewScope();

  const effectiveFilters = useMemo(() => {
    if (!scope.canToggleScope || viewScope === "mine") {
      return { ...filters, userId: user?.id || null, userIds: null };
    }
    if (scope.isTopManager) {
      return { ...filters, userId: filters.userId || null, userIds: null };
    }
    const allowedIds = scope.allowedEmployees.map((e) => e.id);
    if (filters.userId && allowedIds.includes(filters.userId)) {
      return { ...filters, userId: filters.userId, userIds: null };
    }
    return {
      ...filters,
      userId: null,
      userIds: allowedIds.length > 0 ? allowedIds : [user?.id].filter(Boolean),
    };
  }, [filters, scope, viewScope, user?.id]);

  return useQuery({
    queryKey: ["daily-reports", "list", effectiveFilters],
    queryFn: () => getDailyReports(effectiveFilters, lookups),
    enabled: Boolean(lookups && user),
    placeholderData: keepPreviousData,
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
