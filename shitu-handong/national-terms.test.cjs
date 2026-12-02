const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const source = html.slice(html.indexOf('<script>') + 8, html.indexOf('(function ui(E){'));
const engine = new Function(source + ';return E;')();

function career(title, level, year, age, born = year - age) {
  const s = engine.fresh(780123, '上海', '任期回归', '县:黄浦区');
  const post = engine.catalog('中央', year, level).find(j => j.title === title);
  assert.ok(post);
  Object.assign(s, {
    post, level, peak: level, year, age, birthYear: born,
    rankYears: 4, postYears: 4, service: 43, nationalExperience: 15,
    ability: 85, potential: 90, merit: 85, duty: 85, leadership: 86, integrity: 90,
    honors: [{year: year - 3, title: '模拟实绩'}, {year: year - 1, title: '模拟实绩'}]
  });
  return s;
}

test('a 70-year-old Politburo Standing Committee member remains in office through the term', () => {
  const s = career('中央政治局常委', 10, 2069, 69);
  s.committees = [{scope: '中央政治局', role: '常委', start: 2067, end: 2072, linked: true}];
  engine.step(s);
  assert.equal(s.age, 70);
  assert.equal(s.status, '在职');
  assert.equal(s.nationalTerm.end, 2072);
  assert.equal(s.committees.find(x => x.scope === '中央政治局').start, 2067);
  assert.ok(!s.history[0].events.some(x => /党内身份结束/.test(x.kind)));
  assert.deepEqual(engine.verify(s), []);
});

test('a national vice president over 70 stays until the state calendar reaches its term boundary', () => {
  const s = career('国家副主席', 9, 2025, 71);
  assert.equal(engine.currentNationalTerm(s).end, 2028);
  engine.step(s);
  assert.equal(s.post.title, '国家副主席');
  assert.equal(s.nationalTerm.cycle, '国家主席、副主席');
  assert.equal(s.nationalTerm.end, 2028);
  assert.deepEqual(engine.verify(s), []);
});

test('a second Cabinet term blocks a third while a different office has its own term count', () => {
  const s = career('国务院副总理', 9, 2027, 71);
  s.nationalTerm = {...engine.currentNationalTerm(s), start: 2023, end: 2028, number: 2};
  s.year = 2028;
  const chair = engine.catalog('中央', 2028, 10).find(j => j.title === '国务院总理');
  assert.equal(engine.qualifiedPost(s, s.post), false);
  assert.equal(engine.qualifiedPost(s, chair), true);
  s.year = 2027;
  // A pending personnel review ensures there is no second appointment at this handover.
  s.disciplineUntil = 2029;
  engine.step(s);
  assert.equal(s.status, '卸任');
  assert.equal(s.post, null);
  assert.equal(s.retirement, null);
  assert.equal(s.nationalTermHistory.at(-1).outcome, '届满卸任');
  engine.step(s);
  assert.equal(s.status, '退休');
  assert.equal(s.retirement.post.title, '国务院副总理');
  assert.deepEqual(engine.verify(s), []);
});

test('a presidency appointment uses its own legal age and no Cabinet term cap', () => {
  const s = career('国家主席', 10, 2028, 44);
  const rule = engine.nationalOfficeRule(s.post);
  assert.equal(rule.limit, null);
  assert.equal(engine.qualifiedPost(s, s.post), false);
  s.age = 45;
  assert.equal(engine.qualifiedPost(s, s.post), true);
});

test('political party and state office cycles differ even in the same simulation year', () => {
  const party = engine.nationalOfficeRule(career('中央政治局常委', 10, 2072, 72).post);
  const state = engine.nationalOfficeRule(career('国务院总理', 10, 2072, 72).post);
  const conference = engine.nationalOfficeRule(career('全国政协主席', 10, 2072, 72).post);
  assert.deepEqual([party.anchor, state.anchor, conference.anchor], [2022, 2023, 2023]);
  assert.deepEqual([party.limit, state.limit, conference.limit], [null, 2, null]);
});
