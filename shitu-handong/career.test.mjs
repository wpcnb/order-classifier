import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  CAREER_YEARS, careerView, caseFor, choose, enterNextPost, newCareer, places,
  positionLabel, quarters, ranks, restoreCareer, setTransfer,
} from './career.mjs';

const decideYear = (save, choices) => choices.reduce((previous, option) => {
  const updated = choose(previous, option);
  assert.ok(updated, `Option ${option} unavailable`);
  return updated;
}, save);

const solidYear = [0, 0, 0, 0];
const poorYear = [2, 2, 2, 2];
const strongYear = [1, 1, 0, 0];

test('promotion takes effect and carries through into the next year', () => {
  const initial = newCareer();
  assert.equal(positionLabel(careerView(initial).role), '翠溪县 副县长');
  const end = decideYear(initial, solidYear);
  const view = careerView(end);
  assert.equal(view.notice.type, '升迁');
  assert.equal(positionLabel(view.role), '翠溪县 县长');
  assert.equal(choose(end, 0), null);
  const next = careerView(enterNextPost(end));
  assert.deepEqual([next.year, next.quarter, next.performance.merit], [2, 0, 0]);
  assert.equal(positionLabel(next.role), '翠溪县 县长');
  assert.equal(next.history[0].type, '升迁');
});

test('poor performance actually lowers the rank and the following year uses the new post', () => {
  const second = enterNextPost(decideYear(newCareer(), solidYear));
  const demoted = decideYear(second, poorYear);
  const view = careerView(demoted);
  assert.equal(view.notice.type, '降职');
  assert.equal(positionLabel(view.notice.before), '翠溪县 县长');
  assert.equal(positionLabel(view.role), '翠溪县 副县长');
  assert.deepEqual(careerView(enterNextPost(demoted)).role, view.role);
});

test('approved transfer changes the place at the same rank even when also eligible for promotion', () => {
  const second = enterNextPost(decideYear(newCareer(), solidYear));
  assert.equal(setTransfer(second, 0), null);
  assert.equal(setTransfer(second, 5), null);
  const applied = setTransfer(second, 1);
  assert.equal(setTransfer(applied, null).current.target, null);
  const end = decideYear(applied, solidYear);
  const view = careerView(end);
  assert.equal(view.notice.type, '调任');
  assert.equal(positionLabel(view.notice.before), '翠溪县 县长');
  assert.equal(positionLabel(view.role), '石泉县 县长');
  const next = careerView(enterNextPost(end));
  assert.deepEqual(next.role, view.role);
  assert.notEqual(next.performance.funds, careerView(second).performance.funds);
});

test('inspection triggers demotion despite good results and a pending transfer', () => {
  const second = setTransfer(enterNextPost(decideYear(newCareer(), solidYear)), 2);
  const view = careerView(decideYear(second, [0, 0, 3, 0]));
  assert.ok(view.performance.merit > 11);
  assert.equal(view.notice.type, '降职');
  assert.match(view.notice.reason, /虚报完工/);
  assert.deepEqual(view.role, { rank: 0, area: 0 });
});

test('the lowest level has one correction year before dismissal', () => {
  const correction = decideYear(newCareer(), poorYear);
  assert.equal(careerView(correction).notice.type, '留岗整改');
  const dismissed = decideYear(enterNextPost(correction), poorYear);
  assert.equal(careerView(dismissed).notice.type, '免职');
  assert.equal(careerView(dismissed).role, null);
  assert.equal(enterNextPost(dismissed), null);
});

test('every region has a path up the full ladder and the career can reach its final year', () => {
  for (const [area, place] of places.entries()) {
    let save = newCareer();
    if (area) save = enterNextPost(decideYear(setTransfer(save, area), solidYear));
    for (let rank = 1; rank < ranks.length; rank++) {
      const promoted = decideYear(save, rank <= 3 ? [1, 0, 0, 0] : strongYear);
      const view = careerView(promoted);
      assert.equal(view.notice.type, '升迁');
      assert.deepEqual(view.role, { rank, area });
      assert.equal(positionLabel(view.role).startsWith(rank < 3 ? place.county : place.city), true);
      save = enterNextPost(promoted);
    }
    for (let year = careerView(save).year; year < CAREER_YEARS; year++) {
      save = enterNextPost(decideYear(save, solidYear));
    }
    const last = decideYear(save, solidYear);
    assert.equal(careerView(last).ended, true);
    assert.equal(enterNextPost(last), null);
  }
});

test('save replay validates every year, invalid choices, out-of-budget choices and old saves', () => {
  const advanced = decideYear(enterNextPost(decideYear(newCareer(), solidYear)), poorYear);
  assert.deepEqual(restoreCareer(JSON.stringify(advanced)), advanced);
  for (const raw of ['null', '{"version":1,"choices":[1]}','{"version":1,"past":[],"current":{"choices":[9],"target":null}}',
    '{"version":1,"past":[{"choices":[],"target":null}],"current":{"choices":[],"target":null}}','broken']) {
    assert.equal(restoreCareer(raw), null);
  }
  const shortOnFunds = [1, 1, 1].reduce((save, choice) => choose(save, choice), newCareer());
  assert.equal(choose(shortOnFunds, 1), null);
  assert.ok(choose(shortOnFunds, 2));
  for (let rank = 0; rank < ranks.length; rank++) {
    for (let year = 1; year <= CAREER_YEARS; year++) {
      for (let i = 0; i < quarters; i++) assert.ok(caseFor(rank, year, i).options.some(option => option.cost === 0));
    }
  }
});
