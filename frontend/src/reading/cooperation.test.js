import { structure } from './structure';
import { cooperation } from './cooperation';
import { interactions } from './relations';

function node(name, pillar, tenGod, ...hidden) {
  return {
    name, pillar, tenGod, stem: pillar[0], branch: pillar[1],
    fuXing: hidden.map(s => ({ stem: s[0], tenGod: s.slice(1) }))
  };
}

// Same three pillars, different hours. No real user's birth data.
function winter(...hour) {
  return [
    node('年柱', '庚午', '傷官', '丁偏印', '己比肩'),
    node('月柱', '己丑', '比肩', '己比肩', '癸偏財', '辛食神'),
    node('日柱', '己丑', '日主', '己比肩', '癸偏財', '辛食神'),
    node('時柱', ...hour)
  ];
}

test.each([
  [['戊辰', '劫財', '戊劫財', '乙七殺', '癸偏財'], 'trust', true, /若.*收款.*墊款/],
  [['乙丑', '七殺', '己比肩', '癸偏財', '辛食神'], 'sharing', true, /分錢/],
  [['壬申', '正財', '庚傷官', '壬正財', '戊劫財'], 'support', false, /各有所長/]
])('a change of hour %j distinguishes %s', (hour, kind, risk, details) => {
  const chart = winter(...hour);
  const result = cooperation(chart, structure(chart, '冬'));
  expect(result).toMatchObject({ kind, risk });
  expect(result.text).toMatch(details);
  expect(result.text).not.toMatch(/一定|注定|必然|騙子/);
});

test('a hidden peer alone does not imply a difficult or dishonest partner', () => {
  const chart = [
    node('年柱', '庚午', '偏印', '丁正財', '己正官'),
    node('月柱', '己丑', '正官', '己正官', '癸劫財', '辛正印'),
    node('日柱', '壬午', '日主', '丁正財', '己正官'),
    node('時柱', '庚戌', '偏印', '戊七殺', '辛正印', '丁正財')
  ];
  expect(cooperation(chart, structure(chart, '冬'))).toMatchObject({ kind: 'independent', risk: false });
});

test('a new root for output in the decade changes the annual risk without changing the natal reading', () => {
  const chart = winter('戊辰', '劫財', '戊劫財', '乙七殺', '癸偏財');
  const natal = structure(chart, '冬');
  const incoming = node('流年', '癸卯', '偏財', '乙七殺');
  const cycle = node('大運', '庚申', '傷官', '庚傷官', '壬正財', '戊劫財');
  const read = d => cooperation(chart, natal, {
    incoming, cycle: d, relations: interactions(d ? [...chart, d] : chart, incoming)
  });
  expect(read().kind).toBe('trust');
  expect(read(cycle).kind).toBe('sharing');
  expect(read(cycle).basis).toContain('有本根');
  expect(cooperation(chart, natal).kind).toBe('trust');
  const officer = node('流年', '甲寅', '正官', '甲正官', '丙正印', '戊劫財');
  expect(cooperation(chart, natal, { incoming: officer }).risk).toBe(false);
});
