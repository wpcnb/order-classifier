export const START_YEAR = 2027;
export const SAVE_KEY = 'shitu-handong:save';
const SAVE_VERSION = 1;
const EVENT_LIMIT = 100;
const HISTORY_LIMIT = 120;

export const policies = [
  { id: 'auto', label: '自主运行', detail: '由各干部按其倾向决策' },
  { id: 'liv', label: '民生优先', detail: '改善公共服务，增加当期支出' },
  { id: 'industry', label: '产业发展', detail: '提升项目产出，增加财政压力' },
  { id: 'debt', label: '化解债务', detail: '降低财政压力，短期缩减投入' },
  { id: 'idle', label: '维持现状', detail: '暂缓新增项目，连续拖延将影响考核' },
];

export const officials = [
  { name: '周明远', city: '临江市', age: 52, ability: 92, integrity: 42, effort: 88, relations: 78, life: 72, performance: 70, organization: 82, debt: 48, loss: 12, records: 1, reportGap: 0,
    profile: '擅长产业升级与项目协调。过往项目存在待核实的利益冲突线索。' },
  { name: '许文平', city: '安州市', age: 54, ability: 49, integrity: 96, effort: 28, relations: 83, life: 65, performance: 54, organization: 77, debt: 42, loss: 0, records: 0, reportGap: 2,
    profile: '个人廉洁记录良好，重点民生项目长期拖延。上报进度和实际完成量存在差距。' },
  { name: '沈致远', city: '青原市', age: 47, ability: 82, integrity: 94, effort: 91, relations: 46, life: 68, performance: 64, organization: 59, debt: 46, loss: 0, records: 0, reportGap: 0,
    profile: '主动推进公共服务，组织评价暂时落后于治理表现。' },
];

export const statusLabels = {
  active: '在任',
  removed: '免职离任',
  suspended: '停职待处理',
  promoted: '晋升离任',
};

export const auditLabels = {
  ready: '未启动',
  pending: '核查中',
  clear: '本轮未查实',
  confirmed: '已查实并移交',
};

const policyEffects = {
  liv: { life: 1.05, performance: .35, debt: .7 },
  industry: { life: .55, performance: 1.15, debt: .95 },
  debt: { life: -.25, performance: -.2, debt: -1.7 },
  idle: { life: -.85, performance: -.7, debt: -.1 },
};

const policyIds = new Set(policies.map(policy => policy.id));
const index = value => Math.max(0, Math.min(100, Math.round(value * 10) / 10));

export function formatMonth(month) {
  const elapsed = month - 1;
  return `${START_YEAR + Math.floor(elapsed / 12)} 年 ${elapsed % 12 + 1} 月`;
}

function recordEvent(state, text) {
  state.events.unshift({ month: state.month, text });
  state.events.length = Math.min(state.events.length, EVENT_LIMIT);
}

export function reportedPerformance(city) {
  return index(city.performance + city.reportGap);
}

function snapshot(state, id, reason) {
  const { life, performance, organization, debt, loss, status } = state.cities[id];
  state.history.unshift({
    month: state.month,
    id,
    life,
    performance,
    reported: reportedPerformance(state.cities[id]),
    organization,
    debt,
    loss,
    status,
    reason,
  });
  state.history.length = Math.min(state.history.length, HISTORY_LIMIT);
}

export function newGame() {
  const state = {
    version: SAVE_VERSION,
    month: 0,
    selected: 0,
    cities: officials.map(({ life, performance, organization, debt, loss, records, reportGap }) => ({
      life, performance, organization, debt, loss, records, reportGap,
      neglect: 0,
      policy: 'auto',
      status: 'active',
      audit: 'ready',
      auditMonth: 0,
      caseFinding: '',
      lastReview: -1,
      rectification: false,
      shortlistMonth: 0,
      lastPolicy: 'auto',
    })),
    events: [],
    history: [],
  };
  recordEvent(state, '三市启动履职观察。初始条件不同，可以对照同一城市的历次台账。');
  officials.forEach((_, id) => snapshot(state, id, '期初'));
  return state;
}

