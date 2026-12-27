/** @jest-environment node */
import moment from '../../../backend/node_modules/moment-timezone';
import { calculateBazi } from '../../../backend/server';
import { buildReading } from './buildReading';

function chart(stamp, gender, zone, at = '2026-06-22 12:00') {
  return calculateBazi(moment.tz(stamp, zone), gender, moment.tz(at, zone));
}

function checkTopics(period) {
  expect(period.applications.map(item => item.title)).toEqual(['事業', '財運', '感情']);
  for (const item of period.applications) {
    expect(item.text).toMatch(/[\u3400-\u9fff]/);
    expect(item.basis).toMatch(/[\u3400-\u9fff]/);
  }
}

function wealthStatus(raw) {
  const isWealth = star => ['正財', '偏財'].includes(star);
  if (Object.values(raw.shishen).some(isWealth)) return '透干';
  const roots = Object.values(raw.shishenDetail).flatMap(p => p.branch);
  return roots.some(s => isWealth(s.tenGod)) ? '藏而未透' : '原局未見';
}

test('all day stems in every month get complete readings across both cycle directions', () => {
  const pairs = new Set();
  const directions = new Set();
  const summaries = new Set();
  const strengths = new Set();
  const wealth = new Set();
  const cooperationKinds = new Set();
  const changedTopics = new Set();
  const annual = [new Set(), new Set(), new Set()];
  const decade = [new Set(), new Set(), new Set()];
  const pad = n => String(n).padStart(2, '0');
  // Ten consecutive dates clear of each month's solar-term boundary.
  for (let month = 1; month <= 12; month++) {
    for (let i = 0; i < 10; i++) {
      const hour = (month * 5 + i * 7) % 24;
      const date = `199${month % 10}-${pad(month)}-${10 + i} ${pad(hour)}:24`;
      const raw = chart(date, i % 2 ? 'male' : 'female', month % 2 ? 'Asia/Hong_Kong' : 'Asia/Taipei');
      const result = buildReading(raw);
      pairs.add(raw.pillars.日柱[0] + raw.pillars.月柱[1]);
      directions.add(raw.daYun[0].forward);
      summaries.add(result.summary);
      strengths.add(result.support.strength);
      wealth.add(result.support.wealth.status);
      cooperationKinds.add(result.cooperation.kind);
      expect(result.support.wealth.status).toBe(wealthStatus(raw));
      expect(result.cooperation.text).toMatch(/[\u3400-\u9fff]/);
      expect(result.cooperation.basis).toMatch(/[\u3400-\u9fff]/);
      expect(JSON.stringify(result)).not.toMatch(/undefined|NaN|\[object Object\]/);
      expect(result.years).toHaveLength(10);
      checkTopics(result.decade);
      checkTopics(result.nextDecade);
      const panels = [result.outlook.thisYear, result.outlook.nextYear, result.outlook.decade, result.outlook.nextDecade];
      expect(new Set(panels.map(p => p.focus.action)).size).toBe(4);
      const visible = [result.scene, ...Object.values(result.everyday), ...panels.flatMap(p =>
        [p.headline, p.focus.action, p.focus.caution, p.focus.opportunity, ...p.applications.map(item => item.text)])];
      expect(visible.join('')).not.toMatch(/日主|比肩|正財|傷官|七殺|財星|地支|日支|大運|流年|原局|透干/);
      expect(result.nextDecade.startMs).toBe(result.decade.endMs);
      expect(result.nextDecade.index).toBe(result.decade.index + 1);
      expect(result.tenGods.entries).toHaveLength(10);
      expect(result.summary).toContain(result.outer.split('。')[0]);
      expect(result.tenGods.entries.flatMap(star => star.visible)).toHaveLength(3);
      for (const p of [result.decade, result.nextDecade, ...result.years]) {
        expect(p.focus).toEqual(expect.objectContaining({
          opportunity: expect.stringMatching(/。$/), caution: expect.stringMatching(/。$/),
          action: expect.stringMatching(/。$/), basis: expect.any(String)
        }));
        expect([p.headline, ...p.applications.map(t => t.text)].join('')).not.toMatch(/必定|注定|一定會|必然|肯定會/);
        expect(new Set(p.candidates.map(c => c.title)).size).toBe(p.candidates.length);
        for (const c of p.candidates) {
          expect(c.scope).toBe(p.year ? '流年' : '大運');
          expect([c.path, ...c.roots].join('')).toContain(c.scope);
        }
      }
      result.years.forEach(checkTopics);
      for (const year of result.years.filter(y => y.change)) {
        checkTopics(year.change);
        expect(year.change.focus.action).not.toBe(year.focus.action);
        expect(year.change.headline).not.toBe(year.headline);
        expect(year.change.cycle.start > year.start && year.change.cycle.start < year.end).toBe(true);
        expect(year.cycle.end).toBe(year.change.cycle.start);
        year.applications.forEach((item, j) => {
          if (item.text !== year.change.applications[j].text) changedTopics.add(item.title);
        });
      }
      result.outlook.thisYear.applications.forEach(({ text }, j) => annual[j].add(text));
      result.outlook.decade.applications.forEach(({ text }, j) => decade[j].add(text));
      for (const event of result.outlook.decade.highlights) {
        expect(event.start >= result.decade.start && event.end <= result.decade.end).toBe(true);
        expect(event.start < event.end).toBe(true);
      }
    }
  }
  expect(pairs.size).toBe(120);
  expect(directions.size).toBe(2);
  expect(strengths).toEqual(new Set(['偏旺', '偏弱', '未定']));
  expect(wealth).toEqual(new Set(['原局未見', '藏而未透', '透干']));
  expect(cooperationKinds).toEqual(new Set(['trust', 'sharing', 'support', 'control', 'independent']));
  expect(changedTopics).toEqual(new Set(['事業', '財運', '感情']));
  // A fixed paragraph per month or per incoming stem cannot pass these checks.
  expect(summaries.size).toBeGreaterThan(12);
  for (const examples of [...annual, ...decade]) expect(examples.size).toBeGreaterThan(10);
}, 30000);

