import { agenda, assessment, decide, newTerm, restoreTerm, SAVE_KEY } from './term.mjs?v=rebuild-1';

const byId = id => document.getElementById(id);
const sign = amount => amount > 0 ? `+${amount}` : String(amount);
const scoreEffect = (life, jobs) => `民生 ${sign(life)} · 就业 ${sign(jobs)}`;

function element(tag, content) {
  const node = document.createElement(tag);
  node.textContent = content;
  return node;
}

function readSave() {
  try {
    return restoreTerm(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
}

let term = readSave();

function save() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, choices: term.choices }));
    byId('save-status').textContent = '进度已保存在当前浏览器。';
  } catch {
    byId('save-status').textContent = '当前浏览器无法保存进度，本次仍可继续。';
  }
}

function showChoices(month) {
  const situation = agenda[month];
  byId('question').textContent = situation.title;
  byId('brief').textContent = situation.brief;
  const buttons = situation.options.map((option, index) => {
    const button = element('button', '');
    button.className = 'choice';
    button.type = 'button';
    const preview = decide(term, index);
    button.disabled = !preview;
    const effect = preview
      ? `花费 ${option.cost} 点 · ${scoreEffect(preview.life - term.life, preview.jobs - term.jobs)}`
      : `需 ${option.cost} 点预算，当前预算不足`;
    button.append(element('strong', option.title), element('span', option.note), element('small', effect));
    button.addEventListener('click', () => {
      if (term.choices.length !== month) return;
      const next = decide(term, index);
      if (!next) return;
      term = next;
      save();
      showGame(true);
    }, { once: true });
    return button;
  });
  byId('choices').replaceChildren(...buttons);
}

function showAssessment(result) {
  byId('verdict').textContent = result.title;
  byId('checks').replaceChildren(...result.checks.map(check => {
    const item = element('li', `${check.label} · ${check.passed ? '达标' : '未达标'}`);
    item.className = check.passed ? 'passed' : 'failed';
    return item;
  }));
  byId('findings').hidden = term.findings.length === 0;
  byId('finding-list').replaceChildren(...term.findings.map(finding => element('li', finding)));
}

function showGame(focus = false) {
  byId('intro').hidden = term !== null;
  byId('game').hidden = term === null;
  if (!term) return;

  const month = term.choices.length;
  const result = assessment(term);
  byId('month').textContent = result ? '宁川市 · 任期结束' : `宁川市 · 第 ${month + 1} / ${agenda.length} 月`;
  byId('life').textContent = term.life;
  byId('jobs').textContent = term.jobs;
  byId('budget').replaceChildren(String(term.budget), element('span', '点'));

  const last = term.entries.at(-1);
  byId('receipt').textContent = last
    ? `上月已选「${last.title}」 · ${scoreEffect(last.life, last.jobs)}${last.funds ? ` · 本月到账 ${last.funds} 点` : ''}`
    : '';
  byId('ledger').hidden = !last;
  byId('past').replaceChildren(...term.entries.map(entry =>
    element('li', `${entry.title} · 花费 ${entry.cost} 点 · ${scoreEffect(entry.life, entry.jobs)}`)
  ));
  byId('decision').hidden = result !== null;
  byId('result').hidden = result === null;

  if (result) {
    if (last) byId('receipt').textContent = `最后一次决策「${last.title}」 · ${scoreEffect(last.life, last.jobs)}`;
    showAssessment(result);
  } else {
    showChoices(month);
  }
  if (focus) byId(result ? 'verdict' : 'question').focus();
}

function begin() {
  term = newTerm();
  byId('ledger').open = false;
  save();
  showGame(true);
}

byId('start').addEventListener('click', begin);
byId('restart').addEventListener('click', () => {
  if (term.choices.length && !window.confirm('重新上任会清空本局决定。确定重新开始？')) return;
  begin();
});
window.addEventListener('storage', event => {
  if (event.key !== SAVE_KEY) return;
  term = readSave();
  showGame();
});
if (term) byId('save-status').textContent = '已恢复当前浏览器保存的进度。';
showGame();
