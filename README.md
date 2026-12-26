# Task 3: Journey Planner in JavaScript

> **For your certificate you only need the steps in START-HERE.md.** This file describes the full project. It is optional.

**Field:** Web Development · **Level:** Applied · **Time:** about 18 hours
**Organisation:** Nadipaar Ferry Co-operative (fictional), Bhuvanghat

> Data notice: all data is synthetic and created for Torodo. Nadipaar Ferry Co-operative, its jetties, routes, timetables and alerts are made up.

---

## The situation

Nadipaar Ferry Co-operative (fictional) runs 4 boat routes between 8 jetties on the Sonmati river: the town, two river banks and three sandbank islands (chars). Every day the ticket counter is asked the same question: *"How do I get from Sarson Char to Lohapul, and when do I have to leave?"* Staff answer it with a printed timetable and mental arithmetic. They often forget that changing boats at Bhuvanghat takes 8 minutes because the two piers are 400 m apart, or that the Market Boat does not run on Sundays.

The office wants a **journey planner page** that works on a basic phone and can be shared as a link on WhatsApp. They have written down:

- the exact planning rules (`docs/planner-rules.md`, rules R1 to R10), and
- what the page must do (`docs/ui-requirements.md`, U1 to U10).

A volunteer started the code and then left. Two helper files have bugs, and the planner itself is empty. **Your job is to finish it**: fix the helpers, write the planner, and build a page that keeps the search in the address bar.

## What is in this kit

Copy everything inside `starter/` into a new GitHub repository (including the hidden `.github` folder). That is your project.

| File | What it is |
| --- | --- |
| `starter/index.html` | The planner page: a form and an empty results area. |
| `starter/css/app.css` | Starter styles. Change them as you like. |
| `starter/js/main.js` | Half done. Loads the data and fills the jetty lists, then only prints raw JSON. |
| `starter/js/time.js` | Time helpers. **Has bugs** with times after midnight and with zero padding. `displayTime` is empty. |
| `starter/js/calendar.js` | Which services and trips run on a date. **Has bugs**, and two functions are empty. |
| `starter/js/planner.js` | `planJourney()` and `legFare()`. Empty: you write them. |
| `starter/js/url-state.js` | `readQuery()` and `toSearch()` for the address bar. Empty: you write them. |
| `starter/data/network.json` | 8 jetties, 4 routes, 7 service patterns, 2 special dates and 226 trips (not in time order). |
| `starter/data/alerts.json` | 6 alerts: cancellations, a jetty closure, and notices that must not change the plan. |
| `starter/data/fares.json` | Fares per route and a night surcharge. |
| `starter/docs/planner-rules.md` | The office's planning rules R1 to R10 and the result format. Read it fully first. |
| `starter/docs/ui-requirements.md` | What the page must do, U1 to U10, including exact messages. |
| `starter/docs/data-guide.md` | What every field in the data means, and how to run the page locally. |
| `starter/tests/cases.json` | 28 journey test cases with expected results. |
| `starter/tests/unit.js` | 14 small tests for the helper functions. |
| `starter/tests/runner.js` | Runs both sets of tests. |
| `starter/tests/index.html` | Test page for the browser: open `/tests/` on your local server or on GitHub Pages. |
| `starter/tests/run-node.mjs` | The same tests in a terminal: `node tests/run-node.mjs`. |
| `starter/.github/workflows/tests.yml` | GitHub Actions: runs the tests on every push and shows a green tick or a red cross. |
| `starter/package.json` | Only so Node treats the files as modules. There is nothing to install. |

At the start, 41 of the 42 tests fail. That is expected. When you finish, all of them pass.

**Do not edit anything in `tests/` or `data/`.** The reviewer runs those exact files.

## What you need (all free)

- A current browser (Chrome, Edge or Firefox) and its developer tools.
- A code editor such as VS Code.
- A way to serve the folder locally: `python -m http.server 8000`, or the VS Code **Live Server** extension. (`fetch()` does not work if you double-click `index.html`.)
- Node.js 18 or newer, if you want to run the tests in a terminal. Optional: GitHub Actions runs them for you.
- Git and a free GitHub account, with GitHub Pages.

