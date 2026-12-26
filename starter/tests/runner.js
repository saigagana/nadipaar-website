// runner.js - shared by tests/index.html (browser) and tests/run-node.mjs (Node).
// Do not edit; the reviewer runs this exact file.
import * as time from '../js/time.js';
import * as calendar from '../js/calendar.js';
import * as planner from '../js/planner.js';
import * as urlState from '../js/url-state.js';
import { unitTests } from './unit.js';

const copy = (x) => JSON.parse(JSON.stringify(x));

function compareJourney(expected, actual) {
  if (!actual || typeof actual !== 'object') return `planJourney returned ${JSON.stringify(actual)}`;
  if (expected.found !== actual.found) {
    return `found: expected ${expected.found}, got ${actual.found}${actual.reason ? ` (reason "${actual.reason}")` : ''}`;
  }
  if (!expected.found) {
    return expected.reason === actual.reason ? null : `reason: expected "${expected.reason}", got "${actual.reason}"`;
  }
  for (const f of ['depart', 'arrive', 'changes', 'fare']) {
    if (expected[f] !== actual[f]) return `${f}: expected ${JSON.stringify(expected[f])}, got ${JSON.stringify(actual[f])}`;
  }
  if (!Array.isArray(actual.legs) || actual.legs.length !== expected.legs.length) {
    return `legs: expected ${expected.legs.length}, got ${Array.isArray(actual.legs) ? actual.legs.length : JSON.stringify(actual.legs)}`;
  }
  for (let i = 0; i < expected.legs.length; i += 1) {
    for (const f of ['trip', 'from', 'to', 'depart', 'arrive']) {
      if (expected.legs[i][f] !== actual.legs[i][f]) {
        return `leg ${i + 1} ${f}: expected ${JSON.stringify(expected.legs[i][f])}, got ${JSON.stringify(actual.legs[i][f])}`;
      }
    }
  }
  return null;
}

function attempt(fn) {
  try {
    return fn();
  } catch (error) {
    return `threw ${error && error.stack ? error.stack.split('\n').slice(0, 2).join(' | ') : error}`;
  }
}

export function runAll(data, cases) {
  const results = [];
  for (const t of unitTests) {
    const problem = attempt(() => t.run({ time, calendar, planner, urlState, data: copy(data) }));
    results.push({ group: 'unit', name: t.name, pass: !problem, detail: problem || '' });
  }
  for (const c of cases) {
    const problem = attempt(() => compareJourney(c.expected, planner.planJourney(copy(data), copy(c.query))));
    results.push({ group: 'journey', name: `${c.id}: ${c.why}`, pass: !problem, detail: problem || '' });
  }
  return results;
}
