const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const script = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const core = script.slice(0, script.indexOf(';(function ui(E){'));
const engine = vm.runInNewContext(core + ';E');

function career(province, place, sector = '党政机关') {
  return engine.fresh(10061, province, '回归', place, '普通公务员', '男', '真实履历参照', '地方主政', sector);
}

function keys(areas) {
  return Array.from(areas, area => area.key);
}

test('central company keeps a local electoral registration without inferring a worksite', () => {
  const s = career('山西', '县:洪洞县', '中央企业');
  const job = s.post;
  assert.equal(job.p, '中央');
  assert.deepEqual(keys(engine.npcAreas60(s)), ['省:山西', '市:山西:临汾市', '县:山西:洪洞县']);
  engine.step(s);
  assert.equal(s.post.p, job.p);
  const county = s.npcDiagnostics.find(item => item.key === '县:山西:洪洞县');
  assert.equal(county.stage, '换届');
  assert.match(county.basis, /岗位所在地待核/);
  assert.equal(s.npcDiagnostics.find(item => item.key === '省:山西').stage, '届中');
});

test('election tiers follow municipality, direct-administered county and prefecture rules', () => {
  const provinceOffice = engine.places('山西', 2022).find(item => item.kind === '省级机关');
  assert.deepEqual(keys(engine.npcAreas60(career('山西', provinceOffice.id, '中央企业'))), ['省:山西']);
  assert.deepEqual(keys(engine.npcAreas60(career('北京', '县:东城区'))), ['省:北京', '县:北京:东城区']);
  assert.deepEqual(keys(engine.npcAreas60(career('海南', '县:琼海市'))), ['省:海南', '县:海南:琼海市']);
  assert.deepEqual(keys(engine.npcAreas60(career('海南', '县:儋州市'))), ['省:海南', '市:海南:儋州市']);
  assert.deepEqual(keys(engine.npcAreas60(career('新疆', '县:温宿县'))), ['省:新疆', '县:新疆:温宿县']);
  assert.equal(engine.npcMain({p:'新疆',unit:'阿克苏地区人大常委会',title:'主任'}, 2022), null);
});

test('known different work city does not inherit the original county', () => {
  const s = career('山西', '县:洪洞县', '科研院所');
  assert.deepEqual(keys(engine.npcAreas60(s)), ['省:山西', '市:山西:太原市']);
});

test('an imported 6.0 term stays active at its old endpoint and can end at the new one', () => {
  const s = career('山西', '县:洪洞县');
  const county = engine.npcAreas60(s).at(-1);
  s.npcSchema = 60;
  s.representatives = [{...county, role:'代表', start:2022, end:2026, term:1}];
  s.year = 2026;
  engine.npcUpdate(s, []);
  assert.equal(s.representatives.find(item => item.key === county.key).end, 2027);
  s.year = 2027;
  const events = [];
  engine.npcUpdate(s, events);
  assert.ok(events.some(item => item.kind === '人大代表资格终止' && item.why.includes(county.name)));
});

test('cross-province transfer ends local representation and retains a national term', () => {
  const s = career('山西', '县:洪洞县');
  s.year = 2024;
  s.npcResidenceAreas = engine.npcAreas60(s);
  const old = s.post;
  const county = s.npcResidenceAreas.at(-1);
  s.representatives = [
    {...county, role:'代表', start:2022, end:2027, term:1},
    {key:'全国', name:'全国人大', tier:'全国', role:'代表', start:2023, end:2028, term:1},
  ];
  s.post = career('江苏', '县:溧阳市').post;
  engine.npcUpdate(s, [{old, next:s.post}]);
  assert.ok(!s.representatives.some(item => item.key === county.key));
  assert.ok(s.representatives.some(item => item.key === '全国'));
  assert.ok(s.npcHistory.some(item => item.key === county.key && item.action === '人大代表资格终止'));
});

test('a county government chief can hold a representative mandate without a standing committee seat', () => {
  const s = career('山西', '县:洪洞县');
  s.year = 2024;
  s.post = {...s.post, unit:'洪洞县人民政府', title:'县长', l:4};
  s.level = 4;
  const county = engine.npcAreas60(s).at(-1);
  const mandate = {...county, role:'代表', start:2022, end:2027, term:1};
  s.representatives = [mandate];
  s.npcOffices = [{...mandate, role:'委员'}];
  engine.npcUpdate(s, []);
  assert.ok(s.representatives.some(item => item.key === county.key));
  assert.ok(!s.npcOffices.some(item => item.key === county.key));
});
