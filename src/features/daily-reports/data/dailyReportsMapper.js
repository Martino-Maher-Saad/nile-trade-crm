const toMinutes = (timeStr = "") => {
  const [h, m] = timeStr.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return null;
  return h * 60 + m;
};

export const roundOneDecimal = (value) => Math.round(value * 10) / 10;

export const calcDurationHours = (from, to) => {
  const start = toMinutes(from);
  const end = toMinutes(to);
  if (start === null || end === null || end <= start) return 0;
  return roundOneDecimal((end - start) / 60);
};

const extractTimeHHMM = (isoStr = "") => {
  const match = String(isoStr).match(/T(\d{2}:\d{2})/);
  return match ? match[1] : "";
};

export const summarizeSystemActions = (actions = []) => {
  const sorted = [...actions].sort((a, b) =>
    (a.at || "").localeCompare(b.at || ""),
  );
  const counts = {
    request_created: 0,
    stage_changed: 0,
    note_added: 0,
    request_details_updated: 0,
    requests_transferred: 0,
    requests_cloned: 0,
    call_clicked: 0,
    whatsapp_clicked: 0,
    reminder_set: 0,
    reminder_assigned: 0,
    reminder_cleared: 0,
    excel_imported: 0,
  };

  for (const act of sorted) {
    if (act.action in counts) {
      counts[act.action] +=
        act.action === "requests_transferred" ||
        act.action === "requests_cloned" ||
        act.action === "excel_imported"
          ? Number(act.count) || 1
          : 1;
    }
  }

  const firstAt = sorted.length ? extractTimeHHMM(sorted[0].at) : "";
  const lastAt = sorted.length
    ? extractTimeHHMM(sorted[sorted.length - 1].at)
    : "";
  const spanHours =
    sorted.length >= 2 && firstAt && lastAt
      ? calcDurationHours(firstAt, lastAt)
      : 0;

  return {
    actions: sorted,
    totalActions: sorted.length,
    firstAt,
    lastAt,
    spanHours,
    avgMinutesPerAction:
      sorted.length >= 2 && spanHours > 0
        ? roundOneDecimal((spanHours * 60) / sorted.length)
        : 0,
    counts,
  };
};

export const mapDailyReportRow = (row, employeesMap) => {
  const emp = employeesMap.get(row.user_id);

  const items = [...(row.items ?? [])]
    .sort((a, b) => (a.from || "").localeCompare(b.from || ""))
    .map((item) => ({
      ...item,
      hours: calcDurationHours(item.from, item.to),
    }));

  const rawTotal = items.reduce((sum, item) => sum + item.hours, 0);
  const totalHours = roundOneDecimal(rawTotal);

  const systemSummary = summarizeSystemActions(row.system_actions ?? []);

  return {
    id: `${row.report_date}__${row.user_id}`,
    reportDate: row.report_date,
    userId: row.user_id,
    employeeName: emp?.full_name || "موظف",
    items,
    totalHours,
    totalPoints: totalHours,
    systemActions: systemSummary.actions,
    systemSummary,
    status: row.status,
    isLate: Boolean(row.is_late),
    createdAt: row.created_at,
  };
};
