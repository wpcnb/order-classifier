import {
  SAVE_KEY, advance, auditLabels, canAudit, canReview, choosePolicy, formatMonth,
  newGame, officials, policies, reportedPerformance, restoreSave, review, startAudit, statusLabels,
} from './simulation.mjs?v=0.2';

const $ = id => document.getElementById(id);
const score = value => value.toFixed(1);
const recordedMonth = month => month === 0 ? '期初' : formatMonth(month);

function node(tag, text, className) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (className) element.className = className;
  return element;
}

let state;
try {
  state = restoreSave(localStorage.getItem(SAVE_KEY));
} catch {
  // Saving may be blocked by browser privacy settings.
}
state ??= newGame();

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state));
    $('storage').textContent = '已保存到当前浏览器。';
  } catch {
    $('storage').textContent = '当前浏览器无法保存进度。';
  }
}

function refresh(message = '') {
  render();
  save();
  $('feedback').textContent = message;
}

const cards = officials.map((official, id) => {
  const button = node('button', undefined, 'city');
  button.type = 'button';
  button.setAttribute('aria-label', `${official.city} · ${official.name}`);
  button.addEventListener('click', () => {
    state.selected = id;
    refresh();
  });
  $('cities').append(button);
  return button;
});

const policyButtons = policies.map(({ id, label, detail }) => {
  const button = node('button', label, 'policy');
  button.type = 'button';
  button.append(node('small', detail));
  button.addEventListener('click', () => {
    if (!choosePolicy(state, state.selected, id)) return;
    refresh(`${officials[state.selected].city}已选择「${label}」，下次月结按此设置执行。`);
  });
  $('policies').append(button);
  return button;
});

function renderCities() {
  for (const [id, city] of state.cities.entries()) {
    const { name, age, city: cityName } = officials[id];
    const button = cards[id];
    button.setAttribute('aria-pressed', String(state.selected === id));
    const head = node('span', undefined, 'city-head');
    head.append(node('strong', cityName, 'city-name'), node('span', statusLabels[city.status], 'city-status'));
    const meta = node('span', `${name} · ${age + Math.floor(state.month / 12)} 岁`, 'city-meta');
    const metrics = node('span', undefined, 'metrics');
    for (const [label, value, style] of [
      ['群众生活', city.life, city.life < 60 ? 'risk' : 'life'],
      ['财政压力', city.debt, city.debt > 70 ? 'risk' : ''],
      ['真实政绩', city.performance, ''],
      ['上报政绩', reportedPerformance(city), ''],
      ['组织评价', city.organization, ''],
      ['损失指数', city.loss, city.loss ? 'risk' : ''],
    ]) {
      const metric = node('span', undefined, 'metric');
      metric.append(node('span', label), node('strong', score(value), style));
      metrics.append(metric);
    }
    button.replaceChildren(head, meta, metrics);
  }
}

function renderProfile() {
  const id = state.selected;
  const city = state.cities[id];
  const official = officials[id];
  $('profile-heading').textContent = `${official.name} · 履职档案`;
  $('profile').textContent = official.profile;
  const rows = [
    ['任职', city.status === 'active' ? `${official.city}市委书记` : statusLabels[city.status]],
    ['干部属性', `行政能力 ${official.ability} / 工作担当 ${official.effort} / 组织关系 ${official.relations} / 廉洁 ${official.integrity}`],
    ['履职情况', city.rectification ? '整改观察中' : `连续拖延 ${city.neglect} 个月`],
    ['独立核查', [auditLabels[city.audit], city.caseFinding].filter(Boolean).join(' · ')],
    ['任用考察', city.shortlistMonth ? `已进入考察，${formatMonth(city.shortlistMonth + 3)}月结后可复核` : '无进行中的考察'],
  ];
  $('details').replaceChildren(...rows.flatMap(([label, value]) => [node('dt', label), node('dd', value)]));
  const lastPolicy = policies.find(policy => policy.id === city.lastPolicy).label;
  $('operations').textContent = city.status === 'active'
    ? (state.month === 0 ? '政策设置从首次月结起生效。' : `上次月结执行「${lastPolicy}」。`)
    : '当前由留任班子维持基本服务并缓释财政压力。';
  for (const [i, button] of policyButtons.entries()) {
    button.setAttribute('aria-pressed', String(city.status === 'active' && city.policy === policies[i].id));
    button.disabled = city.status !== 'active';
  }
  $('review').disabled = !canReview(state, id);
  $('audit').disabled = !canAudit(state, id);
}

function render() {
  $('clock').textContent = formatMonth(state.month + 1);
  renderCities();
  renderProfile();
  $('feed').replaceChildren(...state.events.map(({ month, text }) => {
    const item = node('li');
    item.append(node('time', recordedMonth(month)), node('p', text));
    return item;
  }));
  $('history').replaceChildren(...state.history.map(record => {
    const row = node('tr');
    for (const value of [
      recordedMonth(record.month), officials[record.id].name, record.reason, score(record.life),
      score(record.performance), score(record.reported), score(record.organization), score(record.debt),
      score(record.loss), statusLabels[record.status],
    ]) row.append(node('td', value));
    return row;
  }));
}

function run(months) {
  advance(state, months);
  refresh(`已结算 ${months} 个月，最近一次为 ${formatMonth(state.month)}。`);
}

$('month').addEventListener('click', () => run(1));
$('year').addEventListener('click', () => run(12));
$('review').addEventListener('click', () => {
  if (review(state, state.selected)) refresh(state.events[0].text);
});
$('audit').addEventListener('click', () => {
  if (startAudit(state, state.selected)) refresh(state.events[0].text);
});
$('reset').addEventListener('click', () => {
  if (!window.confirm('重新开始后，当前浏览器中的这局进度将被覆盖。确定重新开始？')) return;
  state = newGame();
  refresh('已重新开始。');
});
refresh();
