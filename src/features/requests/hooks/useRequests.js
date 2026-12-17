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

  // نكيش الصفحات الافتراضية فقط؛ أي فلتر أو بحث لا يُحفظ في الكاش بعد الخروج منه
  const hasAnyFilter = Boolean(
    filters.leadPhone ||
      filters.requestTypeId ||
      filters.stageId ||
      filters.countryId ||
      filters.governorateId ||
      filters.centerId ||
      filters.organizationId ||
      filters.assignedTo ||
      filters.departmentId ||
      filters.primaryRequest ||
      filters.searchQuery,
  );

  return useQuery({
    queryKey: ["requests", "list", effectiveFilters],
    queryFn: () => getRequests(effectiveFilters, lookups),
    enabled: Boolean(lookups && user),
    placeholderData: keepPreviousData,
    staleTime: hasAnyFilter ? 0 : Infinity,
    gcTime: hasAnyFilter ? 0 : 1000 * 60 * 30,
  });
}
