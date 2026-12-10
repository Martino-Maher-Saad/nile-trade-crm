import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useLookups } from "../../../shared/lookups/useLookups";
import { getOrganizations } from "../data/organizationsRepo";

export function useOrganizations(filters = {}) {
  const { data: lookups } = useLookups();

  const hasAnyFilter = Boolean(
    filters.query || filters.governorateId || filters.centerId,
  );

  return useQuery({
    queryKey: ["organizations", "list", filters],
    queryFn: () => getOrganizations(filters, lookups),
    enabled: Boolean(lookups),
    placeholderData: keepPreviousData,
    staleTime: hasAnyFilter ? 0 : Infinity,
    gcTime: hasAnyFilter ? 0 : 1000 * 60 * 30,
  });
}
