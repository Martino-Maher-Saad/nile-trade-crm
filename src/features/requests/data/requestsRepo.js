import {
  cloneRequestsRpc,
  createRequestRpc,
  deleteRequestsByIds,
  fetchLeadByPhone,
  fetchRequests,
  searchLeadPhonesByName,
  searchOrganizations,
  transferRequestsRpc,
  updateRequestRpc,
} from "./requestsDataSource";
import { buildLookupsMaps, mapRequestRow } from "./requestsMapper";

// نفس قواعد normalize_arabic في قاعدة البيانات
const normalizeArabic = (text = "") =>
  text
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, "")
    .replace(/[أإآٱ]/g, "ا")
    .replace(/ة/g, "ي")
    .replace(/ى/g, "ه")
    .replace(/\s+/g, " ");

export const getRequests = async (filters, lookups) => {
  const effectiveFilters = { ...filters };

  if (filters.searchQuery) {
    const clean = filters.searchQuery.trim();
    if (filters.searchMode === "phone") {
      effectiveFilters.leadPhone = clean;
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
  const cleanPhone = phone?.trim();
  if (!cleanPhone) return null;
  return fetchLeadByPhone(cleanPhone);
};

export const findOrganizations = async ({
  query = "",
  governorateId = null,
  centerId = null,
}) => {
  const normalizedQuery = normalizeArabic(query);
  return searchOrganizations({ normalizedQuery, governorateId, centerId });
};

export const createRequest = (form) =>
  createRequestRpc({
    p_request_type_id: form.requestTypeId,
    p_stage_id: form.stageId,
    p_lead_phone: form.leadPhone,
    p_governorate_id: form.governorateId,
    p_center_id: form.centerId,
    p_primary_request: form.primaryRequest,
    p_lead_name: form.leadName || null,
    p_role_in_org: form.roleInOrg || null,
    p_organization_id: form.organizationId || null,
    p_address: form.address || null,
    p_location_url: form.locationUrl || null,
    p_secondary_request: form.secondaryRequest || null,
    p_assigned_to: form.assignedTo || null,
  });

export const updateRequest = (form) =>
  updateRequestRpc({
    p_request_id: form.requestId,
    p_stage_id: form.stageId ?? null,
    p_organization_id: form.organizationId ?? null,
    p_clear_organization: Boolean(form.clearOrganization),
    p_address: form.address ?? null,
    p_location_url: form.locationUrl ?? null,
    p_primary_request: form.primaryRequest ?? null,
    p_secondary_request: form.secondaryRequest ?? null,
    p_assigned_to: form.assignedTo ?? null,
    p_note: form.note || null,
  });

export const transferRequests = (ids, targetUserId) =>
  transferRequestsRpc(ids, targetUserId);

export const cloneRequests = (ids, targetUserId) =>
  cloneRequestsRpc(ids, targetUserId);

export const deleteRequests = (ids) => deleteRequestsByIds(ids);