export function choosePolicy(state, id, policy) {
  const city = state.cities[id];
  if (!city || city.status !== 'active' || !policyIds.has(policy)) return false;
  city.policy = policy;
  return true;
}

function updateCity(city, official, month) {
  if (city.status !== 'active') {
    city.debt = index(city.debt - .3);
    city.life = index(city.life + (city.debt > 70 ? -.2 : 0));
    return;
  }

  const { ability, effort, integrity, relations } = official;
  const defaultPolicy = effort < 45 ? 'idle' : ability > 87 ? 'industry' : 'liv';
  const action = city.policy === 'auto' ? (city.debt > 78 && effort >= 45 ? 'debt' : defaultPolicy) : city.policy;
  const effect = policyEffects[action];
  city.lastPolicy = action;
  const fiscalDrag = city.debt > 70;
  const conflictedContract = integrity < 60 && (action === 'industry' || action === 'liv');
  const lifeDelta = (ability - 65) * .018 + (effort - 55) * .014 + effect.life;
  const outputDelta = (ability - 60) * .025 + (effort - 50) * .018 + effect.performance;
  const oldReported = reportedPerformance(city);

  city.neglect = action === 'idle' ? city.neglect + 1 : 0;
  city.life = index(city.life + lifeDelta - (conflictedContract ? .2 : 0) - (fiscalDrag ? .5 : 0));
  city.performance = index(city.performance + outputDelta - (conflictedContract ? .18 : 0) - (fiscalDrag ? .35 : 0));
  city.debt = index(city.debt + effect.debt + (conflictedContract ? .1 : 0));
  if (conflictedContract) {
    city.loss = index(city.loss + .25);
    city.records += 1;
  }
  if (month % 3 === 0) {
    const gapChange = action === 'idle' && effort < 45 ? 2.5 : -1.2;
    city.reportGap = Math.min(100 - city.performance, index(city.reportGap + gapChange));
  }
  city.organization = index(city.organization + (relations - 60) * .014
    + (reportedPerformance(city) - oldReported) * .3 + (city.life - 65) * .026
    + (city.performance - 62) * .045 - (fiscalDrag ? .4 : 0));
}

export function canAudit(state, id) {
  const city = state.cities[id];
  return city.audit === 'ready' || (city.audit === 'clear' && state.month >= city.auditMonth + 3);
}

export function startAudit(state, id) {
  if (!canAudit(state, id)) return false;
  const city = state.cities[id];
  city.audit = 'pending';
  city.auditMonth = state.month;
  recordEvent(state, `${officials[id].name}的项目台账进入独立核查，将在下次月结给出结果。`);
  return true;
}

function finishAudit(state, id) {
  const city = state.cities[id];
  if (city.audit !== 'pending' || state.month <= city.auditMonth) return;

  const findings = [];
  if (city.records > 0) {
    findings.push('项目凭证和资金流水证实利益冲突及财政损失');
  }
  if (city.reportGap >= 4) {
    findings.push('项目验收记录证实上报进度虚增');
    city.organization = index(city.organization - city.reportGap);
    city.reportGap = 0;
  }

  city.auditMonth = state.month;
  city.audit = findings.length ? 'confirmed' : 'clear';
  city.caseFinding = findings.join('，');
  const { name } = officials[id];
  if (findings.length) {
    if (city.status === 'active') city.status = 'suspended';
    city.shortlistMonth = 0;
    recordEvent(state, `${name}：${city.caseFinding}，已移交后续处理。既有民生与真实政绩继续记入城市台账。`);
  } else {
    recordEvent(state, `${name}：本轮独立核查未找到足以确认问题的证据。`);
  }
  if (state.month % 3 !== 0) snapshot(state, id, '核查结论');
}

function promotionEligible(city) {
  return city.status === 'active' && city.audit !== 'pending' && city.audit !== 'confirmed'
    && !city.rectification && city.neglect === 0 && city.reportGap < 4
    && city.life >= 70 && city.performance >= 70 && city.organization >= 80 && city.debt <= 70;
}

