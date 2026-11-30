export const SAVE_KEY = 'shitu-handong:career-v1';
export const CAREER_YEARS = 12;
export const quarters = 4;
export const places = [
  { city: '宁川市', county: '翠溪县', funds: 13 },
  { city: '云津市', county: '石泉县', funds: 14 },
  { city: '安澜市', county: '清浦县', funds: 12 },
];
export const ranks = [
  { title: '副县长', duty: '分管公共服务与民生项目', promotion: 11 },
  { title: '县长', duty: '统筹全县项目和财政支出', promotion: 12 },
  { title: '县委书记', duty: '负责全县发展规划与重大决策', promotion: 13 },
  { title: '副市长', duty: '协调跨县区公共服务', promotion: 14 },
  { title: '市长', duty: '统筹市级预算与重点项目', promotion: 15 },
  { title: '市委书记', duty: '负责全市发展规划与重大决策', promotion: null },
];
const countyCases = [
  {
    title: '社区夜间门诊排队',
    brief: '居民下班后看病只能挤到县医院。你得在现有医护排班和预算里安排夜间服务。',
    options: [
      { title: '先在居民最多的社区增开晚诊', merit: 3, cost: 2 },
      { title: '为三个社区配齐晚诊人员', merit: 5, cost: 4 },
      { title: '公布现有诊室的值班表', merit: 1, cost: 0 },
    ],
  },
  {
    title: '雨季前排水设施待修',
    brief: '两个低洼片区去年积过水。县里要在雨季前确定施工范围。',
    options: [
      { title: '清淤并修复最危险的管段', merit: 3, cost: 2 },
      { title: '更换两处老旧排水管', merit: 5, cost: 4 },
      { title: '只发布积水预警', merit: 1, cost: 0 },
    ],
  },
  {
    title: '工厂关停，居民需要找工作',
    brief: '县里有一批工人失业，周边企业缺技术工，也有家庭急需临时收入。',
    options: [
      { title: '组织企业招聘并提供转岗培训', merit: 3, cost: 2 },
      { title: '开设实训班并提供短期公共岗位', merit: 5, cost: 4 },
      { title: '汇总公开现有岗位', merit: 1, cost: 0 },
    ],
  },
  {
    title: '学校维修项目等待验收',
    brief: '施工方要求尽快结项，但一部分教室还没修好。年底会核查实际交付情况。',
    options: [
      { title: '按实际进度结算，先开放已验收教室', merit: 3, cost: 2 },
      { title: '安排追加施工并组织独立验收', merit: 5, cost: 4 },
      { title: '暂缓验收，把余下工程排到来年', merit: 1, cost: 0 },
      { title: '把尚未修好的教室上报为完工', merit: 5, cost: 0, finding: '验收记录显示学校维修项目虚报完工。' },
    ],
  },
  {
    title: '乡镇公交末班车太早',
    brief: '晚班职工很难回家。县里需要决定先调整时刻表，还是新增班次。',
    options: [
      { title: '延长两条线路运营时间', merit: 3, cost: 2 },
      { title: '添置车辆并开通新线路', merit: 5, cost: 4 },
      { title: '调整换乘时间', merit: 1, cost: 0 },
    ],
  },
];
const cityCases = [
  {
    title: '多个县区的急救转运不畅',
    brief: '现有急救资源按区分开调度，有些患者明明离邻区医院更近，却需要跨区等待。',
    options: [
      { title: '打通两处主要急救服务点', merit: 3, cost: 2 },
      { title: '建设全市统一转运调度', merit: 5, cost: 4 },
      { title: '先公布各地转运联系方式', merit: 1, cost: 0 },
    ],
  },
  {
    title: '相邻县区的防汛工程需要协同',
    brief: '上游和下游的治理方案各有侧重。两个区域希望市里协调工程和资金。',
    options: [
      { title: '先协调重点河段并开展联动巡查', merit: 3, cost: 2 },
      { title: '统一方案，投入重点河段整治', merit: 5, cost: 4 },
      { title: '维持各县现有安排', merit: 1, cost: 0 },
    ],
  },
  {
    title: '工业园招工，老工业片区失业',
    brief: '城市不同片区一边缺工一边失业。交通和技能门槛让调岗遇到困难。',
    options: [
      { title: '联合园区开放培训和招聘', merit: 3, cost: 2 },
      { title: '统筹培训、通勤与跨区岗位', merit: 5, cost: 4 },
      { title: '建立全市岗位信息平台', merit: 1, cost: 0 },
    ],
  },
  {
    title: '跨区供暖工程等待验收',
    brief: '承包方称管网已全面交付，但仍有小区未通暖。年底将逐片区复核。',
    options: [
      { title: '分段验收并公开未完成片区', merit: 3, cost: 2 },
      { title: '优先完成缺暖片区并逐户复核', merit: 5, cost: 4 },
      { title: '保留现状，暂缓未完成片区验收', merit: 1, cost: 0 },
      { title: '按承包方报表认定全部完成', merit: 5, cost: 0, finding: '现场复核证实跨区供暖项目提前报完工。' },
    ],
  },
  {
    title: '城区通勤线路运力不足',
    brief: '多条线路横跨行政区。高峰拥堵，并非单个区增加班次就能解决。',
    options: [
      { title: '协调两条跨区线路加密班次', merit: 3, cost: 2 },
      { title: '重排全市高峰运力并建设换乘点', merit: 5, cost: 4 },
      { title: '公布高峰错时出行安排', merit: 1, cost: 0 },
    ],
  },
];

