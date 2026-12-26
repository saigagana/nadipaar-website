// time.js - helpers for "HH:MM" times on a service day.
// Times can go past midnight: "24:20" means 00:20 the next morning
// (see "time_format" in data/network.json). Never wrap them back to 00:20.

/** "07:05" -> 425, "24:10" -> 1450 */

/**
 * Convert HH:MM into total minutes.
 * Example: 07:05 -> 425
 */
export function toMinutes(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);
  return hours * 60 + minutes;
}

/**
 * Convert total minutes into HH:MM.
 * Example: 425 -> 07:05
 * Example: 1450 -> 24:10
 */
export function fromMinutes(total) {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/**
 * Display time in a human-readable format.
 * Example: 07:05 -> 07:05
 * Example: 24:10 -> 00:10 (next day)
 */
export function displayTime(hhmm) {
  const [hours, minutes] = hhmm.split(":").map(Number);

  if (hours >= 24) {
    const nextDayHours = hours % 24;

    return `${String(nextDayHours).padStart(2, "0")}:${String(minutes).padStart(2, "0")} (next day)`;
  }

  return hhmm;
}

/**
 * Calculate minutes between two times.
 * Example: 07:00 to 08:00 -> 60
 */
export function minutesBetween(a, b) {
  return toMinutes(b) - toMinutes(a);
}
