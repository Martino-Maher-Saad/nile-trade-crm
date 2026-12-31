import {
  cloneRequestsRpc,
  createRequestRpc,
  deleteRequestsByIds,
  fetchDuplicateRequests,
  fetchLeadByPhone,
  fetchRequests,
  searchLeadPhonesByName,
  searchOrganizations,
  setRequestReminderRpc,
  transferRequestsRpc,
  transferRequestsToDepartmentRpc,
  updateRequestRpc,
  updateRequestSource,
} from "./requestsDataSource";
import { normalizeArabic } from "../../../core/utils/arabicNormalizer";
import { sanitizeDigitsOnly } from "../../../core/utils/phoneUtils";
import { buildLookupsMaps, mapRequestRow } from "./requestsMapper";

export const getRequests = async (filters, lookups) => {
  const effectiveFilters = { ...filters };

  if (filters.searchQuery) {
    const clean = filters.searchQuery.trim();
    if (filters.searchMode === "phone") {
      effectiveFilters.leadPhone = sanitizeDigitsOnly(clean);
    } else if (filters.searchMode === "leadName") {
      const phones = await searchLeadPhonesByName(normalizeArabic(clean));
      if (phones.length === 0) return { items: [], totalCount: 0 };
      effectiveFilters.leadPhones = phones;
    } else if (filters.searchMode === "orgName") {
      const orgs = await searchOrganizations({
        normalizedQuery: normalizeArabic(clean),
      });
      if (orgs.length === 0) return { items: [], totalCount: 0 };
      effectiveFilters.organizationIds = orgs.map((o) => o.id);
    }
  }

  const { rows, totalCount } = await fetchRequests(effectiveFilters);
  const maps = buildLookupsMaps(lookups);

  return {
    items: rows.map((row) => mapRequestRow(row, maps)),
    totalCount,
  };
};

export const checkLeadByPhone = async (phone) => {
  const cleanPhone = sanitizeDigitsOnly(phone);
  if (!cleanPhone) return null;
  return fetchLeadByPhone(cleanPhone);
};

export const checkDuplicateRequests = async (
  { leadPhone, assignedTo },
  lookups,
) => {
  const cleanPhone = sanitizeDigitsOnly(leadPhone);
  if (!cleanPhone || !assignedTo) return [];

  const rows = await fetchDuplicateRequests({
    leadPhone: cleanPhone,
    assignedTo,
  });
  if (rows.length === 0) return [];

  const maps = buildLookupsMaps(lookups);
  return rows.map((row) => {
    const type = maps.types.get(row.request_type_id);
    const stage = maps.stages.get(row.stage_id);
    const assignee = maps.employees.get(row.assigned_to);
    const prefix = type?.prefix || "REQ";

    return {
      id: row.id,
      code: `${prefix}-${String(row.id).padStart(4, "0")}`,
      leadPhone: row.lead_phone,
      requestTypeName: type?.name_ar || "—",
      stageName: stage?.name_ar || "—",
      assignedToName: assignee?.full_name || "—",
      primaryRequest: row.primary_request || "—",
      secondaryRequest: row.secondary_request || "",
      lastActivityAt: row.last_activity_at,
    };
  });
};

export const findOrganizations = async ({
  query = "",
  governorateId = null,
  centerId = null,
}) => {
  const normalizedQuery = normalizeArabic(query);
  return searchOrganizations({ normalizedQuery, governorateId, centerId });
};

const extractCreatedRequestId = (result) => {
  if (typeof result === "number") return result;
  if (!result || typeof result !== "object") return null;
  return result.id ?? result.request_id ?? result.data?.id ?? null;
};

export const createRequest = async (form) => {
  const result = await createRequestRpc({
    p_request_type_id: form.requestTypeId,
    p_stage_id: form.stageId,
    p_lead_phone: sanitizeDigitsOnly(form.leadPhone),
    p_country_id: form.countryId,
    p_primary_request: form.primaryRequest,
    p_governorate_id: form.governorateId || null,
    p_center_id: form.centerId || null,
    p_lead_name: form.leadName || null,
    p_role_in_org: form.roleInOrg || null,
    p_extra_phones: (form.extraPhones || [])
      .map(sanitizeDigitsOnly)
      .filter(Boolean),
    p_organization_id: form.organizationId || null,
    p_address: form.address || null,
    p_location_url: form.locationUrl || null,
    p_secondary_request: form.secondaryRequest || null,
    p_assigned_to: form.assignedTo || null,
    p_department_id: form.departmentId || null,
    p_whatsapp_phone: form.whatsappPhone
      ? sanitizeDigitsOnly(form.whatsappPhone)
      : null,
  });

  const createdId = extractCreatedRequestId(result);
  if (createdId && form.sourceId) {
    await updateRequestSource(createdId, Number(form.sourceId));
  }

  return result;
};

export const updateRequest = async (form) => {
  const result = await updateRequestRpc({
    p_request_id: form.requestId,
    p_stage_id: form.stageId ?? null,
    p_country_id: form.countryId ?? null,
    p_governorate_id: form.governorateId ?? null,
    p_clear_governorate: Boolean(form.clearGovernorate),
    p_center_id: form.centerId ?? null,
    p_clear_center: Boolean(form.clearCenter),
    p_organization_id: form.organizationId ?? null,
    p_clear_organization: Boolean(form.clearOrganization),
    p_address: form.address ?? null,
    p_location_url: form.locationUrl ?? null,
    p_primary_request: form.primaryRequest ?? null,
    p_secondary_request: form.secondaryRequest ?? null,
    p_assigned_to: form.assignedTo ?? null,
    p_note: form.note || null,
    p_lead_name: form.leadName ?? null,
    p_extra_phones: form.extraPhones
      ? form.extraPhones.map(sanitizeDigitsOnly).filter(Boolean)
      : null,
    p_department_id: form.departmentId ?? null,
    p_clear_department: Boolean(form.clearDepartment),
    p_request_type_id: form.requestTypeId ?? null,
    p_lead_phone: form.leadPhone ? sanitizeDigitsOnly(form.leadPhone) : null,
    p_whatsapp_phone:
      form.whatsappPhone !== undefined
        ? sanitizeDigitsOnly(form.whatsappPhone || "")
        : null,
    p_role_in_org: form.roleInOrg !== undefined ? form.roleInOrg : null,
  });

  if (form.sourceId) {
    await updateRequestSource(form.requestId, Number(form.sourceId));
  }

  return result;
};

export const transferRequests = (ids, targetUserId) =>
  transferRequestsRpc(ids, targetUserId);

export const transferRequestsToDepartment = (
  ids,
  departmentId,
  targetUserId = null,
) => transferRequestsToDepartmentRpc(ids, departmentId, targetUserId);

export const cloneRequests = (ids, targetUserId) =>
  cloneRequestsRpc(ids, targetUserId);

export const deleteRequests = (ids) => deleteRequestsByIds(ids);

export const setRequestReminder = (payload) => setRequestReminderRpc(payload);
