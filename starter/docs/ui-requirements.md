# Journey planner page: what it must do (U1 to U10)

Nadipaar Ferry Co-operative (fictional) - office team, January 2027.

The ticket counter staff will share links to this page on WhatsApp ("here is your boat plan"). Most passengers open it on a basic Android phone. Keep it simple, fast and readable.

---

## U1. The form

- From and To lists show the jetty **names**, with the jetty **code** as each option's value.
- A **Swap** button swaps From and To. It must not submit the form.
- Date (1 January to 31 March 2027) and "Leave at or after" time.
- Every field has a visible label.

## U2. The search lives in the address bar

After a search the address bar must look like this, with the parameters in this order:

```
index.html?from=BHG&to=KTG&date=2027-01-15&time=07:00
```

- On submit, add a history entry with `history.pushState` (do not reload the page).
- **Back** and **Forward** must restore the earlier form values and results (`popstate`).
- If the page is opened with all four parameters, fill the form and show the result at once. This is how shared links work.
- If the parameters are broken (for example `date=15-01-2027`), show the `bad-query` message below. Never show a blank page or a JavaScript error.
- Use `readQuery` and `toSearch` from `js/url-state.js`. The tests check them.

## U3. A found journey

Show a one-line summary first, in exactly this order:

```
Depart 07:00 · Arrive 07:55 · 1 change · ₹25
```

Use "no change", "1 change" or "2 changes". Then list the legs in order. For each leg show: departure time and jetty, arrival time and jetty, and the route name. Between two legs show the change, for example:

```
Change at Pipaltola: wait 15 min
```

Put every time inside a `<time>` element. Use an ordered list for the legs.

## U4. Times after midnight

Never show `24:15` to a passenger. Show `00:15 (next day)`. Use `displayTime` from `js/time.js`.

## U5. No journey

Show one of these messages (replace the words in braces):

| Reason | Message |
| --- | --- |
| `bad-query` | Please choose a date and a time. |
| `unknown-jetty` | Please choose both jetties from the list. |
| `same-jetty` | From and To are the same jetty. |
| `outside-timetable` | This timetable covers 1 January to 31 March 2027 only. |
| `jetty-closed` | One of these jetties is closed on this date. See the alerts at the jetty. |
| `no-service` | No boats leave {From jetty name} on this date. |
| `no-more-today` | No more boats after {time} on this date. Try an earlier time or the next day. |

## U6. Screen readers and keyboards

- The results area is a live region (`aria-live="polite"`) that is already in the page when it loads.
- After a search, move keyboard focus to the results heading (give it `tabindex="-1"`).
- Everything works with the keyboard alone. The focus outline stays visible.

## U7. Small screens

No sideways scrolling of the page at 360 px width. Buttons and fields are easy to tap (at least 44 px tall).

## U8. Copy link

A **Copy link** button copies the current address with the Clipboard API (`navigator.clipboard.writeText`). Show "Link copied" after it works. If copying fails, show the link as selectable text instead.

## U9. When the data does not load

If any file in `data/` cannot be loaded or read, show "The timetable could not be loaded. Please try again." with a **Try again** button. Do not leave an empty form.

## U10. Optional: alerts for the day

Show the alerts from `alerts.json` that apply to the chosen date (cancellations, closures, notices, delay warnings) under the result. This is a stretch goal and is not required to pass.
