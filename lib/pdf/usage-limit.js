const STORAGE_KEY = "litepdf_ops_v1";
export const FREE_DAILY_LIMIT = 5;

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

/**
 * @returns {{ date: string, count: number }}
 */
function readUsage() {
  if (typeof window === "undefined") {
    return { date: todayKey(), count: 0 };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { date: todayKey(), count: 0 };
    const parsed = JSON.parse(raw);
    if (parsed.date !== todayKey()) {
      return { date: todayKey(), count: 0 };
    }
    return { date: parsed.date, count: Number(parsed.count) || 0 };
  } catch {
    return { date: todayKey(), count: 0 };
  }
}

function writeUsage(count) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(
    STORAGE_KEY,
    JSON.stringify({ date: todayKey(), count })
  );
}

export function getRemainingFreeOps() {
  const { count } = readUsage();
  return Math.max(0, FREE_DAILY_LIMIT - count);
}

export function canRunFreeOp() {
  return getRemainingFreeOps() > 0;
}

export function recordFreeOp() {
  const { count } = readUsage();
  writeUsage(count + 1);
  const remaining = getRemainingFreeOps();
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("litepdf:usage"));
  }
  return remaining;
}
