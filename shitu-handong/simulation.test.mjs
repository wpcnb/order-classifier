import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  advance, canAudit, canReview, choosePolicy, formatMonth, newGame, reportedPerformance,
  restoreSave, review, startAudit,
} from './simulation.mjs';

test('retains each city policy across selection, batching and browser saves', () => {
  const state = newGame();
  choosePolicy(state, 0, 'debt');
  choosePolicy(state, 1, 'liv');
  state.selected = 2;
  const restored = restoreSave(JSON.stringify(state));
  assert.deepEqual(restored, state);
  for (let i = 0; i < 12; i++) advance(restored, 1);
  advance(state, 12);
  assert.deepEqual(restored, state);
  assert.deepEqual(state.cities.map(city => city.policy), ['debt', 'liv', 'auto']);
  assert.ok(state.cities[0].debt < 48);
  assert.ok(state.cities[1].debt > 42);
  assert.equal(formatMonth(state.month), '2027 年 12 月');
  assert.equal(formatMonth(state.month + 1), '2028 年 1 月');
  assert.equal(state.history[0].month, 12);
});

test('finishes an audit after removal and corrects unverified reporting separately', () => {
  const state = newGame();
  advance(state, 3);
  const city = state.cities[1];
  assert.ok(reportedPerformance(city) > city.performance);
  assert.equal(startAudit(state, 1), true);
  assert.equal(startAudit(state, 1), false);
  assert.equal(review(state, 1), true);
  assert.equal(canReview(state, 1), false);
  assert.equal(city.status, 'removed');
  const pastPerformance = city.performance;
  advance(state, 1);
  assert.equal(city.audit, 'confirmed');
  assert.equal(city.status, 'removed');
  assert.match(city.caseFinding, /上报进度虚增/);
  assert.equal(city.performance, pastPerformance);
  assert.equal(reportedPerformance(city), pastPerformance);
  assert.equal(city.loss, 0);
  assert.ok(state.history.some(row => row.id === 1 && row.reason === '核查结论'));
});

test('checks project records independently of governance score', () => {
  const state = newGame();
  startAudit(state, 0);
  startAudit(state, 2);
  advance(state, 1);
  assert.equal(state.cities[0].status, 'suspended');
  assert.equal(state.cities[0].audit, 'confirmed');
  assert.ok(state.cities[0].performance > 70);
  assert.equal(state.cities[2].status, 'active');
  assert.equal(state.cities[2].audit, 'clear');
  assert.equal(canAudit(state, 2), false);
  advance(state, 3);
  assert.equal(canAudit(state, 2), true);
});

test('promotion has a distinct timed review and no gain in city performance', () => {
  const state = newGame();
  assert.equal(canReview(state, 2), false);
  advance(state, 15);
  const city = state.cities[2];
  assert.equal(review(state, 2), true);
  assert.equal(city.shortlistMonth, 15);
  advance(state, 1);
  review(state, 2);
  assert.equal(city.status, 'active');
  advance(state, 2);
  const { life, performance, debt } = city;
  review(state, 2);
  assert.equal(city.status, 'promoted');
  assert.deepEqual([city.life, city.performance, city.debt], [life, performance, debt]);
});

test('maintains bounded state and recovers from invalid browser saves', () => {
  const state = newGame();
  advance(state, 1200);
  assert.deepEqual(restoreSave(JSON.stringify(state)), state);
  assert.equal(state.history.length, 120);
  assert.equal(state.events.length, 100);
  assert.equal(restoreSave('not JSON'), null);
  assert.equal(restoreSave(JSON.stringify({ ...state, version: 99 })), null);
  state.cities[0].policy = 'bogus';
  assert.equal(restoreSave(JSON.stringify(state)), null);
});
