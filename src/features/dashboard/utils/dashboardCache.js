const CAIRO_TZ = "Africa/Cairo";
const CACHE_PREFIX = "nile_dash_v1:";

export const getCairoToday = () =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone: CAIRO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());

export const getCairoMonthStart = () => `${getCairoToday().slice(0, 7)}-01`;

/**
 * 2 automatic refresh slots per day (Africa/Cairo):
 *  - AM: 00:00 -> 13:59
 *  - PM: 14:00 -> 23:59
 */
export const getCairoRefreshSlot = () => {
  const today = getCairoToday();
  const hourStr = new Intl.DateTimeFormat("en-GB", {
    timeZone: CAIRO_TZ,
    hour: "2-digit",
    hour12: false,
  }).format(new Date());
  const hour = Number(hourStr);
  const half = Number.isFinite(hour) && hour >= 14 ? "PM" : "AM";
  return `${today}-${half}`;
};

export const buildDashboardCacheKey = ({
  userId,
  roleCode,
  fromDate,
  toDate,
}) => `${CACHE_PREFIX}${userId}:${roleCode}:${fromDate}:${toDate}`;

export const readDashboardCache = (params) => {
  try {
    const key = buildDashboardCacheKey(params);
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || !parsed.data) return null;
    return parsed;
  } catch {
    return null;
  }
};

export const writeDashboardCache = (params, data) => {
  try {
    const key = buildDashboardCacheKey(params);
    const userPrefix = `${CACHE_PREFIX}${params.userId}:`;

    // Keep storage clean by removing older keys for the same user
    const keysToDelete = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(userPrefix) && k !== key) {
        keysToDelete.push(k);
      }
    }
    for (const oldKey of keysToDelete) {
      localStorage.removeItem(oldKey);
    }

    const entry = {
      slot: getCairoRefreshSlot(),
      fetchedAt: new Date().toISOString(),
      data,
    };
    localStorage.setItem(key, JSON.stringify(entry));
    return entry;
  } catch {
    return {
      slot: getCairoRefreshSlot(),
      fetchedAt: new Date().toISOString(),
      data,
    };
  }
};

export const clearAllDashboardCache = () => {
  try {
    const keysToDelete = [];
    for (let i = 0; i < localStorage.length; i += 1) {
      const k = localStorage.key(i);
      if (k && k.startsWith(CACHE_PREFIX)) {
        keysToDelete.push(k);
      }
    }
    for (const k of keysToDelete) {
      localStorage.removeItem(k);
    }
  } catch {
    // Ignore storage errors
  }
};
