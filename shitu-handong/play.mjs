import {
  CAREER_YEARS, SAVE_KEY, careerView, caseFor, choose, enterNextPost, newCareer,
  places, positionLabel, quarters, ranks, restoreCareer, setTransfer,
} from './career.mjs?v=career-1';

const $ = id => document.getElementById(id);

function node(tag, content, className) {
  const element = document.createElement(tag);
  element.textContent = content;
  if (className) element.className = className;
  return element;
}

function savedCareer() {
  try {
    return restoreCareer(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

let save = savedCareer();

function persist(next, focus = '') {
  if (!next) return;
  save = next;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
    $('save-status').textContent = '进度已保存到当前浏览器。';
  } catch {
    $('save-status').textContent = '当前浏览器无法保存进度，本次仍可继续。';
  }
  render(focus);
}

function noticeMovement(entry) {
  const before = positionLabel(entry.before);
  if (!entry.after) return `${before} → 免去现职`;
  const after = positionLabel(entry.after);
  return before === after ? after : `${before} → ${after}`;
}

function renderDesk(view) {
  const situation = caseFor(view.role.rank, view.year, view.quarter);
  $('question').textContent = situation.title;
  $('brief').textContent = situation.brief;
  const last = view.performance.entries.at(-1);
  $('recent').hidden = !last;
  $('recent').textContent = last ? `上季度实绩 +${last.merit}，花费 ${last.cost} 点。` : '';
  const expectedSave = save;
  $('choices').replaceChildren(...situation.options.map((option, index) => {
    const button = node('button', '', 'choice');
    button.type = 'button';
    button.disabled = option.cost > view.performance.funds;
    const effect = button.disabled ? `需 ${option.cost} 点，当前预算不足` : `实绩 +${option.merit} · 花费 ${option.cost} 点`;
    button.append(node('strong', option.title), node('small', effect));
    button.addEventListener('click', () => {
      if (save !== expectedSave) return;
      const next = choose(save, index);
      persist(next, view.quarter + 1 === quarters ? 'decision-title' : 'question');
    });
    return button;
  }));
}

function renderReview(view) {
  const { merit, funds, findings } = view.performance;
  $('merit').textContent = `${merit} 分`;
  $('budget').textContent = `${funds} 点`;
  $('risk').textContent = `${findings.length} 项`;
  const rank = ranks[view.before.rank];
  $('promotion').textContent = rank.promotion === null
    ? '当前已达本版最高职务。'
    : `升迁要求：实绩至少 ${rank.promotion} 分、预算结余至少 2 点、核查通过。`;
  $('transfer').hidden = !!view.notice;
  $('transfer-link').hidden = !!view.notice;
  $('promotion').hidden = !!view.notice;
  if (view.notice) return;
  const options = [new Option('本年暂不申请', '')];
  places.forEach((_, area) => {
    if (area !== view.role.area) options.push(new Option(positionLabel({ ...view.role, area }), String(area)));
  });
  $('destination').replaceChildren(...options);
  $('destination').value = view.target === null ? '' : String(view.target);
  $('transfer-status').textContent = view.target === null ? '' : `已申请调任至${positionLabel({ ...view.role, area: view.target })}。`;
}

function renderHistory(history) {
  const entries = [...history].reverse().map(entry => {
    const item = node('li', '');
    item.append(node('strong', `第 ${entry.year} 年 · ${entry.type}`), node('p', noticeMovement(entry)), node('p', entry.reason));
    return item;
  });
  const start = node('li', '');
  start.append(node('strong', '初次任命'), node('p', positionLabel({ rank: 0, area: 0 })));
  $('history').replaceChildren(...entries, start);
}

function render(focus = '') {
  const view = save && careerView(save);
  $('intro').hidden = Boolean(view);
  $('career').hidden = !view;
  if (!view) return;

  const { year, quarter, role, notice } = view;
  $('phase').textContent = view.ended ? `第 ${year} 年 · 生涯结束`
    : notice ? `第 ${year} 年 · 任免已公布` : `第 ${year} 年 · 第 ${quarter + 1} 季度`;
  $('position').textContent = role ? positionLabel(role) : '已免去现职';
  $('duty').textContent = role ? ranks[role.rank].duty : '';
  $('career-line').textContent = role && ranks[role.rank + 1]
    ? `下一职务为${ranks[role.rank + 1].title}` : '';
  $('career-line').hidden = !$('career-line').textContent;
  $('desk').hidden = Boolean(notice);
  $('notice').hidden = !notice;
  if (notice) {
    $('decision-title').textContent = notice.type;
    $('movement').textContent = noticeMovement(notice);
    $('reason').textContent = year === CAREER_YEARS
      ? `${notice.reason} 已完成 ${CAREER_YEARS} 个任职年，本局结束。` : notice.reason;
    $('continue').hidden = view.ended;
    $('continue').textContent = ['继续留任', '留岗整改'].includes(notice.type) ? '继续履职，进入下一年' : '到岗，开始下一年';
  } else {
    renderDesk(view);
  }
  renderReview(view);
  renderHistory(view.history);
  if (focus) $(focus).focus();
}

$('start').addEventListener('click', () => persist(newCareer(), 'question'));
$('continue').addEventListener('click', () => persist(enterNextPost(save), 'question'));
$('transfer').addEventListener('submit', event => {
  event.preventDefault();
  const value = $('destination').value;
  const next = setTransfer(save, value === '' ? null : Number(value));
  persist(next);
  if (next && value === '') $('transfer-status').textContent = '本年暂无调任申请。';
});
$('reset').addEventListener('click', () => {
  if (!window.confirm('重新开档会清空本局任职履历。确定重新开始？')) return;
  persist(newCareer(), 'question');
});
window.addEventListener('storage', event => {
  if (event.key !== SAVE_KEY && event.key !== null) return;
  save = savedCareer();
  $('save-status').textContent = save ? '已同步此浏览器的进度。' : '';
  render();
});
if (save) $('save-status').textContent = '已恢复当前浏览器保存的进度。';
render();
