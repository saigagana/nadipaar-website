# Project Development Notes

## 1. Bugs Found and Fixed
- Fixed URL query parsing when no valid search parameters are present.
- Fixed time formatting and journeys that continue after midnight.
- Corrected calendar weekday and service cancellation handling.
- Fixed journey planning and fare calculation.
- Improved mobile layout to prevent horizontal scrolling.

## 2. Why These Fixes Were Needed
These fixes ensure that the journey planner displays correct results, handles invalid searches, respects service alerts, and works properly on mobile devices.

## 3. Manual Testing

### Test 1: Same Jetty
Selected the same jetty for departure and destination. The correct error message was displayed.

### Test 2: Cancelled Service
Searched for a journey affected by a cancellation alert. The cancelled trip was ignored and an alternative was displayed.

### Test 3: Closed Jetty
Selected a jetty during its closure period. The correct closure message was displayed.

## 4. Project Explanation
The Nadipaar Ferry Co-operative Journey Planner helps users search for ferry journeys between different jetties. Users can select their departure and destination, travel date, and preferred time. The application checks the timetable and service alerts to find available journeys. It displays departure times, arrival times, routes, and fares. Users can swap locations and copy a link to share their search. The application is responsive and supports keyboard navigation.

## 5. Future Improvement
Add a live ferry tracking feature so users can see the current location of boats.