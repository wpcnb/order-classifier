import assert from 'node:assert/strict';
import { test } from 'node:test';
import { agenda, assessment, decide, monthlyFunds, newTerm, restoreTerm } from './term.mjs';

const play = choices => choices.reduce((term, choice) => {
  const updated = decide(term, choice);
  assert.ok(updated, `Option ${choice} cannot be played on month ${term.choices.length + 1}`);
  return updated;
}, newTerm());

const balanced = [0, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1];

test('the first choice settles its cost and starts the next month without mutating the old state', () => {
  const term = newTerm();
  const next = decide(term, 0);
  assert.deepEqual([next.choices.length, next.life, next.jobs, next.budget], [1, 58, 10, 22]);
  assert.equal(term.choices.length, 0);
  assert.equal(assessment(next), null);
});

test('unaffordable and invalid choices do not advance the month', () => {
  const term = { ...newTerm(), budget: 0 };
  assert.equal(decide(term, 0), null);
  assert.equal(decide(term, '0'), null);
  assert.equal(decide(term, -1), null);
  assert.equal(decide(term, 2).budget, monthlyFunds);
});

test('a balanced year can reach all targets and the term ends after the twelfth decision', () => {
  const final = play(balanced);
  assert.equal(assessment(final).title, '达标，进入任用考察');
  assert.equal(final.entries[11].funds, 0);
  assert.equal(decide(final, 0), null);
  assert.equal(final.budget, newTerm().budget + 11 * monthlyFunds - final.entries.reduce((sum, entry) => sum + entry.cost, 0));
});

test('fiscal savings and good scores cannot offset a documented inspection finding', () => {
  const choices = balanced.slice();
  choices[5] = 2;
  const final = play(choices);
  const result = assessment(final);
  assert.equal(final.findings.length, 1);
  assert.equal(result.title, '核查发现问题，移交处理');
  assert.deepEqual(result.checks.map(check => check.passed), [true, true, true, false]);
  assert.equal(assessment(play(Array(agenda.length).fill(2))).title, '核查发现问题，移交处理');
});

test('saved decisions reproduce exactly and invalid or older saves are rejected', () => {
  const final = play(balanced);
  assert.deepEqual(restoreTerm(JSON.stringify({ version: 1, choices: final.choices, budget: 999 })), final);
  for (const input of ['corrupt', 'null', '{"version":0,"choices":[0]}', '{"version":1,"choices":[1.5]}', '{"month":3}']) {
    assert.equal(restoreTerm(input), null);
  }
});

test('every month offers an affordable option and sampled careers settle consistently', () => {
  assert.equal(agenda.length, 12);
  for (const { options } of agenda) assert.ok(options.some(option => option.cost === 0));
  for (let path = 0; path < 512; path++) {
    let term = newTerm();
    for (let month = 0; month < agenda.length; month++) {
      const preferred = Math.floor(path / (3 ** (month % 6))) % 3;
      const next = decide(term, preferred) ?? agenda[month].options
        .map((_, index) => decide(term, index)).find(Boolean);
      assert.ok(next);
      assert.ok(next.budget >= 0 && next.life >= 0 && next.life <= 100 && next.jobs >= 0 && next.jobs <= 100);
      term = next;
    }
    assert.ok(assessment(term));
  }
});
