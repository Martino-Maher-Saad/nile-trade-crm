import {
  calcDurationHours,
  roundOneDecimal,
  summarizeSystemActions,
} from "../../daily-reports/data/dailyReportsMapper";

const emptyCounts = () => ({
  request_created: 0,
  stage_changed: 0,
  note_added: 0,
  request_details_updated: 0,
  requests_transferred: 0,
  requests_cloned: 0,
  call_clicked: 0,
  whatsapp_clicked: 0,
});

const incrementBucket = (map, key, label, amount = 1) => {
  const safeKey = key ?? "__none__";
  const prev = map.get(safeKey) || { key: safeKey, label, value: 0 };
  prev.value = roundOneDecimal(prev.value + amount);
  map.set(safeKey, prev);
};

const sortBuckets = (map) =>
  [...map.values()].sort((a, b) => b.value - a.value);

export const aggregateAdminReports = (rows = [], lookups = {}) => {
  const empMap = new Map((lookups?.employees ?? []).map((e) => [e.id, e]));
  const deptMap = new Map((lookups?.departments ?? []).map((d) => [d.id, d.name_ar]));
  const typeMap = new Map((lookups?.requestTypes ?? []).map((t) => [t.id, t.name_ar]));
  const countryMap = new Map((lookups?.countries ?? []).map((c) => [c.id, c.name_ar]));
  const govMap = new Map((lookups?.governorates ?? []).map((g) => [g.id, g.name_ar]));
  const activityMap = new Map(
    (lookups?.reportActivityTypes ?? []).map((a) => [a.id, a.name_ar]),
  );

  const byEmployee = new Map();
  const activityBuckets = new Map();
  const deptBuckets = new Map();
  const typeBuckets = new Map();
  const countryBuckets = new Map();
  const govBuckets = new Map();

  const dailyRows = rows.map((row) => {
    const emp = empMap.get(row.user_id);
    const sys = summarizeSystemActions(row.system_actions ?? []);

    const items = [...(row.items ?? [])]
      .sort((a, b) => (a.from || "").localeCompare(b.from || ""))
      .map((item) => ({
        ...item,
        hours: calcDurationHours(item.from, item.to),
      }));

    const manualHours = roundOneDecimal(
      items.reduce((sum, item) => sum + item.hours, 0),
    );
    const manualItemsCount = items.length;
    const avgManualMinutesPerItem =
      manualItemsCount > 0 && manualHours > 0
        ? roundOneDecimal((manualHours * 60) / manualItemsCount)
        : 0;

    // تجميع أنشطة التقرير اليدوي حسب نوع النشاط
    for (const item of items) {
      const actLabel =
        item.activity_name ||
        activityMap.get(item.activity_type_id) ||
        "غير محدد";
      incrementBucket(activityBuckets, item.activity_type_id ?? actLabel, actLabel, item.hours);
    }

    // تجميع الطلبات الجديدة حسب القسم / النوع / الدولة / المحافظة (بدون JOIN)
    for (const act of sys.actions) {
      if (act.action !== "request_created") continue;
      incrementBucket(
        deptBuckets,
        act.department_id,
        act.department_id ? deptMap.get(act.department_id) || `#${act.department_id}` : "بدون قسم",
      );
      incrementBucket(
        typeBuckets,
        act.request_type_id,
        act.request_type_id ? typeMap.get(act.request_type_id) || `#${act.request_type_id}` : "غير محدد",
      );
      incrementBucket(
        countryBuckets,
        act.country_id,
        act.country_id ? countryMap.get(act.country_id) || `#${act.country_id}` : "غير محدد",
      );
      incrementBucket(
        govBuckets,
        act.governorate_id,
        act.governorate_id ? govMap.get(act.governorate_id) || `#${act.governorate_id}` : "غير محدد",
      );
    }

    // تجميع لكل موظف
    if (!byEmployee.has(row.user_id)) {
      byEmployee.set(row.user_id, {
        userId: row.user_id,
        employeeName: emp?.full_name || "موظف",
        activeDays: 0,
        sysDays: 0,
        manualDays: 0,
        totalSysHours: 0,
        totalSysActions: 0,
        totalManualHours: 0,
        totalManualItems: 0,
        counts: emptyCounts(),
      });
    }

    const agg = byEmployee.get(row.user_id);
    agg.activeDays += 1;
    if (sys.totalActions > 0) {
      agg.sysDays += 1;
      agg.totalSysHours = roundOneDecimal(agg.totalSysHours + sys.spanHours);
      agg.totalSysActions += sys.totalActions;
    }
    if (manualItemsCount > 0) {
      agg.manualDays += 1;
      agg.totalManualHours = roundOneDecimal(agg.totalManualHours + manualHours);
      agg.totalManualItems += manualItemsCount;
    }
    for (const key of Object.keys(agg.counts)) {
      agg.counts[key] += sys.counts[key] || 0;
    }

    return {
      id: `${row.report_date}__${row.user_id}`,
      reportDate: row.report_date,
      userId: row.user_id,
      employeeName: emp?.full_name || "موظف",
      status: row.status,
      items,
      manualHours,
      manualItemsCount,
      avgManualMinutesPerItem,
      sys,
    };
  });

  const employeeSummaries = [...byEmployee.values()]
    .map((agg) => ({
      ...agg,
      avgSysHoursPerDay:
        agg.sysDays > 0 ? roundOneDecimal(agg.totalSysHours / agg.sysDays) : 0,
      avgMinutesPerAction:
        agg.totalSysActions > 0 && agg.totalSysHours > 0
          ? roundOneDecimal((agg.totalSysHours * 60) / agg.totalSysActions)
          : 0,
      avgManualHoursPerDay:
        agg.manualDays > 0
          ? roundOneDecimal(agg.totalManualHours / agg.manualDays)
          : 0,
      avgManualMinutesPerItem:
        agg.totalManualItems > 0 && agg.totalManualHours > 0
          ? roundOneDecimal((agg.totalManualHours * 60) / agg.totalManualItems)
          : 0,
    }))
    .sort((a, b) => b.totalSysActions + b.totalManualItems - (a.totalSysActions + a.totalManualItems));

  // ملخص الشركة ككل (أو الموظف المختار)
  const totalSysHours = roundOneDecimal(
    employeeSummaries.reduce((s, e) => s + e.totalSysHours, 0),
  );
  const totalSysActions = employeeSummaries.reduce((s, e) => s + e.totalSysActions, 0);
  const totalSysDays = employeeSummaries.reduce((s, e) => s + e.sysDays, 0);
  const totalManualHours = roundOneDecimal(
    employeeSummaries.reduce((s, e) => s + e.totalManualHours, 0),
  );
  const totalManualItems = employeeSummaries.reduce((s, e) => s + e.totalManualItems, 0);
  const totalManualDays = employeeSummaries.reduce((s, e) => s + e.manualDays, 0);
  const totalActiveDays = employeeSummaries.reduce((s, e) => s + e.activeDays, 0);
  const companyCounts = emptyCounts();
  for (const e of employeeSummaries) {
    for (const key of Object.keys(companyCounts)) {
      companyCounts[key] += e.counts[key] || 0;
    }
  }

  return {
    dailyRows,
    employeeSummaries,
    companySummary: {
      employeesCount: employeeSummaries.length,
      totalActiveDays,
      totalSysDays,
      totalSysHours,
      avgSysHoursPerDay:
        totalSysDays > 0 ? roundOneDecimal(totalSysHours / totalSysDays) : 0,
      totalSysActions,
      avgMinutesPerAction:
        totalSysActions > 0 && totalSysHours > 0
          ? roundOneDecimal((totalSysHours * 60) / totalSysActions)
          : 0,
      totalManualDays,
      totalManualHours,
      avgManualHoursPerDay:
        totalManualDays > 0 ? roundOneDecimal(totalManualHours / totalManualDays) : 0,
      totalManualItems,
      avgManualMinutesPerItem:
        totalManualItems > 0 && totalManualHours > 0
          ? roundOneDecimal((totalManualHours * 60) / totalManualItems)
          : 0,
      counts: companyCounts,
    },
    activityBreakdown: sortBuckets(activityBuckets),
    createdBreakdowns: {
      departments: sortBuckets(deptBuckets),
      requestTypes: sortBuckets(typeBuckets),
      countries: sortBuckets(countryBuckets),
      governorates: sortBuckets(govBuckets),
    },
  };
};