export function advance(state, months) {
  for (let turn = 0; turn < months; turn++) {
    state.month += 1;
    for (const [id, city] of state.cities.entries()) {
      const { name } = officials[id];
      updateCity(city, officials[id], state.month);
      finishAudit(state, id);

      if (city.shortlistMonth && !promotionEligible(city)) {
        city.shortlistMonth = 0;
        recordEvent(state, `${name}的任用考察条件发生变化，退出本次考察。`);
      }
      if (state.month % 3 === 0) {
        if (city.status === 'active' && city.neglect >= 3) {
          recordEvent(state, `${name}所负责的重点项目已连续拖延 ${city.neglect} 个月。`);
        }
        snapshot(state, id, '季度结算');
      }
    }
  }
}

export function canReview(state, id) {
  const city = state.cities[id];
  return state.month > 0 && city.status === 'active' && city.lastReview !== state.month;
}

export function review(state, id) {
  if (!canReview(state, id)) return false;
  const city = state.cities[id];
  const { name } = officials[id];
  city.lastReview = state.month;
  let result = '完成履职评估，继续观察。';

  if (city.neglect >= 3 && city.life < 65) {
    city.status = 'removed';
    city.shortlistMonth = 0;
    result = '连续拖延且民生低于 65，履职评估决定免职。';
  } else if (city.life < 60) {
    city.rectification = true;
    result = '民生低于 60，进入履职整改。';
  } else if (city.rectification) {
    city.rectification = false;
    result = '民生回到 60 以上，结束本轮整改观察。';
  } else if (promotionEligible(city) && state.month >= 12) {
    if (city.shortlistMonth && state.month >= city.shortlistMonth + 3) {
      city.status = 'promoted';
      city.shortlistMonth = 0;
      result = '满三个月后通过任用复核，晋升离任。原市民生与财政按台账交接。';
    } else if (!city.shortlistMonth) {
      city.shortlistMonth = state.month;
      result = '符合考察门槛，进入为期至少三个月的任用考察。';
    } else {
      result = '正在任用考察，满三个月后可以复核。';
    }
  }
  recordEvent(state, `${name}：${result}`);
  snapshot(state, id, '履职评估');
  return true;
}

const bounded = (value, max = 100) => Number.isFinite(value) && value >= 0 && value <= max;
const whole = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;
const hasLabel = (labels, value) => Object.hasOwn(labels, value);

function validCity(city, month) {
  return city && ['life', 'performance', 'organization', 'debt', 'loss', 'reportGap'].every(key => bounded(city[key]))
    && whole(city.records, 0, month + 1) && whole(city.neglect, 0, month)
    && whole(city.auditMonth, 0, month) && whole(city.shortlistMonth, 0, month)
    && whole(city.lastReview, -1, month) && typeof city.rectification === 'boolean'
    && typeof city.caseFinding === 'string' && city.caseFinding.length <= 120
    && policyIds.has(city.policy) && policyIds.has(city.lastPolicy)
    && hasLabel(statusLabels, city.status) && hasLabel(auditLabels, city.audit);
}

export function restoreSave(raw) {
  try {
    const state = JSON.parse(raw);
    if (!state || state.version !== SAVE_VERSION || !whole(state.month, 0, Number.MAX_SAFE_INTEGER - 24)
      || !whole(state.selected, 0, officials.length - 1)
      || state.cities?.length !== officials.length || !Array.isArray(state.cities)
      || !state.cities.every(city => validCity(city, state.month))
      || !Array.isArray(state.events) || state.events.length > EVENT_LIMIT
      || !state.events.every(event => event && whole(event.month, 0, state.month)
        && typeof event.text === 'string' && event.text.length <= 300)
      || !Array.isArray(state.history) || state.history.length > HISTORY_LIMIT
      || !state.history.every(row => row && whole(row.month, 0, state.month) && whole(row.id, 0, officials.length - 1)
        && ['life', 'performance', 'reported', 'organization', 'debt', 'loss'].every(key => bounded(row[key]))
        && hasLabel(statusLabels, row.status) && ['期初', '季度结算', '履职评估', '核查结论'].includes(row.reason))) {
      return null;
    }
    return state;
  } catch {
    return null;
  }
}
