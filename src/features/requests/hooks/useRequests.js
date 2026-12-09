import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { useLookups } from "../../../shared/lookups/useLookups";
import { getRequests } from "../data/requestsRepo";

const MANAGER_ROLES = ["admin", "director", "sales_manager"];

export function useRequests(filters = {}) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();

  const isManager = MANAGER_ROLES.includes(user?.roleCode);

  // لو سيلز ومش في وضع البحث العام، نجبر الفلتر على طلباته فقط
  const effectiveFilters = {
    ...filters,
    assignedTo: isManager
      ? filters.assignedTo || null
      : filters.isGlobalSearch
        ? filters.assignedTo || null
        : user?.id,
  };

  return useQuery({
    queryKey: ["requests", "list", effectiveFilters],
    queryFn: () => getRequests(effectiveFilters, lookups),
    enabled: Boolean(lookups && user),
    placeholderData: keepPreviousData,
  });
}
