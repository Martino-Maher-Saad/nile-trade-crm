const toMap = (list = []) => new Map(list.map((item) => [item.id, item]));

export const buildLookupsMaps = (lookups) => ({
  countries: toMap(lookups?.countries),
  govs: toMap(lookups?.governorates),
  centers: toMap(lookups?.centers),
  types: toMap(lookups?.requestTypes),
  stages: toMap(lookups?.requestStages),
  employees: toMap(lookups?.employees),
  departments: toMap(lookups?.departments),
  sources: toMap(lookups?.requestSources),
});

export const mapRequestRow = (row, maps) => {
  const type = maps.types.get(row.request_type_id);
  const stage = maps.stages.get(row.stage_id);
  const country = maps.countries.get(row.country_id);
  const gov = maps.govs.get(row.governorate_id);
  const center = maps.centers.get(row.center_id);
  const assignee = maps.employees.get(row.assigned_to);
  const creator = maps.employees.get(row.created_by);
  const dept = maps.departments.get(row.department_id);
  const source = maps.sources.get(row.source_id);

  const prefix = type?.prefix || "REQ";

  return {
    id: row.id,
    code: `${prefix}-${String(row.id).padStart(4, "0")}`,

    requestTypeId: row.request_type_id,
    requestTypeCode: type?.code || "",
    requestTypeName: type?.name_ar || "",

    stageId: row.stage_id,
    stageCode: stage?.code || "",
    stageName: stage?.name_ar || "",
    isTerminal: Boolean(stage?.is_terminal),

    leadPhone: row.lead_phone,
    leadName: row.lead?.full_name || "",
    whatsappPhone: row.lead?.whatsapp_phone || "",
    roleInOrg: row.lead?.role_in_org || "",
    previousNames: Array.isArray(row.lead?.previous_names)
      ? row.lead.previous_names
      : [],
    extraPhones: row.lead?.extra_phones || [],

    organizationId: row.organization_id,
    organizationCode: row.organization_id
      ? `NT-${String(row.organization_id).padStart(4, "0")}`
      : "",
    organizationName: row.organization?.name || "",

    countryId: row.country_id,
    countryName: country?.name_ar || "—",
    governorateId: row.governorate_id,
    governorateName: gov?.name_ar || "",
    centerId: row.center_id,
    centerName: center?.name_ar || "",
    address: row.address || "",
    locationUrl: row.location_url || "",

    assignedTo: row.assigned_to,
    assignedToName: assignee?.full_name || "غير مسند",

    departmentId: row.department_id,
    departmentName: dept?.name_ar || "—",

    sourceId: row.source_id,
    sourceCode: source?.code || "",
    sourceName: source?.name_ar || "—",

    primaryRequest: row.primary_request || "",
    secondaryRequest: row.secondary_request || "",
    reminderAt: row.reminder_at || "",
    reminderNote: row.reminder_note || "",
    details: row.details || [],
    historyPoints: row.history_points || [],
    notes: row.notes || [],

    lastActivityAt: row.last_activity_at,
    createdAt: row.created_at,
    createdBy: row.created_by,
    createdByName: creator?.full_name || "",
  };
};
