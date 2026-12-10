const toMap = (list = []) => new Map(list.map((item) => [item.id, item]));

export const buildOrgLookupMaps = (lookups) => ({
  govs: toMap(lookups?.governorates),
  centers: toMap(lookups?.centers),
  employees: toMap(lookups?.employees),
});

export const mapOrganizationRow = (row, maps) => {
  const gov = maps.govs.get(row.governorate_id);
  const center = maps.centers.get(row.center_id);
  const creator = maps.employees.get(row.created_by);

  return {
    id: row.id,
    code: `NT-${String(row.id).padStart(4, "0")}`,
    name: row.name,
    normalizedName: row.normalized_name || "",
    governorateId: row.governorate_id,
    governorateName: gov?.name_ar || "—",
    centerId: row.center_id,
    centerName: center?.name_ar || "—",
    address: row.address || "",
    locationUrl: row.location_url || "",
    createdBy: row.created_by,
    createdByName: creator?.full_name || "—",
    createdAt: row.created_at,
  };
};
