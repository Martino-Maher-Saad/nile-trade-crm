import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { useLookups } from "../../../shared/lookups/useLookups";
import { fetchTaskCounts } from "../data/tasksDataSource";

export function useOpenStageIds() {
  const { data: lookups } = useLookups();
  return useMemo(
    () =>
      (lookups?.requestStages ?? [])
        .filter((s) => !s.is_terminal)
        .map((s) => s.id),
    [lookups?.requestStages],
  );
}

export function useTaskCounts({
  assignedTo = null,
  departmentIds = null,
  orScope = null,
  enabled = true,
} = {}) {
  const { user } = useAuth();
  const openStageIds = useOpenStageIds();

  return useQuery({
    queryKey: [
      "reminders",
      "counts",
      { assignedTo, departmentIds, orScope, openStageIds },
    ],
    queryFn: () =>
      fetchTaskCounts({ assignedTo, departmentIds, orScope, openStageIds }),
    enabled: Boolean(enabled && user && openStageIds.length > 0),
    staleTime: Infinity,
    gcTime: 1000 * 60 * 30,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
}
