import { agenda } from './agenda.mjs?v=rebuild-1';

export { agenda };
export const SAVE_KEY = 'shitu-handong:term-v1';
export const monthlyFunds = 4;
export const targets = { life: 70, budget: 12, jobs: 25 };

export function newTerm() {
  return { choices: [], budget: 24, life: 52, jobs: 10, entries: [], findings: [] };
}

function changeIndex(value, delta) {
  return Math.max(0, Math.min(100, value + delta));
}

export function decide(term, optionIndex) {
  if (!Number.isInteger(optionIndex) || optionIndex < 0) return null;
  const month = term.choices.length;
  const option = agenda[month]?.options[optionIndex];
  if (!option || option.cost > term.budget) return null;
  const funds = month < agenda.length - 1 ? monthlyFunds : 0;
  const budget = term.budget - option.cost + funds;
  const life = changeIndex(term.life, option.life);
  const jobs = changeIndex(term.jobs, option.jobs);
  const entry = { title: option.title, life: life - term.life, jobs: jobs - term.jobs, cost: option.cost, funds };
  return {
    choices: [...term.choices, optionIndex],
    budget,
    life,
    jobs,
    entries: [...term.entries, entry],
    findings: option.finding ? [...term.findings, option.finding] : term.findings,
  };
}

export function restoreTerm(raw) {
  try {
    const save = JSON.parse(raw);
    if (save?.version !== 1 || !Array.isArray(save.choices) || save.choices.length > agenda.length) return null;
    let term = newTerm();
    for (const choice of save.choices) {
      term = decide(term, choice);
      if (!term) return null;
    }
    return term;
  } catch {
    return null;
  }
}

export function assessment(term) {
  if (term.choices.length !== agenda.length) return null;
  const checks = [
    { label: '民生达到 70', passed: term.life >= targets.life },
    { label: '就业达到 25', passed: term.jobs >= targets.jobs },
    { label: '预算至少剩 12 点', passed: term.budget >= targets.budget },
    { label: '年底核查通过', passed: term.findings.length === 0 },
  ];
  if (term.findings.length) return { title: '核查发现问题，移交处理', checks };
  if (checks.every(check => check.passed)) return { title: '达标，进入任用考察', checks };
  if (term.life < targets.life - 10 || term.budget < targets.budget / 2) return { title: '履职整改', checks };
  return { title: '继续留任', checks };
}
