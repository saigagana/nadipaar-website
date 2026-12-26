// main.js - wires the page to the planner. Half done: finish it using docs/ui-requirements.md.

import { planJourney } from './planner.js';
import { readQuery, toSearch } from './url-state.js';
import { displayTime, toMinutes } from './time.js';

const form = document.querySelector('#search');
const results = document.querySelector('#results');

results.setAttribute('aria-live', 'polite');

let data = null;

async function loadData() {
  const names = ['network', 'alerts', 'fares'];

  const files = await Promise.all(
    names.map(async (name) => {
      const response = await fetch(`data/${name}.json`);

      if (!response.ok) {
        throw new Error(`Could not load ${name}.json`);
      }

      return response.json();
    })
  );

  return {
    network: files[0],
    alerts: files[1],
    fares: files[2]
  };
}

function fillJetties(network) {
  for (const select of [form.elements.from, form.elements.to]) {
    for (const jetty of network.jetties) {
      const option = document.createElement('option');
      option.value = jetty.code;
      option.textContent = jetty.name;
      select.append(option);
    }
  }
}

function currentQuery() {
  const f = form.elements;

  return {
    from: f.from.value,
    to: f.to.value,
    date: f.date.value,
    time: f.time.value
  };
}

function setFormValues(query) {
  const f = form.elements;

  f.from.value = query.from || '';
  f.to.value = query.to || '';
  f.date.value = query.date || '';
  f.time.value = query.time || '';
}

function jettyName(code) {
  return data.network.jetties.find(j => j.code === code)?.name || code;
}

function routeName(id) {
  return data.network.routes.find(r => r.id === id)?.name || id;
}

function addTime(parent, value) {
  const time = document.createElement('time');
  time.textContent = displayTime(value);
  parent.append(time);
}

function showMessage(reason, query) {
  const messages = {
    'bad-query': 'Please choose a date and a time.',
    'unknown-jetty': 'Please choose both jetties from the list.',
    'same-jetty': 'From and To are the same jetty.',
    'outside-timetable':
      'This timetable covers 1 January to 31 March 2027 only.',
    'jetty-closed':
      'One of these jetties is closed on this date. See the alerts at the jetty.',
    'no-service':
      `No boats leave ${jettyName(query.from)} on this date.`,
    'no-more-today':
      `No more boats after ${query.time} on this date. Try an earlier time or the next day.`
  };

  const heading = document.createElement('h2');
  heading.id = 'results-heading';
  heading.tabIndex = -1;
  heading.textContent = 'Journey not available';

  const message = document.createElement('p');
  message.textContent = messages[reason] || 'No journey could be found.';

  results.replaceChildren(heading, message);
  heading.focus();
}

function render(result, query) {
  results.replaceChildren();

  if (!result.found) {
    showMessage(result.reason, query);
    return;
  }

  const heading = document.createElement('h2');
  heading.id = 'results-heading';
  heading.tabIndex = -1;
  heading.textContent = 'Your journey';

  const summary = document.createElement('p');

  const changeText = result.changes === 0
    ? 'no change'
    : `${result.changes} ${result.changes === 1 ? 'change' : 'changes'}`;

  summary.append('Depart ');
  addTime(summary, result.depart);
  summary.append(' · Arrive ');
  addTime(summary, result.arrive);
  summary.append(` · ${changeText} · ₹${result.fare}`);

  const list = document.createElement('ol');

  result.legs.forEach((leg, index) => {
    if (index > 0) {
      const previous = result.legs[index - 1];
      const waiting = toMinutes(leg.depart) - toMinutes(previous.arrive);

      const change = document.createElement('p');
      change.textContent =
        `Change at ${jettyName(previous.to)}: wait ${waiting} min`;

      results.append(change);
    }

    const item = document.createElement('li');

    const route = document.createElement('p');
    route.textContent = routeName(leg.route);

    const journey = document.createElement('p');

    journey.append('Depart ');
    addTime(journey, leg.depart);
    journey.append(` · ${jettyName(leg.from)} → Arrive `);
    addTime(journey, leg.arrive);
    journey.append(` · ${jettyName(leg.to)}`);

    item.append(route, journey);
    list.append(item);
  });

  results.prepend(heading, summary, list);
  heading.focus();
}

function searchJourney(query) {
  const result = planJourney(data, query);
  render(result, query);
}

form.addEventListener('submit', (event) => {
  event.preventDefault();

  const query = currentQuery();

  history.pushState(null, '', toSearch(query));

  searchJourney(query);
});

// Swap From and To
document.querySelector('#swap').addEventListener('click', () => {
  const from = form.elements.from.value;
  form.elements.from.value = form.elements.to.value;
  form.elements.to.value = from;
});

// Copy link
const copyButton = document.createElement('button');
copyButton.type = 'button';
copyButton.textContent = 'Copy link';
copyButton.addEventListener('click', async () => {
  const link = window.location.href;

  try {
    await navigator.clipboard.writeText(link);
    copyButton.textContent = 'Link copied';
  } catch {
    const fallback = document.createElement('input');
    fallback.value = link;
    fallback.setAttribute('aria-label', 'Copy this link manually');
    results.append(fallback);
    fallback.select();
  }
});

form.after(copyButton);

// Back and Forward buttons
window.addEventListener('popstate', () => {
  const query = readQuery();

  if (!query) {
    results.replaceChildren();
    setFormValues({});
    return;
  }

  setFormValues(query);
  searchJourney(query);
});

// Initial loading
async function start() {
  try {
    data = await loadData();
    fillJetties(data.network);

    const query = readQuery();

    if (query) {
      setFormValues(query);
      searchJourney(query);
    }
  } catch (error) {
    console.error(error);

    results.replaceChildren();

    const message = document.createElement('p');
    message.textContent =
      'The timetable could not be loaded. Please try again.';

    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Try again';
    retry.addEventListener('click', start);

    results.append(message, retry);
  }
}

start();
