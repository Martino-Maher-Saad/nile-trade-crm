import { supabase } from "../../../core/lib/supabaseClient";
import { getOverdueCutoffIso, getTodayBoundsCairo } from "../utils/businessDays";

const REQUEST_SELECT_COLUMNS = `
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
`;

const applyScopeFilters = (
  query,
  {
    assignedTo = null,
    departmentIds = null,
    departmentId = null,
    orScope = null,
  },
) => {
  let q = query;
  if (orScope?.userId && orScope.departmentIds?.length > 0) {
    q = q.or(
      `assigned_to.eq.${orScope.userId},department_id.in.(${orScope.departmentIds.join(",")})`,
    );
  }
  if (assignedTo) q = q.eq("assigned_to", assignedTo);
  if (departmentId) {
    q = q.eq("department_id", departmentId);
  } else if (departmentIds && departmentIds.length > 0) {
    q = q.in("department_id", departmentIds);
  }
  return q;
};

export async function fetchScheduledRemindersPage({
  page = 0,
  pageSize = 25,
  assignedTo = null,
  departmentIds = null,
  departmentId = null,
  orScope = null,
  stageId = null,
  statusFilter = "all", // all | overdue | today | upcoming
  leadPhone = null,
  sortDir = "asc",
} = {}) {
  const from = page * pageSize;
  const to = from + pageSize - 1;
  const { nowIso, endOfTodayIso } = getTodayBoundsCairo();

  let query = supabase
    .from("requests")
    .select(REQUEST_SELECT_COLUMNS, { count: "exact" })
    .not("reminder_at", "is", null);

  query = applyScopeFilters(query, {
    assignedTo,
    departmentIds,
    departmentId,
    orScope,
  });
  if (stageId) query = query.eq("stage_id", stageId);
  if (leadPhone) query = query.ilike("lead_phone", `%${leadPhone}%`);

  if (statusFilter === "overdue") {
    query = query.lt("reminder_at", nowIso);
  } else if (statusFilter === "today") {
    query = query.gte("reminder_at", nowIso).lte("reminder_at", endOfTodayIso);
  } else if (statusFilter === "upcoming") {
    query = query.gt("reminder_at", endOfTodayIso);
  }

  const { data, error, count } = await query
    .order("reminder_at", { ascending: sortDir !== "desc" })
    .range(from, to);

  if (error) throw error;
  return { rows: data ?? [], totalCount: count ?? 0 };
}

export async function fetchOverdueRequestsPage({
  page = 0,
  pageSize = 25,
  assignedTo = null,
  departmentIds = null,
  departmentId = null,
  orScope = null,
  stageId = null,
  openStageIds = [],
  delayBand = "all", // all | 2_4 | 5_7 | 7_plus
  dateFrom = "",
  dateTo = "",
  sortDir = "asc",
} = {}) {
  if (!openStageIds || openStageIds.length === 0) {
    return { rows: [], totalCount: 0 };
  }

  const from = page * pageSize;
  const to = from + pageSize - 1;
  const cutoff2 = getOverdueCutoffIso(2);

  let query = supabase
    .from("requests")
    .select(REQUEST_SELECT_COLUMNS, { count: "exact" })
    .in("stage_id", openStageIds)
    .is("reminder_at", null);

  query = applyScopeFilters(query, {
    assignedTo,
    departmentIds,
    departmentId,
    orScope,
  });
  if (stageId) query = query.eq("stage_id", stageId);

  if (delayBand === "2_4") {
    const cutoff5 = getOverdueCutoffIso(5);
    query = query.lte("last_activity_at", cutoff2).gt("last_activity_at", cutoff5);
  } else if (delayBand === "5_7") {
    const cutoff5 = getOverdueCutoffIso(5);
    const cutoff8 = getOverdueCutoffIso(8);
    query = query.lte("last_activity_at", cutoff5).gt("last_activity_at", cutoff8);
  } else if (delayBand === "7_plus") {
    const cutoff8 = getOverdueCutoffIso(8);
    query = query.lte("last_activity_at", cutoff8);
  } else {
    query = query.lte("last_activity_at", cutoff2);
  }

  if (dateFrom) query = query.gte("created_at", `${dateFrom}T00:00:00`);
  if (dateTo) query = query.lte("created_at", `${dateTo}T23:59:59.999`);

  const { data, error, count } = await query
    .order("last_activity_at", { ascending: sortDir !== "desc" })
    .range(from, to);

  if (error) throw error;
  return { rows: data ?? [], totalCount: count ?? 0 };
}

/**
 * 3 ultra-lightweight HEAD count queries (0 rows transferred!).
 */
export async function fetchTaskCounts({
  assignedTo = null,
  departmentIds = null,
  orScope = null,
  openStageIds = [],
} = {}) {
  const { nowIso, endOfTodayIso } = getTodayBoundsCairo();
  const cutoff2 = getOverdueCutoffIso(2);

  let overdueRemQuery = supabase
    .from("requests")
    .select("id", { count: "exact", head: true })
    .not("reminder_at", "is", null)
    .lt("reminder_at", nowIso);

  let todayRemQuery = supabase
    .from("requests")
    .select("id", { count: "exact", head: true })
    .not("reminder_at", "is", null)
    .gte("reminder_at", nowIso)
    .lte("reminder_at", endOfTodayIso);

  overdueRemQuery = applyScopeFilters(overdueRemQuery, {
    assignedTo,
    departmentIds,
    orScope,
  });
  todayRemQuery = applyScopeFilters(todayRemQuery, {
    assignedTo,
    departmentIds,
    orScope,
  });

  const promises = [overdueRemQuery, todayRemQuery];

  if (openStageIds.length > 0) {
    let overdueReqQuery = supabase
      .from("requests")
      .select("id", { count: "exact", head: true })
      .in("stage_id", openStageIds)
      .is("reminder_at", null)
      .lte("last_activity_at", cutoff2);

    overdueReqQuery = applyScopeFilters(overdueReqQuery, {
      assignedTo,
      departmentIds,
      orScope,
    });
    promises.push(overdueReqQuery);
  }

  const results = await Promise.all(promises);
  for (const res of results) {
    if (res.error) throw res.error;
  }

  return {
    overdueReminders: results[0]?.count ?? 0,
    todayReminders: results[1]?.count ?? 0,
    overdueRequests: results[2]?.count ?? 0,
  };
}
