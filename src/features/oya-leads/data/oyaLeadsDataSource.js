import { supabase } from "../../../core/lib/supabaseClient";

const OYA_LEAD_COLUMNS = [
  "external_id",
  "organization_id",
  "phone",
  "claimed_by",
  "claimed_at",
  "converted_request_id",
  "score",
  "fit_reason",
  "opening_line",
  "proof_url",
  "website",
  "products",
  "machines_now",
  "machines_wanted",
  "whatsapp_text",
  "result",
  "whatsapp_consent_at",
  "created_at",
  "updated_at",
].join(", ");

export async function fetchOyaLeads({
  tab = "all", // all | unclaimed | claimed_not_converted | converted
  resultFilter = "all",
  dateField = "created_at", // created_at | updated_at
  sortDir = "desc", // desc | asc
  dateFrom = "",
  dateTo = "",
  page = 0,
  pageSize = 25,
} = {}) {
  const from = page * pageSize;
  const to = from + pageSize - 1;
  const safeDateField = dateField === "updated_at" ? "updated_at" : "created_at";

  let query = supabase
    .from("oya_leads")
    .select(OYA_LEAD_COLUMNS, { count: "exact" });

  if (tab === "unclaimed") {
    query = query.is("claimed_by", null);
  } else if (tab === "claimed_not_converted") {
    query = query.not("claimed_by", "is", null).is("converted_request_id", null);
  } else if (tab === "converted") {
    query = query.not("converted_request_id", "is", null);
  }

  if (resultFilter === "unset") {
    query = query.is("result", null);
  } else if (resultFilter && resultFilter !== "all") {
    query = query.eq("result", resultFilter);
  }

  if (dateFrom) {
    query = query.gte(safeDateField, `${dateFrom}T00:00:00`);
  }
  if (dateTo) {
    query = query.lte(safeDateField, `${dateTo}T23:59:59.999`);
  }

  query = query
    .order(safeDateField, { ascending: sortDir === "asc" })
    .range(from, to);

  const { data: rows, error, count } = await query;
  if (error) throw error;
  if (!rows || rows.length === 0) {
    return { items: [], totalCount: count ?? 0 };
  }

  const orgIds = [...new Set(rows.map((r) => r.organization_id).filter(Boolean))];
  const orgMap = new Map();

  if (orgIds.length > 0) {
    const { data: orgs, error: orgError } = await supabase
      .from("organizations")
      .select("id, name, governorate_id, address")
      .in("id", orgIds);

    if (!orgError && orgs) {
      for (const org of orgs) {
        orgMap.set(org.id, org);
      }
    }
  }

  return {
    items: rows.map((row) => ({
      ...row,
      organization: orgMap.get(row.organization_id) || null,
    })),
    totalCount: count ?? 0,
  };
}

export async function updateOyaLead(externalId, patch) {
  const { data, error } = await supabase
    .from("oya_leads")
    .update(patch)
    .eq("external_id", externalId)
    .select(OYA_LEAD_COLUMNS)
    .single();

  if (error) throw error;
  return data;
}

export async function requestOyaMessage(payload) {
  const { data, error } = await supabase.functions.invoke("oya-message", {
    body: payload,
  });

  if (error) {
    throw new Error(
      error.message || "تعذر الاتصال بخدمة OYA — يمكنك كتابة الرسالة يدوياً",
    );
  }

  if (data?.error) {
    throw new Error(data.error);
  }

  return data;
}
