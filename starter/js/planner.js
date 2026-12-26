// planner.js - the journey planner. Follow docs/planner-rules.md exactly.

import { toMinutes, fromMinutes } from './time.js';
import {
  activeServices,
  isCancelled,
  isJettyClosed
} from './calendar.js';

/**
 * Validate YYYY-MM-DD as a real calendar date.
 */
function isValidDate(value) {
  if (typeof value !== 'string' ||
      !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}

/**
 * Validate HH:MM between 00:00 and 23:59.
 */
function isValidTime(value) {
  if (typeof value !== 'string' ||
      !/^\d{2}:\d{2}$/.test(value)) {
    return false;
  }

  const [hours, minutes] = value.split(':').map(Number);

  return hours >= 0 && hours <= 23 &&
    minutes >= 0 && minutes <= 59;
}

/**
 * Find the best journey.
 */
export function planJourney(data, query) {
  const { network, alerts, fares } = data;

  // R2.1: Validate query.
  if (
    !query ||
    !isValidDate(query.date) ||
    !isValidTime(query.time)
  ) {
    return { found: false, reason: 'bad-query' };
  }

  // R2.2: Validate jetties.
  const jettyCodes = new Set(
    network.jetties.map(j => j.code)
  );

  if (
    !jettyCodes.has(query.from) ||
    !jettyCodes.has(query.to)
  ) {
    return { found: false, reason: 'unknown-jetty' };
  }

  // R2.3: Same jetty.
  if (query.from === query.to) {
    return { found: false, reason: 'same-jetty' };
  }

  // R2.4: Check timetable dates.
  if (
    query.date < network.valid_from ||
    query.date > network.valid_to
  ) {
    return { found: false, reason: 'outside-timetable' };
  }

  // R2.5: Check closed origin and destination.
  if (
    isJettyClosed(alerts, query.from, query.date) ||
    isJettyClosed(alerts, query.to, query.date)
  ) {
    return { found: false, reason: 'jetty-closed' };
  }

  // R3: Find active services.
  const services = activeServices(network, query.date);

  const runningTrips = network.trips.filter(trip =>
    services.has(trip.service) &&
    !isCancelled(alerts, trip.id, query.date)
  );

  // R2.6: Check whether any boat can be boarded at origin.
  const hasService = runningTrips.some(trip =>
    trip.stops.some(stop =>
      stop.jetty === query.from &&
      stop.dep !== null
    )
  );

  if (!hasService) {
    return { found: false, reason: 'no-service' };
  }

  const jettyMap = new Map(
    network.jetties.map(j => [j.code, j])
  );

  const startTime = toMinutes(query.time);
  const journeys = [];

  /**
   * Search possible journeys using at most 3 boats.
   */
  function search(
    currentJetty,
    currentTime,
    visited,
    usedTrips,
    legs
  ) {
    // Maximum 2 changes = 3 boats.
    if (legs.length >= 3) return;

    for (const trip of runningTrips) {
      // Do not reuse a trip.
      if (usedTrips.has(trip.id)) continue;

      const stops = trip.stops;

      for (let i = 0; i < stops.length; i++) {
        const boardingStop = stops[i];

        // Must board at current jetty.
        if (boardingStop.jetty !== currentJetty) continue;

        // Cannot board at the last stop.
        if (boardingStop.dep === null) continue;

        if (
          isJettyClosed(
            alerts,
            boardingStop.jetty,
            query.date
          )
        ) continue;

        const departure = toMinutes(boardingStop.dep);

        // R6 and R7: Departure must be after ready time.
        if (departure < currentTime) continue;

        for (let j = i + 1; j < stops.length; j++) {
          const arrivalStop = stops[j];

          // Cannot get off at the first stop.
          if (arrivalStop.arr === null) continue;

          // Cannot revisit a jetty.
          if (visited.has(arrivalStop.jetty)) continue;

          // Cannot get off at a closed jetty.
          if (
            isJettyClosed(
              alerts,
              arrivalStop.jetty,
              query.date
            )
          ) continue;

          const arrival = toMinutes(arrivalStop.arr);

          const fare = legFare(
            fares,
            trip.route,
            j - i,
            boardingStop.dep
          );

          const newLeg = {
            trip: trip.id,
            route: trip.route,
            from: boardingStop.jetty,
            to: arrivalStop.jetty,
            depart: boardingStop.dep,
            arrive: arrivalStop.arr,
            _departure: departure,
            _arrival: arrival,
            _fare: fare
          };

          const newLegs = [...legs, newLeg];

          // Destination reached.
          if (arrivalStop.jetty === query.to) {
            const cleanLegs = newLegs.map(leg => ({
              trip: leg.trip,
              route: leg.route,
              from: leg.from,
              to: leg.to,
              depart: leg.depart,
              arrive: leg.arrive
            }));

            journeys.push({
              found: true,
              depart: cleanLegs[0].depart,
              arrive: cleanLegs[cleanLegs.length - 1].arrive,
              changes: cleanLegs.length - 1,
              fare: newLegs.reduce(
                (sum, leg) => sum + leg._fare,
                0
              ),
              legs: cleanLegs,
              _arrival: arrival,
              _departure: newLegs[0]._departure,
              _ids: newLegs.map(leg => leg.trip).join('+')
            });

            continue;
          }

          // Continue with another boat.
          if (newLegs.length < 3) {
            const nextJetty = jettyMap.get(
              arrivalStop.jetty
            );

            const changeTime =
              nextJetty.min_change_min ?? 5;

            const nextReadyTime = arrival + changeTime;

            const nextVisited = new Set(visited);
            nextVisited.add(arrivalStop.jetty);

            const nextUsedTrips = new Set(usedTrips);
            nextUsedTrips.add(trip.id);

            search(
              arrivalStop.jetty,
              nextReadyTime,
              nextVisited,
              nextUsedTrips,
              newLegs
            );
          }
        }
      }
    }
  }

  // Begin searching from the origin.
  search(
    query.from,
    startTime,
    new Set([query.from]),
    new Set(),
    []
  );

  // R2.7: No valid journey.
  if (journeys.length === 0) {
    return { found: false, reason: 'no-more-today' };
  }

  // R8: Select the best journey.
  journeys.sort((a, b) =>
    a._arrival - b._arrival ||
    a.changes - b.changes ||
    b._departure - a._departure ||
    a._ids.localeCompare(b._ids)
  );

  const best = journeys[0];

  return {
    found: true,
    depart: best.depart,
    arrive: best.arrive,
    changes: best.changes,
    fare: best.fare,
    legs: best.legs
  };
}

/**
 * Calculate adult fare for one leg.
 * R9.
 */
export function legFare(
  fares,
  routeId,
  stopsTravelled,
  departHHMM
) {
  const route = fares.routes[routeId];

  if (!route) return 0;

  let fare = 0;

  if (route.type === 'flat') {
    fare = route.adult;
  } else if (route.type === 'by_stops') {
    fare = route.adult[stopsTravelled - 1] ?? 0;
  }

  // Add night surcharge from 22:00 onwards.
  if (
    toMinutes(departHHMM) >=
    toMinutes(fares.night_surcharge.from)
  ) {
    fare += fares.night_surcharge.adult;
  }

  return fare;
}
