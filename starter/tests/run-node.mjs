// run-node.mjs - run every test in Node 18 or newer:  node tests/run-node.mjs   (or: npm test)
// No npm install is needed. Do not edit; GitHub Actions runs this exact file.
import { readFile } from 'node:fs/promises';
import { runAll } from './runner.js';

const load = async (path) => JSON.parse(await readFile(new URL(path, import.meta.url), 'utf8'));

const data = {
  network: await load('../data/network.json'),
  alerts: await load('../data/alerts.json'),
  fares: await load('../data/fares.json'),
};
const { cases } = await load('./cases.json');
const results = runAll(data, cases);

let failed = 0;
for (const r of results) {
  if (!r.pass) failed += 1;
  console.log(`${r.pass ? 'PASS' : 'FAIL'}  [${r.group}] ${r.name}${r.pass ? '' : `\n        ${r.detail}`}`);
}
const unit = results.filter((r) => r.group === 'unit');
const journey = results.filter((r) => r.group === 'journey');
console.log(`\nUnit tests: ${unit.filter((r) => r.pass).length}/${unit.length} passed`);
console.log(`Journey cases: ${journey.filter((r) => r.pass).length}/${journey.length} passed`);
console.log(failed ? `\n${failed} test(s) failed` : '\nALL TESTS PASSED');
process.exit(failed ? 1 : 0);
