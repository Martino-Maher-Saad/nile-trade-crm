import { supabase } from "../../../core/lib/supabaseClient";

export const fetchRequests = async ({
  page = 0,
  pageSize = 25,
  sortBy = "last_activity_at",
  sortDir = "desc",
  assignedTo = null,
  requestTypeId = null,
  stageId = null,
  countryId = null,
  governorateId = null,
  centerId = null,
  departmentId = null,
  departmentIds = null,
  orScope = null,
  onlyWithoutDepartment = false,
  sourceId = null,
  requestId = null,
  dateField = "created_at",
  dateFrom = null,
  dateTo = null,
  primaryRequest = null,
  leadPhone = null,
  leadPhones = null,
  organizationId = null,
  organizationIds = null,
} = {}) => {
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = supabase.from("requests").select(
    `
      id,
      request_type_id,
      stage_id,
      lead_phone,
      organization_id,
      country_id,
      governorate_id,
      center_id,
      department_id,
      source_id,
      address,
      location_url,
      assigned_to,
      primary_request,
      secondary_request,
      reminder_at,
      reminder_note,
      details,
      history_points,
      notes,
      last_activity_at,
      created_by,
      created_at,
      lead:leads(primary_phone, full_name, extra_phones, whatsapp_phone, role_in_org, previous_names),
      organization:organizations(id, name)
      `,
    { count: "exact" },
  );

  if (assignedTo) query = query.eq("assigned_to", assignedTo);
  if (requestTypeId) query = query.eq("request_type_id", requestTypeId);
  if (stageId) query = query.eq("stage_id", stageId);
  if (countryId) query = query.eq("country_id", countryId);
  if (governorateId) query = query.eq("governorate_id", governorateId);
  if (centerId) query = query.eq("center_id", centerId);
  if (orScope?.userId && orScope.departmentIds?.length > 0) {
    query = query.or(
      `assigned_to.eq.${orScope.userId},department_id.in.(${orScope.departmentIds.join(",")})`,
    );
  }
  if (onlyWithoutDepartment) {
    query = query.is("department_id", null);
  } else if (departmentId) {
    query = query.eq("department_id", departmentId);
  } else if (departmentIds && departmentIds.length > 0) {
    query = query.in("department_id", departmentIds);
  }
  if (sourceId) query = query.eq("source_id", sourceId);
  if (requestId) query = query.eq("id", requestId);
  if (dateFrom || dateTo) {
    const safeDateField =
      dateField === "last_activity_at" ? "last_activity_at" : "created_at";
    if (dateFrom) query = query.gte(safeDateField, `${dateFrom}T00:00:00`);
    if (dateTo) query = query.lte(safeDateField, `${dateTo}T23:59:59.999`);
  }
  if (primaryRequest) query = query.ilike("primary_request", `%${primaryRequest}%`);
  if (leadPhone) query = query.ilike("lead_phone", `%${leadPhone}%`);
  if (leadPhones) query = query.in("lead_phone", leadPhones);
  if (organizationId) query = query.eq("organization_id", organizationId);
  if (organizationIds) query = query.in("organization_id", organizationIds);

  query = query.order(sortBy, { ascending: sortDir === "asc" }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: data ?? [],
    totalCount: count ?? 0,
  };
};

export const fetchLeadByPhone = async (phone) => {
  const { data, error } = await supabase
    .from("leads")
    .select("primary_phone, full_name, role_in_org, extra_phones, whatsapp_phone, previous_names")
    .eq("primary_phone", phone)
    .maybeSingle();

  if (error) throw error;
  return data;
};

export const searchOrganizations = async ({
  normalizedQuery = "",
  governorateId = null,
  centerId = null,
} = {}) => {
  if (!normalizedQuery && !governorateId && !centerId) {
    return [];
  }

  let query = supabase
    .from("organizations")
    .select("id, name, governorate_id, center_id");

  if (governorateId) query = query.eq("governorate_id", governorateId);
  if (centerId) query = query.eq("center_id", centerId);
  if (normalizedQuery) {
    query = query.ilike("normalized_name", `%${normalizedQuery}%`);
  }

  const { data, error } = await query.order("name").limit(25);
  if (error) throw error;
  return data ?? [];
};

