# Data guide

Three JSON files in `data/`. All data is synthetic and created for Torodo. Nadipaar Ferry Co-operative, its jetties and its routes are fictional.

Do not edit these files. The reviewer's checks use them exactly as they are.

## `network.json`

| Key | What it holds |
| --- | --- |
| `valid_from`, `valid_to` | The timetable covers 2027-01-01 to 2027-03-31. |
| `timezone` | `Asia/Kolkata`. All times are Indian Standard Time. |
| `jetties` | 8 jetties: `code`, `name`, `name_hi` (Hindi name), `min_change_min`, `note`. |
| `routes` | 4 routes: `id` (R1 to R4), `name`, `name_hi`, `colour`. |
| `services` | 7 service patterns. `days` is **Monday first**: `[Mon, Tue, Wed, Thu, Fri, Sat, Sun]`. |
| `service_exceptions` | Dates where the normal pattern changes: `remove` these services, then `add` those. |
| `trips` | 226 trips. Each has `id`, `route`, `service`, `headsign` and `stops`. |

Each stop in a trip:

```json
{ "jetty": "MJT", "arr": "07:00", "dep": "07:03" }
```

- The first stop has `arr: null`. The last stop has `dep: null`.
- Middle stops have a short wait, so `arr` and `dep` differ.
- Times can pass midnight: `24:00`, `24:40`, `25:00`.

### The routes

| Route | Name | Stops (one direction) | Runs |
| --- | --- | --- | --- |
| R1 | Town Crossing | Bhuvanghat (Pier A) - Pipaltola | Every 30 min Mon-Sat, every 45 min Sun, extra night boats on 14 Jan |
| R2 | Island Line | Bhuvanghat (Pier B) - Majhi Tapu - Chandrachar - Sarson Char | Hourly Mon-Sat, every 2 hours Sun |
| R3 | Upriver Line | Pipaltola - Kaithi Ghat - Lohapul | Every 45 min, every day |
| R4 | Market Boat | Nayabazar Ghat - Chandrachar - Kaithi Ghat | Hourly on market days (Mon, Wed, Sat), 3 boats on Tue, Thu and Fri, none on Sun |

Trip ids look like `R2-BHG-0940-WKD`: route, first jetty, first departure time, service.

## `alerts.json`

| `type` | Fields | Changes the plan? |
| --- | --- | --- |
| `cancellation` | `trip_ids`, `dates` | Yes. Those trips do not run on those dates. |
| `jetty_closed` | `jetty`, `from`, `to` (both inclusive) | Yes. Nobody can board or get off there. |
| `notice` | `from`, `to` | No. Display only. |
| `delay_warning` | `route`, `dates` | No. Display only. |

## `fares.json`

Adult fares in rupees per route (`flat` or `by_stops`) and a night surcharge for boats leaving at or after 22:00. Rule R9 in `planner-rules.md` explains how to use it.

## Running the page locally

`fetch()` does not work when you double-click `index.html` (a `file://` address). Serve the folder instead, for example:

- `python -m http.server 8000` in the project folder, then open `http://localhost:8000/`, or
- the free **Live Server** extension in VS Code.

Run the tests at `http://localhost:8000/tests/`, or in a terminal with `node tests/run-node.mjs`.
