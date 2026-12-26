# Journey planner rules (R1 to R10)

Nadipaar Ferry Co-operative (fictional) - operations office, version 3, January 2027.

These rules decide what `planJourney(data, query)` in `js/planner.js` must return. The tests in `tests/cases.json` were worked out from these rules. When the tests and your idea of "sensible" disagree, the rules win.

---

## R1. The query

```js
{ from: "BHG", to: "KTG", date: "2027-01-15", time: "07:00" }
```

- `from` and `to` are jetty codes from `network.jetties`.
- `date` is `YYYY-MM-DD` and must be a real calendar date.
- `time` is `HH:MM` with two digits each, from `00:00` to `23:59`. It means "I can leave at this time or later".

## R2. Checks, in this order

Stop at the first check that fails and return `{ found: false, reason: "<code>" }`.

| Order | Reason code | When |
| --- | --- | --- |
| 1 | `bad-query` | `date` is not a real `YYYY-MM-DD` date, or `time` is not `HH:MM` between `00:00` and `23:59`. |
| 2 | `unknown-jetty` | `from` or `to` is missing or is not a jetty code. |
| 3 | `same-jetty` | `from` and `to` are the same. |
| 4 | `outside-timetable` | `date` is before `valid_from` or after `valid_to` in `network.json`. |
| 5 | `jetty-closed` | `from` or `to` is closed on that date (R5). |
| 6 | `no-service` | On that date no running trip lets you board at `from`, at any time of day. |
| 7 | `no-more-today` | There is service, but no journey that follows R6 to R8. |

## R3. Which trips run on a date

1. Find the weekday. The `days` arrays in `network.services` are **Monday first**: `[Mon, Tue, Wed, Thu, Fri, Sat, Sun]`. A `1` means the service runs that day.
2. Apply `network.service_exceptions` for that exact date: first remove the services in `remove`, then add the services in `add`.
3. A trip runs if its `service` is in that set **and** no alert of type `cancellation` lists its id for that date.

Work out the weekday from the date text itself. Do not let the computer's time zone change the day.

## R4. The service day

Only trips of the chosen `date` count. A trip's times can go past midnight: `24:20` is 00:20 the next morning, but it still belongs to the date it started on. So on 14 January the Mela boats at `24:00` and `24:40` are part of 14 January. A query for 15 January at `00:10` does **not** see them.

## R5. Boarding, getting off and closed jetties

- You board at a stop using its `dep` time and get off using its `arr` time. Middle stops have both, and they differ because the boat waits there for 2 to 4 minutes.
- You cannot board where `dep` is `null` (the last stop) or get off where `arr` is `null` (the first stop).
- An alert of type `jetty_closed` closes a jetty from `from` to `to`, **both dates included**. Boats still run past a closed jetty, but nobody can board or get off there.

## R6. The first boat

The first boat must leave `from` at or after the query `time`. Leaving exactly at that time is fine.

## R7. Changing boats

- If you get off at jetty J at time `a`, the next boat must leave J at or after `a + J.min_change_min`. Bhuvanghat needs 8 minutes (two piers), Nayabazar Ghat 6, every other jetty 5.
- Moving to another trip is always a change, even on the same route.
- At most **2 changes** (3 boats).
- Never get off at a jetty you have already been at in this journey, including `from`.

## R8. Choosing the best journey

Compare every journey allowed by R5 to R7 and pick the best:

1. The **earliest arrival** at `to`.
2. If equal: **fewer changes**.
3. If still equal: the **later departure** from `from` (less waiting at the jetty).
4. If still equal: the smaller text when the trip ids of the legs are joined with `+`.

## R9. Fare

For each leg, read `fares.routes[route]`:

- `flat`: the fare is `adult`.
- `by_stops`: the fare is `adult[stopsTravelled - 1]`. `stopsTravelled` counts the stops after the one where you board, up to and including the one where you get off. Bhuvanghat to Chandrachar on the Island Line is 2 stops.
- Add `night_surcharge.adult` (5) if the leg leaves at or after `22:00`. Times like `24:00` count as after 22:00.

The journey fare is the sum of the leg fares.

## R10. Other alerts

Alerts of type `notice` and `delay_warning` are for display only. They never change the plan.

---

## Result format

When a journey is found:

```json
{
  "found": true,
  "depart": "07:00",
  "arrive": "07:55",
  "changes": 1,
  "fare": 25,
  "legs": [
    { "trip": "R1-BHG-0700-WKD", "route": "R1", "from": "BHG", "to": "PPT", "depart": "07:00", "arrive": "07:15" },
    { "trip": "R3-PPT-0730-DLY", "route": "R3", "from": "PPT", "to": "KTG", "depart": "07:30", "arrive": "07:55" }
  ]
}
```

- `depart` is the first leg's `depart`; `arrive` is the last leg's `arrive`.
- All times are written exactly as in `network.json` (so `24:15`, not `00:15`). Turning them into `00:15 (next day)` is the page's job, not the planner's.
- You may add extra fields (for example jetty names or waiting minutes). The tests ignore them.

When no journey is found:

```json
{ "found": false, "reason": "no-more-today" }
```