export const searchLeadPhonesByName = async (normalizedQuery) => {
  if (!normalizedQuery) return [];
  const { data, error } = await supabase
    .from("leads")
    .select("primary_phone")
    .ilike("normalized_name", `%${normalizedQuery}%`)
    .limit(50);

  if (error) throw error;
  return (data ?? []).map((l) => l.primary_phone);
};

export const createRequestRpc = async (params) => {
  const { data, error } = await supabase.rpc(
    "create_request_with_lead",
    params,
  );
  if (error) throw error;
  return data;
};

export const updateRequestRpc = async (params) => {
  const { data, error } = await supabase.rpc("update_request_and_log", params);
  if (error) throw error;
  return data;
};

export const updateRequestSource = async (requestId, sourceId) => {
  if (!requestId || !sourceId) return;
  const { error } = await supabase
    .from("requests")
    .update({ source_id: sourceId })
    .eq("id", requestId);
  if (error) throw error;
};

export const transferRequestsRpc = async (requestIds, targetUserId) => {
  const { data, error } = await supabase.rpc("transfer_requests", {
    p_request_ids: requestIds,
    p_target_user_id: targetUserId,
  });
  if (error) throw error;
  return data;
};

export const transferRequestsToDepartmentRpc = async (
  requestIds,
  departmentId,
  targetUserId = null,
) => {
  const { data, error } = await supabase.rpc(
    "transfer_requests_to_department",
    {
      p_request_ids: requestIds,
      p_department_id: departmentId,
      p_target_user_id: targetUserId || null,
    },
  );
  if (error) throw error;
  return data;
};

export const cloneRequestsRpc = async (requestIds, targetUserId) => {
  const { data, error } = await supabase.rpc("clone_requests", {
    p_request_ids: requestIds,
    p_target_user_id: targetUserId,
  });
  if (error) throw error;
  return data;
};

export const deleteRequestsByIds = async (requestIds) => {
  const { error } = await supabase
    .from("requests")
    .delete()
    .in("id", requestIds);

  if (error) throw error;
};

export const fetchDuplicateRequests = async ({ leadPhone, assignedTo }) => {
  if (!leadPhone || !assignedTo) return [];
  const { data, error } = await supabase
    .from("requests")
    .select(
      "id, request_type_id, stage_id, lead_phone, primary_request, secondary_request, assigned_to, last_activity_at",
    )
    .eq("lead_phone", leadPhone)
    .eq("assigned_to", assignedTo)
    .order("last_activity_at", { ascending: false })
    .limit(5);

  if (error) throw error;
  return data ?? [];
};

export const logContactActionRpc = async ({ requestId, channel }) => {
  const { error } = await supabase.rpc("log_contact_action", {
    p_request_id: requestId,
    p_channel: channel,
  });
  if (error) throw error;
};

export const setRequestReminderRpc = async ({
  requestId,
  remindAt = null,
  note = null,
  targetUserId = null,
}) => {
  const { error } = await supabase.rpc("set_request_reminder", {
    p_request_id: requestId,
    p_remind_at: remindAt || null,
    p_note: note || null,
    p_target_user_id: targetUserId || null,
  });
  if (error) throw error;
};

export const fetchActiveReminders = async ({
  assignedTo = null,
  departmentIds = null,
} = {}) => {
  let query = supabase
    .from("requests")
    .select(
      `
      id,
      request_type_id,
      stage_id,
      lead_phone,
      department_id,
      assigned_to,
      primary_request,
      secondary_request,
      reminder_at,
      reminder_note,
      lead:leads(full_name)
      `,
    )
    .not("reminder_at", "is", null)
    .order("reminder_at", { ascending: true });

  if (assignedTo) {
    query = query.eq("assigned_to", assignedTo);
  } else if (departmentIds && departmentIds.length > 0) {
    query = query.in("department_id", departmentIds);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data ?? [];
};
