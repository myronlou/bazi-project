/** @jest-environment node */
import moment from '../../../backend/node_modules/moment-timezone';
import { calculateBazi, calculateTenGod } from '../../../backend/server';
import { buildReading } from './buildReading';
import { structure } from './structure';
import { patterns } from './patterns';
import { interactions, relationThemes } from './relations';
import { months, dayMasters } from './portraits';
import { pairMeaning } from './pairs';
import { gods } from './tenGods';

const stems = '甲乙丙丁戊己庚辛壬癸';
const branches = '子丑寅卯辰巳午未申酉戌亥';
const hidden = ['癸', '己癸辛', '甲丙戊', '乙', '戊乙癸', '丙戊庚', '丁己', '己丁乙', '庚壬戊', '辛', '戊辛丁', '壬甲'];

// Synthetic placements exercise isolated relations without requiring any specific birth.
function make(...pillars) {
  const self = pillars[2][0];
  const god = stem => calculateTenGod(self, stem);
  return pillars.map((pillar, i) => ({
    name: ['年柱', '月柱', '日柱', '時柱', '大運', '流年'][i],
    pillar, stem: pillar[0], branch: pillar[1],
    tenGod: i === 2 ? '日主' : god(pillar[0]),
    fuXing: [...hidden[branches.indexOf(pillar[1])]].map(stem => ({ stem, tenGod: god(stem) }))
  }));
}

function read(nodes) {
  return patterns(nodes, structure(nodes.slice(0, 4), months[nodes[1].branch][0]));
}

function incoming(...pillars) {
  const nodes = make(...pillars);
  return interactions(nodes.slice(0, -1), nodes[nodes.length - 1]);
}

test('all 40 seasonal profiles, 12 solar months and 55 unordered god pairs are distinct and available', () => {
  expect(Object.keys(months)).toHaveLength(12);
  const descriptions = new Set();
  for (const day of stems) {
    for (const season of '春夏秋冬') descriptions.add(dayMasters[day][season]);
  }
  expect(descriptions.size).toBe(40);
  const inner = new Set();
  for (const branch of branches) {
    const [season, term, reading] = months[branch];
    expect('春夏秋冬').toContain(season);
    expect(term).toHaveLength(2);
    inner.add(reading);
  }
  expect(inner.size).toBe(12);
  const pairs = new Set();
  const names = Object.keys(gods);
  names.forEach((a, i) => names.slice(i).forEach(b => {
    const text = pairMeaning(a, b);
    expect(text).toEqual(expect.stringMatching(/[。]/));
    expect(text).toBe(pairMeaning(b, a));
    pairs.add(text);
  }));
  expect(pairs.size).toBe(55);
});

test('a hidden 食神 is a clue, a new exact root only supports the period that supplies it', () => {
  const quiet = make('己卯', '庚辰', '甲子', '辛未');
  expect(read(quiet).some(p => p.title === '食神制殺')).toBe(false);
  const hiddenFood = make('己巳', '庚辰', '甲子', '辛未');
  const hiddenPath = read(hiddenFood).find(p => p.title === '食神制殺');
  expect(hiddenPath.path).toContain('年支巳本氣丙食神');
  expect(hiddenPath.supported).toBe(false);
  const natal = make('丙午', '庚申', '甲子', '乙卯');
  const original = read(natal);
  const food = original.find(p => p.title === '食神制殺');
  expect(food.roots[0]).toContain('未見本根，僅有同類根');
  const rooted = make('丙午', '庚申', '甲子', '乙卯', '丙寅');
  const supported = read(rooted).find(p => p.title === '食神制殺');
  expect(supported.roots[0]).toContain('大運地支寅藏丙');
  expect(read(natal)).toEqual(original);
});

test('competing 食神 and 印 paths are both qualified, and wealth can weaken 印', () => {
  const all = read(make('丙午', '庚申', '甲寅', '壬子', '戊辰'));
  const plain = read(make('丙午', '庚申', '甲寅', '壬子'));
  for (const title of ['食神制殺', '殺印相生']) {
    const path = plain.find(c => c.title === title);
    expect(path.supported).toBe(false);
    expect(path.blockers.join('')).toMatch(/印亦有力|印會制食/);
  }
  const changed = read(make('戊辰', '庚申', '甲寅', '壬子'));
  expect(changed.find(c => c.title === '殺印相生').blockers.join('')).toContain('剋印');
  expect(all.find(c => c.title === '財生官殺').path).toBe('大運天干戊偏財生月干庚七殺');
});

test('劫財剋偏財 can have counterevidence and does not appear without the actual stars', () => {
  const base = make('乙卯', '丙午', '甲子', '庚申', '戊辰');
  const split = read(base).find(p => p.title === '劫財剋偏財');
  expect(split.path).toBe('年干乙劫財剋大運天干戊偏財');
  expect(split.blockers.join('')).toMatch(/制比劫|偏財本身有根/);
  expect(split.supported).toBe(false);
  expect(read(make('丁巳', '丙午', '甲子', '庚申', '戊寅')).map(p => p.title)).not.toContain('劫財剋偏財');
});

