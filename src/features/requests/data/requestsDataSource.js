import { supabase } from "../../../core/lib/supabaseClient";

export const fetchRequests = async ({
  page = 0,
  pageSize = 25,
  sortBy = "last_activity_at",
  sortDir = "desc",
  assignedTo = null,
  requestTypeId = null,
  stageId = null,
  governorateId = null,
  centerId = null,
  leadPhone = null,
  organizationId = null,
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
      governorate_id,
      center_id,
      address,
      location_url,
      assigned_to,
      primary_request,
      secondary_request,
      details,
      history_points,
      last_activity_at,
      created_by,
      created_at,
      lead:leads(primary_phone, full_name),
      organization:organizations(id, name)
      `,
    { count: "exact" },
  );

  if (assignedTo) query = query.eq("assigned_to", assignedTo);
  if (requestTypeId) query = query.eq("request_type_id", requestTypeId);
  if (stageId) query = query.eq("stage_id", stageId);
  if (governorateId) query = query.eq("governorate_id", governorateId);
  if (centerId) query = query.eq("center_id", centerId);
  if (leadPhone) query = query.eq("lead_phone", leadPhone);
  if (organizationId) query = query.eq("organization_id", organizationId);

  query = query.order(sortBy, { ascending: sortDir === "asc" }).range(from, to);

  const { data, error, count } = await query;
  if (error) throw error;

  return {
    rows: data ?? [],
    totalCount: count ?? 0,
  };
};