test('the natal portrait stays stable at a cycle change while the current decade switches', () => {
  const date = '1984-07-13 23:40';
  const zone = 'Asia/Taipei';
  const raw = chart(date, 'female', zone);
  const start = moment.tz(raw.daYun[4].start, zone);
  const before = buildReading(calculateBazi(moment.tz(date, zone), 'female', start.clone().subtract(1, 'second')));
  const after = buildReading(calculateBazi(moment.tz(date, zone), 'female', start));
  expect(before.decade.pillar).toBe(raw.daYun[3].pillar);
  expect(after.decade.pillar).toBe(raw.daYun[4].pillar);
  expect(after.summary).toBe(before.summary);
  expect(after.outlook.decade.applications).not.toEqual(before.outlook.decade.applications);
});

test.each([
  ['1993-03-17 16:24', 'early', true],
  ['1990-10-17 03:24', 'late', false]
])('for %s the next solar year changes %s and leads with its longer segment', (date, _, early) => {
  const { years, outlook } = buildReading(chart(date, 'male', 'Asia/Taipei'));
  const next = years[1];
  expect(next.change).toBeDefined();
  expect(outlook.nextYear.cycle.pillar).toBe((early ? next.change : next).cycle.pillar);
  expect(outlook.nextYear.transition).toBeDefined();
});

test('the same birth month can suggest help from peers or a caution about sharing money', () => {
  const read = date => buildReading(chart(date, 'male', 'Asia/Hong_Kong'));
  const help = read('1991-01-13 02:24');
  const caution = read('1991-01-19 20:24');
  expect(help.month).toBe(caution.month);
  expect(help.cooperation.risk).toBe(false);
  expect(caution.cooperation.risk).toBe(true);
  expect(caution.cooperation.text).toMatch(/分帳|墊款/);
  expect(caution.cooperation.text).not.toMatch(/一定|注定|必然/);
  expect(caution.cooperation.basis).not.toBe(help.cooperation.basis);
});

test('optional background changes the relevant examples without changing the natal structure', () => {
  const raw = chart('1985-04-16 06:00', 'female', 'Asia/Hong_Kong');
  const base = buildReading(raw);
  const idea = buildReading(raw, { stage: 'idea', relationship: 'single' });
  const trial = buildReading(raw, { stage: 'trial', relationship: 'couple', moving: true });
  expect(idea.goal).toBeTruthy();
  expect(trial.goal).toBeTruthy();
  expect(idea.goal).not.toEqual(trial.goal);
  expect(idea.support).toEqual(trial.support);
  expect(idea.summary).toBe(base.summary);
  expect(idea.outlook.thisYear.applications[2].text).not.toEqual(trial.outlook.thisYear.applications[2].text);
  const student = buildReading(raw, { work: 'student' });
  expect(student.outlook.thisYear.applications.map(a => a.title)).toEqual(['學習', '時間與資源', '人際']);
  expect(buildReading(raw)).toEqual(base);
});

test('before 立春 a newborn sees the active solar year and a separate first cycle', () => {
  const raw = chart('2026-01-01 14:14', 'female', 'Asia/Taipei', '2026-01-02 13:00');
  const { beforeStart, years, outlook } = buildReading(raw);
  expect(beforeStart).toBe(true);
  expect(years[0].year).toBe(2025);
  expect(years[0].cycle).toBeUndefined();
  expect(outlook.thisYear.year).toBe(2025);
  expect(outlook.nextYear.year).toBe(2026);
  expect(outlook.beforeSpring).toBe(true);
  expect(outlook.nextDecade.pillar).toBe(raw.daYun[1].pillar);
  expect(outlook.decade.pillar).toBe(raw.daYun[0].pillar);
  expect(outlook.decade.beforeStart).toBe(true);
  expect(raw.liuNian[0].year).toBe(years[0].year);
  expect(outlook.thisYear.applications.map(item => item.text).join('')).not.toMatch(/合夥|約會|伴侶|升職/);
});

test('a shared or independent business distinguishes formal duties from sudden pressure', () => {
  const raw = chart('1991-01-10 05:24', 'female', 'Asia/Hong_Kong');
  for (const work of ['partner', 'freelance']) {
    const { thisYear, nextYear } = buildReading(raw, { work }).outlook;
    const prose = [thisYear, nextYear].map(p => p.applications[0].text);
    expect(prose.join('')).not.toMatch(/升職|被抽調|主管|上司/);
    expect(prose[0]).not.toBe(prose[1]);
  }
});

test('moving is additional context and does not replace a single person’s entire reading', () => {
  const raw = chart('1985-04-16 06:00', 'female', 'Asia/Hong_Kong');
  const { thisYear, nextYear, decade } = buildReading(raw, { relationship: 'single', moving: true }).outlook;
  const texts = [thisYear, nextYear, decade].map(period => period.applications[2].text);
  expect(texts.join('')).not.toMatch(/已有伴侶|undefined/);
  expect(new Set(texts).size).toBeGreaterThan(1);
});