No frameworks, no npm packages and no build step. Plain HTML, CSS and JavaScript modules.

## Steps

1. **Set up.** Create a public GitHub repository and copy the contents of `starter/` into it. Turn on GitHub Pages (Settings, Pages, deploy from the `main` branch, root folder). Serve the folder locally and open `/tests/`. Look at what fails.
2. **Read the rules and the data.** Read `planner-rules.md` and `data-guide.md` from top to bottom. Then pick three cases from `tests/cases.json` (one with a change) and work out the answer by hand from `network.json`. Write your working in `NOTES.md`.
3. **Fix `time.js`.** Make `toMinutes` and `fromMinutes` work for every time, including `24:10`, and write `displayTime`. The first five unit tests should pass.
4. **Fix `calendar.js`.** Find out why `weekdayIndex` gives the wrong day, make `activeServices` apply `service_exceptions`, and write `isCancelled` and `isJettyClosed`.
5. **Write the planner.** Write `legFare`, then `planJourney`. A good order: the R2 checks first, then direct boats only, then one change, then two changes, then the R8 tie-breaks. Run the tests after each step.
6. **Write `url-state.js`.** `readQuery` and `toSearch`, as their comments describe.
7. **Build the page.** Replace the raw JSON with the real view and do U1 to U9: summary line, legs, changes with waiting time, next-day times, messages, address bar with `pushState`, Back and Forward, Swap, Copy link, and the "could not be loaded" state.
8. **Test it like a passenger.** Try it at 360 px width in the device toolbar, with the keyboard only, with the Back button after three searches, with a broken link such as `?date=15-01-2027`, and with one data file renamed (then rename it back).
9. **Write `NOTES.md`.** Include: each bug you found in the starter (what went wrong, why, and your fix); how your planner works in 5 to 8 sentences; your three hand-worked cases; and one thing you would improve next.
10. **Publish.** Push, wait for the green tick, then open your GitHub Pages address and its `/tests/` page in a private window.

## Deliverables

- A public GitHub repository with your finished code and a green **tests** run on the latest commit.
- A working GitHub Pages site: the planner at the root and the test page at `/tests/`.
- `NOTES.md` as described in step 9.
- A `README.md` whose **first line** is the link to your GitHub Pages site.

## How to submit

Submit **one link**: your public GitHub repository, for example `https://github.com/your-name/nadipaar-planner`. The first line of its `README.md` must be your GitHub Pages link. Check both in a private browser window without logging in. Do not upload files anywhere; Torodo only takes links.

## Acceptance criteria (what the reviewer checks)

1. The repository is public, the latest commit has a green **tests** run, and `tests/` and `data/` are unchanged from the kit.
2. The live `/tests/` page shows **ALL TESTS PASSED** with unit 14/14 and journeys 28/28.
3. The reviewer opens three more search links on your live page (cases you have not seen). Each shows the correct summary line (or the correct U5 message) and the correct legs.
4. After two searches, the address bar shows `?from=...&to=...&date=...&time=...` in that order, and **Back** brings back the earlier form values and result.
5. A boat after midnight shows as `00:xx (next day)`, the page has no sideways scrolling at 360 px, and a broken link shows a message instead of a blank page or an error.
6. `NOTES.md` names the bugs in `time.js` and `calendar.js` with the fix for each, and explains how the planner works.

## Check yourself before you submit

- Does `/tests/` say ALL TESTS PASSED on GitHub Pages, not only on your laptop?
- Open `?from=PPT&to=MJT&date=2027-01-12&time=06:45`. Why does the plan leave at 06:50 and not at 07:20?
- Open `?from=BHG&to=KTG&date=2027-01-12&time=06:25`. Why does it leave at 07:00 when a 06:30 boat exists?
- What does your page show for `?from=BHG&to=PPT&date=2027-01-14&time=23:30`, and what does it show for 13 January?
- `new Date("2027-01-15")` is read as midnight UTC. On a laptop set to New York time, which weekday would `getDay()` give, and why does your `weekdayIndex` not care?
- Press Back twice after three searches. Do the form fields and the result both go back?
