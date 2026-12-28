import { useMemo } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useAuth } from "../../auth/context/AuthContext";
import { useLookups } from "../../../shared/lookups/useLookups";
import { getRequests } from "../data/requestsRepo";

const TOP_MANAGER_ROLES = ["admin", "director"];

export function useRequestScope() {
  const { user } = useAuth();
  const { data: lookups } = useLookups();

  return useMemo(() => {
    const isTopManager = TOP_MANAGER_ROLES.includes(user?.roleCode);
    const allDepartments = lookups?.departments ?? [];
    const allEmployees = lookups?.employees ?? [];

    const managedDepartmentIds = allDepartments
      .filter((d) => d.manager_id && d.manager_id === user?.id)
      .map((d) => d.id);

    const isDeptManager =
      !isTopManager &&
      (managedDepartmentIds.length > 0 || user?.roleCode === "sales_manager");

    const canToggleScope = isTopManager || isDeptManager;

    const allowedDepartments = isTopManager
      ? allDepartments
      : allDepartments.filter((d) => managedDepartmentIds.includes(d.id));

    const allowedEmployees = isTopManager
      ? allEmployees
      : allEmployees.filter((emp) => {
          if (emp.id === user?.id) return true;
          const ids = emp.department_ids ?? (emp.department_id ? [emp.department_id] : []);
          return ids.some((id) => managedDepartmentIds.includes(id));
        });

    return {
      isTopManager,
      isDeptManager,
      canToggleScope,
      managedDepartmentIds,
      allowedDepartments,
      allowedEmployees,
    };
  }, [user, lookups?.departments, lookups?.employees]);
}

export function useRequests(filters = {}) {
  const { user } = useAuth();
  const { data: lookups } = useLookups();
  const scope = useRequestScope();

  const viewScope = filters.viewScope || "mine";

  const effectiveFilters = useMemo(() => {
    const base = {
      ...filters,
      assignedTo: null,
      departmentId: filters.departmentId || null,
      departmentIds: null,
      onlyWithoutDepartment: false,
    };

    if (filters.isGlobalSearch) {
      base.assignedTo = filters.assignedTo || null;
      base.onlyWithoutDepartment =
        scope.isTopManager && Boolean(filters.onlyWithoutDepartment);
      return base;
    }

    // الوضع الافتراضي: كل مستخدم (حتى المدير) يرى طلباته فقط
    if (!scope.canToggleScope || viewScope === "mine") {
      base.assignedTo = user?.id;
      base.onlyWithoutDepartment =
        scope.isTopManager && Boolean(filters.onlyWithoutDepartment);
      return base;
    }

    // وضع عرض الكل: المدير العام / الأدمن
    if (scope.isTopManager) {
      base.assignedTo = filters.assignedTo || null;
      base.onlyWithoutDepartment = Boolean(filters.onlyWithoutDepartment);
      return base;
    }

    // وضع عرض الكل: مدير القسم
    if (scope.managedDepartmentIds.length === 0) {
      base.assignedTo = user?.id;
      return base;
    }

    base.departmentIds = scope.managedDepartmentIds;
    base.assignedTo = filters.assignedTo || null;
    if (
      base.departmentId &&
      !scope.managedDepartmentIds.includes(base.departmentId)
    ) {
      base.departmentId = null;
    }
    return base;
  }, [filters, scope, viewScope, user?.id]);

  // نكيش الصفحات الافتراضية لكل من (طلباتي) و(الكل)؛ أي فلتر أو بحث لا يُحفظ في الكاش الدائم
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
      filters.onlyWithoutDepartment ||
      filters.sourceId ||
      filters.requestId ||
      filters.dateFrom ||
      filters.dateTo ||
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
