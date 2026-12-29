const CAIRO_TZ = "Africa/Cairo";

// Friday = 5, Saturday = 6 (weekend in Egypt)
const isWeekendDay = (dayOfWeek) => dayOfWeek === 5 || dayOfWeek === 6;

export const getTodayCairo = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const getNowCairoIso = () => {
  const parts = new Intl.DateTimeFormat("sv-SE", {
    timeZone: CAIRO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(new Date());
  return parts.replace(" ", "T");
};

export const getTodayBoundsCairo = () => {
  const todayStr = getTodayCairo();
  const nowIso = getNowCairoIso();
  return {
    todayStr,
    nowIso,
    startOfTodayIso: `${todayStr}T00:00:00`,
    endOfTodayIso: `${todayStr}T23:59:59`,
  };
};

/**
 * Returns the ISO date string (YYYY-MM-DDT23:59:59) marking the cutoff
 * for `businessDays` working days ago (excluding Friday & Saturday).
 * Example (businessDays = 2):
 *  - Sun -> Wed | Mon -> Thu | Tue -> Sun | Wed -> Mon | Thu -> Tue
 */
export const getOverdueCutoffIso = (businessDays = 2) => {
  const todayStr = getTodayCairo();
  const d = new Date(`${todayStr}T12:00:00Z`);
  let counted = 0;

  while (counted < businessDays) {
    d.setUTCDate(d.getUTCDate() - 1);
    if (!isWeekendDay(d.getUTCDay())) {
      counted += 1;
    }
  }

  // Anything strictly older than the start of that working day?
  // Go one more step back so: Sun -> before Wed 23:59:59 (Thu + Sun = 2 full business days).
  d.setUTCDate(d.getUTCDate() - 1);
  while (isWeekendDay(d.getUTCDay())) {
    d.setUTCDate(d.getUTCDate() - 1);
  }

  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}T23:59:59`;
};

/**
 * Counts working days (excluding Friday & Saturday) elapsed since `isoValue`.
 */
export const getBusinessDaysSince = (isoValue) => {
  if (!isoValue) return 0;
  const startStr = String(isoValue).slice(0, 10);
  const todayStr = getTodayCairo();
  const start = new Date(`${startStr}T12:00:00Z`);
  const end = new Date(`${todayStr}T12:00:00Z`);
  if (Number.isNaN(start.getTime()) || start >= end) return 0;

  let days = 0;
  const cur = new Date(start);
  while (cur < end) {
    cur.setUTCDate(cur.getUTCDate() + 1);
    if (!isWeekendDay(cur.getUTCDay())) {
      days += 1;
    }
  }
  return days;
};