const emptyYear = () => ({ choices: [], target: null });
export const newCareer = () => ({ version: 1, past: [], current: emptyYear() });
const budgetFor = ({ rank, area }) => places[area].funds + (rank >= 3 ? 2 : 0);
const topRank = ranks.length - 1;

export function positionLabel({ rank, area }) {
  const location = rank < 3 ? places[area].county : places[area].city;
  return `${location} ${ranks[rank].title}`;
}

export function caseFor(rank, year, quarter) {
  const cases = rank < 3 ? countyCases : cityCases;
  return cases[(year - 1 + quarter) % cases.length];
}

function reviewYear(before, record, performance, warned) {
  const { merit, funds, findings } = performance;
  const { rank, area } = before;
  if (findings.length || merit <= 5) {
    const reason = findings.length ? findings.join(' ') : `本年实绩 ${merit} 分，触发 5 分及以下的问责线。`;
    if (rank > 0) return { type: '降职', after: { rank: rank - 1, area }, reason };
    if (warned) return { type: '免职', after: null, reason: `${reason} 已连续两年触发问责，本局仕途结束。` };
    return { type: '留岗整改', after: before, reason: `${reason} 当前已在起始职务，下年再触发问责将免职。` };
  }
  if (record.target !== null) {
    return {
      type: '调任',
      after: { rank, area: record.target },
      reason: '同级调任申请获批。职务级别相同，下年到新地点履职。',
    };
  }
  if (rank < topRank && merit >= ranks[rank].promotion && funds >= 2) {
    return {
      type: '升迁',
      after: { rank: rank + 1, area },
      reason: `全年实绩 ${merit} 分，预算结余 ${funds} 点，年度核查通过。`,
    };
  }
  const reason = rank === topRank
    ? '已达到本版最高职务，可以在下一任职年申请同级调任。'
    : `实绩 ${merit} 分，预算结余 ${funds} 点。下一职务要求实绩至少 ${ranks[rank].promotion} 分、预算结余至少 2 点。`;
  return { type: '继续留任', after: before, reason };
}

export function careerView(save) {
  if (save?.version !== 1 || !Array.isArray(save.past) || save.past.length >= CAREER_YEARS) return null;
  const history = [];
  let role = { rank: 0, area: 0 };
  const records = [...save.past, save.current];
  for (const [index, record] of records.entries()) {
    const year = index + 1;
    const current = index === save.past.length;
    if (!role || !Array.isArray(record?.choices) || record.choices.length > quarters
      || (!current && record.choices.length !== quarters)) return null;
    const { target } = record;
    if (target !== null && (!Number.isInteger(target) || !places[target] || target === role.area)) return null;
    const performance = { merit: 0, funds: budgetFor(role), findings: [], entries: [] };
    for (const [quarter, id] of record.choices.entries()) {
      if (!Number.isInteger(id) || id < 0) return null;
      const issue = caseFor(role.rank, year, quarter);
      const choice = issue.options[id];
      if (!choice || choice.cost > performance.funds) return null;
      performance.merit += choice.merit;
      performance.funds -= choice.cost;
      if (choice.finding) performance.findings.push(choice.finding);
      performance.entries.push(choice);
    }
    const quarter = record.choices.length;
    const latest = quarter === quarters
      ? { year, before: role, ...reviewYear(role, record, performance, history.at(-1)?.type === '留岗整改') }
      : null;
    if (latest) history.push(latest);
    if (current) {
      return {
        year, quarter, target, performance, before: role, role: latest ? latest.after : role,
        notice: latest, history, ended: Boolean(latest && (!latest.after || year === CAREER_YEARS)),
      };
    }
    role = latest.after;
  }
  return null;
}

export function restoreCareer(raw) {
  try {
    const save = JSON.parse(raw);
    return careerView(save) ? save : null;
  } catch {
    return null;
  }
}

export function choose(save, id) {
  if (save.current.choices.length >= quarters) return null;
  const updated = {
    ...save,
    current: { ...save.current, choices: [...save.current.choices, id] },
  };
  return careerView(updated) ? updated : null;
}

export function setTransfer(save, target) {
  if (save.current.choices.length >= quarters) return null;
  const updated = { ...save, current: { ...save.current, target } };
  return careerView(updated) ? updated : null;
}

export function enterNextPost(save) {
  const view = careerView(save);
  if (!view?.notice || view.ended) return null;
  return { ...save, past: [...save.past, save.current], current: emptyYear() };
}
