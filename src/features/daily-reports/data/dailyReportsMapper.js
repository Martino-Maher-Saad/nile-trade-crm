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

  return {
    id: `${row.report_date}__${row.user_id}`,
    reportDate: row.report_date,
    userId: row.user_id,
    employeeName: emp?.full_name || "موظف",
    items,
    totalHours,
    totalPoints: totalHours,
    status: row.status,
    isLate: Boolean(row.is_late),
    createdAt: row.created_at,
  };
};
