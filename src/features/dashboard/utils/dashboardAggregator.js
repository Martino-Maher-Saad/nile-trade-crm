const roundOne = (n) => Math.round((Number(n) || 0) * 10) / 10;

const pct = (part, whole) => {
  if (!whole || whole <= 0) return 0;
  return roundOne((part / whole) * 100);
};

const emptyActionCounts = () => ({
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
});

const getDeptKey = (val) => (val == null ? "__none__" : String(val));
const getSourceKey = (val) => (val == null ? "__none__" : String(val));

export const aggregateDashboardSnapshot = ({
  snapshot,
  lookups,
  currentUserId,
  scopeMode = "mine", // "mine" | "team"
  departmentId = "",
  sourceId = "",
  employeeId = "",
}) => {
  const stages = [...(lookups?.requestStages ?? [])].sort(
    (a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0),
  );
  const stageMap = new Map(stages.map((s) => [s.id, s]));
  const departments = lookups?.departments ?? [];
  const deptMap = new Map(departments.map((d) => [String(d.id), d]));
  const sources = lookups?.requestSources ?? [];
  const sourceMap = new Map(sources.map((s) => [String(s.id), s]));
  const employees = lookups?.employees ?? [];
  const empMap = new Map(employees.map((e) => [e.id, e]));
  const activityMap = new Map(
    (lookups?.reportActivityTypes ?? []).map((a) => [String(a.id), a.name_ar]),
  );

  const scopeLevel = snapshot?.scope_level || "self";
  const managedDeptIds = (snapshot?.managed_dept_ids ?? []).map(String);
  const managedDeptSet = new Set(managedDeptIds);

  const reqCubes = Array.isArray(snapshot?.req_cubes) ? snapshot.req_cubes : [];
  const workDays = Array.isArray(snapshot?.work_days) ? snapshot.work_days : [];

  const isTop = scopeLevel === "top";
  const isManager = scopeLevel === "manager";
  const effectiveTeamMode = (isTop || isManager) && scopeMode === "team";

  // 1) Filter request cubes strictly in browser (0 requests!)
  const filteredCubes = reqCubes.filter((c) => {
    const u = c.u || "";
    const dKey = getDeptKey(c.d);
    const sKey = getSourceKey(c.s);

    if (!effectiveTeamMode && u !== currentUserId) return false;
    if (
      effectiveTeamMode &&
      isManager &&
      u !== currentUserId &&
      !managedDeptSet.has(dKey)
    ) {
      return false;
    }
    if (departmentId && dKey !== String(departmentId)) return false;
    if (sourceId && sKey !== String(sourceId)) return false;
    if (effectiveTeamMode && employeeId && u !== employeeId) return false;
    return true;
  });

  // 2) Aggregate Request KPIs + Stages + Sources Matrix + Depts + Employees
  let total = 0;
  let won = 0;
  let lost = 0;
  let openCount = 0;
  let overdue = 0;
  let remOpen = 0;
  let remOverdue = 0;

  const stageTotals = new Map();
  for (const s of stages) {
    stageTotals.set(s.id, {
      id: s.id,
      code: s.code,
      name: s.name_ar,
      isTerminal: Boolean(s.is_terminal),
      total: 0,
      overdue: 0,
      remOpen: 0,
    });
  }

  const sourceBuckets = new Map();
  for (const s of sources) {
    sourceBuckets.set(String(s.id), {
      key: String(s.id),
      label: s.name_ar,
      total: 0,
      won: 0,
      lost: 0,
      open: 0,
      overdue: 0,
      remOpen: 0,
      remOverdue: 0,
      byStage: {},
    });
  }

  const deptBuckets = new Map();
  const empReqBuckets = new Map();

  for (const c of filteredCubes) {
    const count = Number(c.total) || 0;
    const ov = Number(c.overdue) || 0;
    const ro = Number(c.rem_open) || 0;
    const rov = Number(c.rem_overdue) || 0;
    const st = stageMap.get(c.st);
    const isWon = st?.code === "won";
    const isLost = st?.code === "lost";
    const isTerminal = Boolean(st?.is_terminal);

    total += count;
    if (isWon) won += count;
    if (isLost) lost += count;
    if (!isTerminal) openCount += count;
    overdue += ov;
    remOpen += ro;
    remOverdue += rov;

    if (st && stageTotals.has(st.id)) {
      const bucket = stageTotals.get(st.id);
      bucket.total += count;
      bucket.overdue += ov;
      bucket.remOpen += ro;
    }

    // Source × Stage matrix
    const sKey = getSourceKey(c.s);
    if (!sourceBuckets.has(sKey)) {
      sourceBuckets.set(sKey, {
        key: sKey,
        label:
          sKey === "__none__"
            ? "غير محدد"
            : sourceMap.get(sKey)?.name_ar || `#${sKey}`,
        total: 0,
        won: 0,
        lost: 0,
        open: 0,
        overdue: 0,
        remOpen: 0,
        remOverdue: 0,
        byStage: {},
      });
    }
    const sb = sourceBuckets.get(sKey);
    sb.total += count;
    if (isWon) sb.won += count;
    if (isLost) sb.lost += count;
    if (!isTerminal) sb.open += count;
    sb.overdue += ov;
    sb.remOpen += ro;
    sb.remOverdue += rov;
    if (c.st != null) {
      sb.byStage[c.st] = (sb.byStage[c.st] || 0) + count;
    }

    // Department comparison
    const dKey = getDeptKey(c.d);
    if (!deptBuckets.has(dKey)) {
      deptBuckets.set(dKey, {
        key: dKey,
        label:
          dKey === "__none__"
            ? "بدون قسم"
            : deptMap.get(dKey)?.name_ar || `#${dKey}`,
        total: 0,
        won: 0,
        lost: 0,
        open: 0,
        overdue: 0,
        remOpen: 0,
        remOverdue: 0,
      });
    }
    const db = deptBuckets.get(dKey);
    db.total += count;
    if (isWon) db.won += count;
    if (isLost) db.lost += count;
    if (!isTerminal) db.open += count;
    db.overdue += ov;
    db.remOpen += ro;
    db.remOverdue += rov;

    // Employee request totals
    const u = c.u || "__unassigned__";
    if (!empReqBuckets.has(u)) {
      empReqBuckets.set(u, {
        userId: u,
        employeeName:
          u === "__unassigned__"
            ? "غير مسند"
            : empMap.get(u)?.full_name || "موظف",
        total: 0,
        won: 0,
        lost: 0,
        open: 0,
        overdue: 0,
        remOpen: 0,
        remOverdue: 0,
      });
    }
    const eb = empReqBuckets.get(u);
    eb.total += count;
    if (isWon) eb.won += count;
    if (isLost) eb.lost += count;
    if (!isTerminal) eb.open += count;
    eb.overdue += ov;
    eb.remOpen += ro;
    eb.remOverdue += rov;
  }

  // 3) Determine which employees' work_days apply to current view
  const allowedWorkUsers = new Set();
  if (!effectiveTeamMode) {
    if (currentUserId) allowedWorkUsers.add(currentUserId);
  } else if (employeeId) {
    allowedWorkUsers.add(employeeId);
  } else if (departmentId) {
    const targetDeptId = String(departmentId);
    for (const emp of employees) {
      const ids = (emp.department_ids ?? []).map(String);
      if (ids.includes(targetDeptId)) allowedWorkUsers.add(emp.id);
    }
    const deptObj = deptMap.get(targetDeptId);
    if (deptObj?.manager_id) allowedWorkUsers.add(deptObj.manager_id);
    for (const c of filteredCubes) {
      if (c.u) allowedWorkUsers.add(c.u);
    }
  } else if (isManager) {
    for (const emp of employees) {
      const ids = (emp.department_ids ?? []).map(String);
      if (ids.some((id) => managedDeptSet.has(id))) allowedWorkUsers.add(emp.id);
    }
    for (const c of filteredCubes) {
      if (c.u) allowedWorkUsers.add(c.u);
    }
  } else {
    // Top manager viewing whole company -> include all returned work_days users
    for (const wd of workDays) {
      if (wd.u) allowedWorkUsers.add(wd.u);
    }
  }

  let totalSysHours = 0;
  let totalSysActions = 0;
  let sysDays = 0;
  let totalManualHours = 0;
  let totalManualItems = 0;
  let manualDays = 0;
  const activeDayPairs = new Set();
  const actionCounts = emptyActionCounts();
  const activityBuckets = new Map();
  const empWorkBuckets = new Map();
  const dailyTrendBuckets = new Map();

  for (const wd of workDays) {
    const u = wd.u;
    if (!u || !allowedWorkUsers.has(u)) continue;

    const sysH = Number(wd.sys_h) || 0;
    const sysA = Number(wd.sys_a) || 0;
    const manH = Number(wd.man_h) || 0;
    const manI = Number(wd.man_i) || 0;

    activeDayPairs.add(`${u}:${wd.dt}`);
    if (wd.dt) {
      const prevDay = dailyTrendBuckets.get(wd.dt) || {
        date: wd.dt,
        shortDate: String(wd.dt).slice(5),
        sysHours: 0,
        manualHours: 0,
        actions: 0,
      };
      prevDay.sysHours = roundOne(prevDay.sysHours + sysH);
      prevDay.manualHours = roundOne(prevDay.manualHours + manH);
      prevDay.actions += sysA;
      dailyTrendBuckets.set(wd.dt, prevDay);
    }
    if (sysA > 0) {
      sysDays += 1;
      totalSysHours += sysH;
      totalSysActions += sysA;
    }
    if (manI > 0) {
      manualDays += 1;
      totalManualHours += manH;
      totalManualItems += manI;
    }

    const sc = wd.sc || {};
    for (const k of Object.keys(actionCounts)) {
      actionCounts[k] += Number(sc[k]) || 0;
    }

    const actObj = wd.act || {};
    for (const [actKey, hrs] of Object.entries(actObj)) {
      const label = activityMap.get(actKey) || `نشاط #${actKey}`;
      const prev = activityBuckets.get(actKey) || { key: actKey, label, hours: 0 };
      prev.hours = roundOne(prev.hours + (Number(hrs) || 0));
      activityBuckets.set(actKey, prev);
    }

    if (!empWorkBuckets.has(u)) {
      empWorkBuckets.set(u, {
        sysDays: 0,
        totalSysHours: 0,
        totalSysActions: 0,
        manualDays: 0,
        totalManualHours: 0,
        totalManualItems: 0,
      });
    }
    const ew = empWorkBuckets.get(u);
    if (sysA > 0) {
      ew.sysDays += 1;
      ew.totalSysHours = roundOne(ew.totalSysHours + sysH);
      ew.totalSysActions += sysA;
    }
    if (manI > 0) {
      ew.manualDays += 1;
      ew.totalManualHours = roundOne(ew.totalManualHours + manH);
      ew.totalManualItems += manI;
    }
  }

  totalSysHours = roundOne(totalSysHours);
  totalManualHours = roundOne(totalManualHours);

  // Merge employee request + work metrics
  const allEmpIds = new Set([...empReqBuckets.keys(), ...empWorkBuckets.keys()]);
  const employeeRows = [...allEmpIds]
    .filter((id) => id !== "__unassigned__" || (empReqBuckets.get(id)?.total ?? 0) > 0)
    .map((id) => {
      const r = empReqBuckets.get(id) || {
        userId: id,
        employeeName: empMap.get(id)?.full_name || "موظف",
        total: 0,
        won: 0,
        lost: 0,
        open: 0,
        overdue: 0,
        remOpen: 0,
        remOverdue: 0,
      };
      const w = empWorkBuckets.get(id) || {
        sysDays: 0,
        totalSysHours: 0,
        totalSysActions: 0,
        manualDays: 0,
        totalManualHours: 0,
        totalManualItems: 0,
      };
      const closed = r.won + r.lost;
      return {
        ...r,
        ...w,
        closeRateTotal: pct(r.won, r.total),
        closeRateClosed: pct(r.won, closed),
        avgSysHoursPerDay: w.sysDays > 0 ? roundOne(w.totalSysHours / w.sysDays) : 0,
        avgMinutesPerAction:
          w.totalSysActions > 0 && w.totalSysHours > 0
            ? roundOne((w.totalSysHours * 60) / w.totalSysActions)
            : 0,
      };
    })
    .sort((a, b) => b.total - a.total || b.totalSysActions - a.totalSysActions);

  const sourceRows = [...sourceBuckets.values()]
    .filter((s) => s.key !== "__none__" || s.total > 0)
    .map((s) => ({
      ...s,
      closeRateTotal: pct(s.won, s.total),
      closeRateClosed: pct(s.won, s.won + s.lost),
    }))
    .sort((a, b) => b.total - a.total);

  const departmentRows = [...deptBuckets.values()]
    .map((d) => ({
      ...d,
      closeRateTotal: pct(d.won, d.total),
      closeRateClosed: pct(d.won, d.won + d.lost),
    }))
    .sort((a, b) => b.total - a.total);

  const stageRows = [...stageTotals.values()].map((s) => ({
    ...s,
    sharePct: pct(s.total, total),
  }));

  const activityRows = [...activityBuckets.values()].sort(
    (a, b) => b.hours - a.hours,
  );

  const dailyTrendRows = [...dailyTrendBuckets.values()].sort((a, b) =>
    a.date.localeCompare(b.date),
  );

  // Filter options strictly matching allowed scope
  const availableDepartmentIds = new Set();
  for (const c of reqCubes) {
    if (!effectiveTeamMode && c.u !== currentUserId) continue;
    if (
      effectiveTeamMode &&
      isManager &&
      c.u !== currentUserId &&
      !managedDeptSet.has(getDeptKey(c.d))
    ) {
      continue;
    }
    availableDepartmentIds.add(getDeptKey(c.d));
  }
  const currentUserEmp = empMap.get(currentUserId);
  if (currentUserEmp?.department_ids) {
    for (const id of currentUserEmp.department_ids) {
      availableDepartmentIds.add(String(id));
    }
  }
  if (effectiveTeamMode && isManager) {
    for (const id of managedDeptIds) availableDepartmentIds.add(id);
  }
  const deptOptions = [];
  if (availableDepartmentIds.has("__none__")) {
    deptOptions.push({ id: "__none__", name_ar: "بدون قسم" });
  }
  for (const d of departments) {
    if ((isTop && effectiveTeamMode) || availableDepartmentIds.has(String(d.id))) {
      deptOptions.push({ id: String(d.id), name_ar: d.name_ar });
    }
  }

  const empOptions = [];
  if (effectiveTeamMode) {
    const candidateIds = new Set();
    if (currentUserId) candidateIds.add(currentUserId);
    if (isTop) {
      for (const e of employees) candidateIds.add(e.id);
    } else {
      for (const e of employees) {
        if ((e.department_ids ?? []).some((id) => managedDeptSet.has(String(id)))) {
          candidateIds.add(e.id);
        }
      }
    }
    for (const c of reqCubes) {
      if (isTop || managedDeptSet.has(getDeptKey(c.d))) {
        if (c.u) candidateIds.add(c.u);
      }
    }
    for (const e of employees) {
      if (candidateIds.has(e.id)) {
        empOptions.push({ id: e.id, full_name: e.full_name });
      }
    }
  }

  const closedTotal = won + lost;

  return {
    scopeLevel,
    effectiveTeamMode,
    managedDeptIds,
    deptOptions,
    empOptions,
    sourceOptions: sources.map((s) => ({ id: String(s.id), name_ar: s.name_ar })),
    stages,
    summary: {
      total,
      won,
      lost,
      open: openCount,
      overdue,
      remOpen,
      remOverdue,
      closeRateTotal: pct(won, total),
      closeRateClosed: pct(won, closedTotal),
    },
    work: {
      activeDays: activeDayPairs.size,
      sysDays,
      totalSysHours,
      avgSysHoursPerDay: sysDays > 0 ? roundOne(totalSysHours / sysDays) : 0,
      totalSysActions,
      avgMinutesPerAction:
        totalSysActions > 0 && totalSysHours > 0
          ? roundOne((totalSysHours * 60) / totalSysActions)
          : 0,
      manualDays,
      totalManualHours,
      avgManualHoursPerDay:
        manualDays > 0 ? roundOne(totalManualHours / manualDays) : 0,
      totalManualItems,
      actionCounts,
      activityRows,
    },
    stageRows,
    sourceRows,
    departmentRows,
    employeeRows,
    dailyTrendRows,
  };
};
