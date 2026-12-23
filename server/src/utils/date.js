const PKT_OFFSET_MS = 5 * 60 * 60 * 1000;

// Aaj ki PKT date "YYYY-MM-DD" (daily limit aur reset ke liye)
export function pktDateKey(date = new Date()) {
  return new Date(date.getTime() + PKT_OFFSET_MS).toISOString().slice(0, 10);
}

// PKT din ki shuruaat (UTC Date)
export function startOfPktDay(date = new Date()) {
  const key = pktDateKey(date);
  return new Date(new Date(`${key}T00:00:00.000Z`).getTime() - PKT_OFFSET_MS);
}

export function addDays(date, days) {
  return new Date(date.getTime() + days * 24 * 60 * 60 * 1000);
}

export function daysLeft(target, from = new Date()) {
  return Math.max(0, Math.ceil((new Date(target) - from) / (24 * 60 * 60 * 1000)));
}