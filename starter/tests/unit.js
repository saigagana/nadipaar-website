// unit.js - small tests for the helper modules. Do not edit; the reviewer runs this exact file.

const show = (v) => (v instanceof Set ? `Set(${JSON.stringify([...v])})` : JSON.stringify(v));
const eq = (got, want, label) => (Object.is(got, want) ? null : `${label}: expected ${show(want)}, got ${show(got)}`);
const first = (...problems) => problems.find((p) => p) || null;
const asSet = (x) => (x instanceof Set ? x : new Set(x || []));

function services(calendar, network, date, mustHave, mustNotHave) {
  const s = asSet(calendar.activeServices(network, date));
  for (const id of mustHave) if (!s.has(id)) return `activeServices(${date}) should include ${id}, got ${show(s)}`;
  for (const id of mustNotHave) if (s.has(id)) return `activeServices(${date}) should not include ${id}, got ${show(s)}`;
  return null;
}

export const unitTests = [
  {
    name: 'toMinutes: normal times',
    run: ({ time }) => first(
      eq(time.toMinutes('00:00'), 0, "toMinutes('00:00')"),
      eq(time.toMinutes('07:05'), 425, "toMinutes('07:05')"),
      eq(time.toMinutes('23:59'), 1439, "toMinutes('23:59')"),
    ),
  },
  {
    name: 'toMinutes: times after midnight (24:xx, 25:xx)',
    run: ({ time }) => first(
      eq(time.toMinutes('24:00'), 1440, "toMinutes('24:00')"),
      eq(time.toMinutes('24:10'), 1450, "toMinutes('24:10')"),
      eq(time.toMinutes('25:00'), 1500, "toMinutes('25:00')"),
    ),
  },
  {
    name: 'fromMinutes: two digits for hours and minutes',
    run: ({ time }) => first(
      eq(time.fromMinutes(0), '00:00', 'fromMinutes(0)'),
      eq(time.fromMinutes(425), '07:05', 'fromMinutes(425)'),
      eq(time.fromMinutes(1439), '23:59', 'fromMinutes(1439)'),
    ),
  },
  {
    name: 'fromMinutes: keeps hours past 24',
    run: ({ time }) => first(
      eq(time.fromMinutes(1440), '24:00', 'fromMinutes(1440)'),
      eq(time.fromMinutes(1450), '24:10', 'fromMinutes(1450)'),
    ),
  },
  {
    name: 'displayTime: next-day times for people',
    run: ({ time }) => first(
      eq(time.displayTime('07:05'), '07:05', "displayTime('07:05')"),
      eq(time.displayTime('24:10'), '00:10 (next day)', "displayTime('24:10')"),
      eq(time.displayTime('25:00'), '01:00 (next day)', "displayTime('25:00')"),
    ),
  },
  {
    name: 'weekdayIndex: Monday = 0 ... Sunday = 6',
    run: ({ calendar }) => first(
      eq(calendar.weekdayIndex('2027-01-11'), 0, "weekdayIndex('2027-01-11') (a Monday)"),
      eq(calendar.weekdayIndex('2027-01-15'), 4, "weekdayIndex('2027-01-15') (a Friday)"),
      eq(calendar.weekdayIndex('2027-01-17'), 6, "weekdayIndex('2027-01-17') (a Sunday)"),
      eq(calendar.weekdayIndex('2027-03-01'), 0, "weekdayIndex('2027-03-01') (a Monday)"),
    ),
  },
  {
    name: 'activeServices: an ordinary Friday',
    run: ({ calendar, data }) => services(calendar, data.network, '2027-01-15', ['WKD', 'DLY', 'NMK'], ['NOFRI', 'MKT', 'SUN', 'MELA']),
  },
  {
    name: 'activeServices: 26 January uses the Sunday timetable',
    run: ({ calendar, data }) => services(calendar, data.network, '2027-01-26', ['SUN', 'DLY', 'NMK'], ['WKD', 'NOFRI', 'MKT']),
  },
  {
    name: 'activeServices: Mela night on 14 January',
    run: ({ calendar, data }) => services(calendar, data.network, '2027-01-14', ['MELA', 'WKD', 'NOFRI', 'DLY', 'NMK'], ['SUN', 'MKT']),
  },
  {
    name: 'isCancelled: only on the listed dates',
    run: ({ calendar, data }) => first(
      eq(calendar.isCancelled(data.alerts, 'R2-BHG-0940-WKD', '2027-01-15'), true, "isCancelled('R2-BHG-0940-WKD', '2027-01-15')"),
      eq(calendar.isCancelled(data.alerts, 'R2-BHG-0940-WKD', '2027-01-16'), false, "isCancelled('R2-BHG-0940-WKD', '2027-01-16')"),
      eq(calendar.isCancelled(data.alerts, 'R3-LHP-0800-DLY', '2027-01-16'), true, "isCancelled('R3-LHP-0800-DLY', '2027-01-16')"),
      eq(calendar.isCancelled(data.alerts, 'R1-BHG-0700-WKD', '2027-01-15'), false, "isCancelled('R1-BHG-0700-WKD', '2027-01-15')"),
    ),
  },
  {
    name: 'isJettyClosed: from and to dates are inclusive',
    run: ({ calendar, data }) => first(
      eq(calendar.isJettyClosed(data.alerts, 'LHP', '2027-01-17'), false, "isJettyClosed('LHP', '2027-01-17')"),
      eq(calendar.isJettyClosed(data.alerts, 'LHP', '2027-01-18'), true, "isJettyClosed('LHP', '2027-01-18')"),
      eq(calendar.isJettyClosed(data.alerts, 'LHP', '2027-01-22'), true, "isJettyClosed('LHP', '2027-01-22')"),
      eq(calendar.isJettyClosed(data.alerts, 'LHP', '2027-01-23'), false, "isJettyClosed('LHP', '2027-01-23')"),
      eq(calendar.isJettyClosed(data.alerts, 'KTG', '2027-01-19'), false, "isJettyClosed('KTG', '2027-01-19')"),
    ),
  },
  {
    name: 'legFare: flat, by stops and night surcharge',
    run: ({ planner, data }) => first(
      eq(planner.legFare(data.fares, 'R1', 1, '07:00'), 10, "legFare(R1, 1 stop, '07:00')"),
      eq(planner.legFare(data.fares, 'R2', 3, '06:40'), 22, "legFare(R2, 3 stops, '06:40')"),
      eq(planner.legFare(data.fares, 'R4', 2, '12:15'), 20, "legFare(R4, 2 stops, '12:15')"),
      eq(planner.legFare(data.fares, 'R1', 1, '21:59'), 10, "legFare(R1, 1 stop, '21:59')"),
      eq(planner.legFare(data.fares, 'R1', 1, '22:00'), 15, "legFare(R1, 1 stop, '22:00')"),
      eq(planner.legFare(data.fares, 'R1', 1, '24:40'), 15, "legFare(R1, 1 stop, '24:40')"),
    ),
  },
  {
    name: 'readQuery: reads the four values from the address bar',
    run: ({ urlState }) => {
      const q = urlState.readQuery('?from=BHG&to=KTG&date=2027-01-15&time=07:00');
      const partial = urlState.readQuery('?to=PPT');
      return first(
        eq(JSON.stringify(q), JSON.stringify({ from: 'BHG', to: 'KTG', date: '2027-01-15', time: '07:00' }), 'readQuery(full)'),
        eq(JSON.stringify(partial), JSON.stringify({ from: '', to: 'PPT', date: '', time: '' }), "readQuery('?to=PPT')"),
        eq(urlState.readQuery(''), null, "readQuery('')"),
        eq(urlState.readQuery('?utm=1'), null, "readQuery('?utm=1')"),
      );
    },
  },
  {
    name: 'toSearch: fixed order, round trip with readQuery',
    run: ({ urlState }) => {
      const q = { time: '24:00', date: '2027-01-14', to: 'PPT', from: 'BHG' };
      const s = urlState.toSearch(q);
      return first(
        eq(s, '?from=BHG&to=PPT&date=2027-01-14&time=24:00', 'toSearch(...)'),
        eq(JSON.stringify(urlState.readQuery(s)), JSON.stringify({ from: 'BHG', to: 'PPT', date: '2027-01-14', time: '24:00' }), 'readQuery(toSearch(q))'),
      );
    },
  },
];
