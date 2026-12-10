import { normalizeArabic } from "../../../core/utils/arabicNormalizer";
import {
  fetchAreaOrganizationsForCheck,
  fetchOrganizations,
  insertOrganization,
  updateOrganizationById,
} from "./organizationsDataSource";
import {
  buildOrgLookupMaps,
  mapOrganizationRow,
} from "./organizationsMapper";

export const getOrganizations = async (filters, lookups) => {
  const normalizedQuery = normalizeArabic(filters.query || "");
  const { rows, totalCount } = await fetchOrganizations({
    page: filters.page,
    pageSize: filters.pageSize,
    normalizedQuery,
    governorateId: filters.governorateId,
    centerId: filters.centerId,
  });

  const maps = buildOrgLookupMaps(lookups);
  return {
    items: rows.map((row) => mapOrganizationRow(row, maps)),
    totalCount,
  };
};

export const checkAreaOrganizations = async (
  { governorateId, centerId, query = "" },
  lookups,
) => {
  const normalizedQuery = normalizeArabic(query);
  const rows = await fetchAreaOrganizationsForCheck({
    governorateId,
    centerId,
    normalizedQuery,
  });

  const maps = buildOrgLookupMaps(lookups);
  const items = rows.map((row) => mapOrganizationRow(row, maps));

  const hasExactOrHighMatch = Boolean(
    normalizedQuery &&
      items.some(
        (org) =>
          org.normalizedName === normalizedQuery ||
          (normalizedQuery.length >= 4 &&
            (org.normalizedName.includes(normalizedQuery) ||
              normalizedQuery.includes(org.normalizedName))),
      ),
  );

  return { items, hasExactOrHighMatch };
};

export const createOrganization = (form, userId) =>
  insertOrganization({
    name: form.name.trim(),
    governorate_id: Number(form.governorateId),
    center_id: Number(form.centerId),
    address: form.address.trim() || null,
    location_url: form.locationUrl.trim() || null,
    created_by: userId,
  });

export const updateOrganization = (id, form) =>
  updateOrganizationById(id, {
    name: form.name.trim(),
    governorate_id: Number(form.governorateId),
    center_id: Number(form.centerId),
    address: form.address.trim() || null,
    location_url: form.locationUrl.trim() || null,
  });
