// calendar.js - which services and trips run on a date.
// Read rules R3 and R5 in docs/planner-rules.md before you change anything here.

/** Monday = 0, Tuesday = 1 ... Sunday = 6, for a "YYYY-MM-DD" date. */

/**
 * calendar.js
 * Handles weekdays, active services, cancellations
 * and closed jetties.
 */

/** Monday = 0, Tuesday = 1 ... Sunday = 6 */
export function weekdayIndex(dateStr) {
  const day = new Date(`${dateStr}T00:00:00Z`).getUTCDay();
  return (day + 6) % 7;
}

/** Get services running on the selected date. */
export function activeServices(network, dateStr) {
  const i = weekdayIndex(dateStr);
  const active = new Set();

  // Get services based on weekday.
  for (const service of network.services) {
    if (service.days[i] === 1) {
      active.add(service.id);
    }
  }

  // Apply special date exceptions.
  const exception = (network.service_exceptions || [])
    .find(item => item.date === dateStr);

  if (exception) {
    for (const id of exception.remove || []) {
      active.delete(id);
    }

    for (const id of exception.add || []) {
      active.add(id);
    }
  }

  return active;
}

/** Check whether a trip is cancelled on a particular date. */
export function isCancelled(alerts, tripId, dateStr) {
  const alertList = Array.isArray(alerts)
    ? alerts
    : (alerts?.alerts || []);

  return alertList.some(alert =>
    alert.type === "cancellation" &&
    (alert.trip_ids || []).includes(tripId) &&
    (alert.dates || []).includes(dateStr)
  );
}

/** Check whether a jetty is closed on a particular date. */
export function isJettyClosed(alerts, jettyCode, dateStr) {
  const alertList = Array.isArray(alerts)
    ? alerts
    : (alerts?.alerts || []);

  return alertList.some(alert =>
    alert.type === "jetty_closed" &&
    alert.jetty === jettyCode &&
    dateStr >= alert.from &&
    dateStr <= alert.to
  );
}