test('a clash, a branch duplicate or a hidden stem cannot fabricate competing visible partners', () => {
  const rows = incoming('甲子', '壬辰', '丙寅', '戊申', '辛丑');
  const union = rows.find(r => r.source === '日柱');
  expect(union.stemTags).toContain('丙辛合水候選');
  expect(union.stemCondition.blockers).toContain('丙壬沖');
  expect(union.text).not.toContain('爭合');
  expect(union.text).toContain('未定合化');
  const rival = incoming('丙子', '壬辰', '丙寅', '戊申', '辛丑');
  expect(rival.find(r => r.source === '日柱').stemCondition.rivals).toEqual(['年柱丙']);
  const duplicate = incoming('壬辰', '辛丑', '戊辰', '乙亥', '癸酉');
  expect(duplicate.filter(row => row.branchTags?.includes('辰酉六合'))).toHaveLength(2);
  const themes = relationThemes(duplicate).filter(t => t.title === '辰酉六合');
  expect(themes).toHaveLength(1);
  expect(themes[0].places).toEqual(expect.arrayContaining(['年柱', '日柱', '大運']));
  expect(JSON.stringify(themes)).not.toContain('爭合');
});

test('branch repetition, pillar repetition, mixed bonds, and full groups retain distinct facts', () => {
  const base = ['戊午', '乙巳', '甲子', '丁卯', '壬申'];
  const repeated = incoming(...base, '庚午').find(r => r.source === '年柱');
  expect(repeated.tags).toContain('午午自刑候選');
  expect(repeated.wholePillar).toBe(false);
  expect(repeated.tags.join('')).not.toContain('伏吟');
  const same = incoming(...base, '戊申').find(r => r.source === '大運');
  expect(same.tags).not.toContain('歲運並臨');
  expect(incoming(...base, '壬申').find(r => r.source === '大運').tags).toContain('歲運並臨');
  const mixed = incoming(...base).find(r => r.source === '月柱');
  expect(mixed.branchLinks).toEqual(['合', '刑', '破']);
  expect(mixed.mixed).toBe(true);
  const full = incoming(...base, '甲寅');
  expect(full.some(r => r.formation === '三刑')).toBe(true);
  expect(full.find(r => r.source === '大運').branchTags).toContain('寅申沖');
  expect(incoming(...base, '乙未').some(r => r.formation === '三會')).toBe(true);
  expect(incoming(...base, '丙辰').some(r => r.formation === '三合')).toBe(true);
});

const zone = 'Asia/Hong_Kong';
const birth = moment.tz('1993-03-17 16:24', zone);
const at = stamp => calculateBazi(birth, 'male', moment.tz(stamp, zone));

test('the chart, forecast, and ten-god timing all switch together at the instant of 立春', () => {
  const early = buildReading(at('2027-02-04 09:45'));
  const late = buildReading(at('2027-02-04 09:47'));
  expect(early.outlook.thisYear.year).toBe(2026);
  expect(early.outlook.nextYear.year).toBe(2027);
  expect(late.outlook.thisYear.year).toBe(2027);
  expect(late.outlook.nextYear.year).toBe(2028);
  expect(early.outlook.beforeSpring).toBe(true);
  expect(late.outlook.beforeSpring).toBe(false);
  expect(early.tenGods.entries.flatMap(e => e.timing).join('')).toContain('2026 流年');
  expect(late.tenGods.entries.flatMap(e => e.timing).join('')).toContain('2027 流年');
  expect(early.summary).toBe(late.summary);
  expect(early.candidates).toEqual(late.candidates);
});

test('the shorter initial interval remains current right up to handover and both full decades are present', () => {
  const reference = buildReading(at('2026-09-01'));
  const split = reference.outlook.nextYear.transition;
  const t = split.late.cycle.startMs;
  const before = buildReading(at(t - 1000));
  const after = buildReading(at(t));
  for (const report of [before, after]) {
    const { thisYear, decade, nextDecade } = report.outlook;
    expect(thisYear.cycle.pillar).toBe(decade.pillar);
    expect(thisYear.transition.early.endMs).toBe(thisYear.transition.late.startMs);
    expect(decade.endMs).toBe(nextDecade.startMs);
    expect(nextDecade.endCalendarYear).toBe(nextDecade.startCalendarYear + 9);
    expect(nextDecade.applications).toHaveLength(3);
  }
  expect(before.outlook.thisYear.transition.later).toBe(false);
  expect(after.outlook.thisYear.transition.later).toBe(true);
  expect(before.nextDecade.pillar).toBe(after.decade.pillar);
  expect(before.support).toEqual(after.support);
});

test.each([
  ['employee', /接案|加急費|報價單/],
  ['partner', /上司|升職|調薪|薪酬/],
  ['freelance', /上司|升職|調薪|薪酬/],
  ['student', /合夥|委託|業績|升職|伴侶/]
])('%s examples keep the right setting in both years and both decades', (work, incompatible) => {
  const result = buildReading(at('2026-09-01'), { work, relationship: 'single' });
  const { thisYear, nextYear, decade, nextDecade } = result.outlook;
  for (const p of [thisYear, nextYear, decade, nextDecade]) {
    const text = p.applications.map(t => t.text).join('');
    expect(text).not.toContain('已有伴侶');
    expect(text + p.focus.action + p.focus.opportunity + p.focus.caution).not.toMatch(incompatible);
  }
});

test('students get a specific first step and distinct readings for consecutive stems of the same element', () => {
  const result = buildReading(at('2026-09-01'), { work: 'student' });
  expect(result.studyAction).toBeTruthy();
  const { thisYear, nextYear } = result.outlook;
  expect(thisYear.headline).not.toBe(nextYear.headline);
  expect(thisYear.focus.action).not.toBe(nextYear.focus.action);
  expect(thisYear.applications[0].text).not.toBe(nextYear.applications[0].text);
  expect(thisYear.applications[1].text).not.toBe(nextYear.applications[1].text);
});
