import { instant, cycleAt } from '../timing';
import { dayMasters, months } from './portraits';
import { disposition, personalitySummary } from './personality';
import { gods } from './tenGods';
import { pairMeaning } from './pairs';
import { analyzeGods, pairLabel } from './godAnalysis';
import { element, interactions, relationThemes } from './relations';
import { patterns } from './patterns';
import { structure, pillarRoot as rootIn, family as role } from './structure';
import { cooperation } from './cooperation';
import { distinguishStep } from './forecast/focus';
import { everyday } from './everyday';
import { buildOutlook, forecast } from './outlook';

function node(name, { pillar, tenGod, fuXing }) {
  return { name, pillar, tenGod, fuXing, stem: pillar[0], branch: pillar[1] };
}

const join = values => values.join('、');
const star = p => p.stem + p.tenGod;
// 第六章的三神流通。只取明干和各支本氣，列明每一環的出處。
function flowIn(chart) {
  const [, month, day] = chart;
  const sources = chart.filter(p => p !== day).map(p => ({ ...p, place: p.name[0] + '干' }));
  for (const p of chart) {
    sources.push({ ...p.fuXing[0], place: p.name[0] + '支本氣' });
  }
  const paths = [
    [['食傷', '財星', '官殺'], '做出成果之後，也可能接下更多責任。若期限一再收緊，先談清新增工作由誰承接。'],
    [['財星', '官殺', '印星'], '資源能換來承擔責任的機會，責任又帶來學習需要。若只趕著交付，反而容易擠掉必要的準備。'],
    [['官殺', '印星', '比劫'], '外在要求能推動你學習，再把所學變成獨立處理事情的能力。缺少指導時，同樣的要求就容易變成負擔。'],
    [['印星', '比劫', '食傷'], '你吸收的知識，經過自己的整理，能變成別人用得上的成果。若準備一再延長，最好替第一次實作定個日子。'],
    [['比劫', '食傷', '財星'], '同伴帶來的動力可以用來磨練技藝，再靠成果換取回報。若遲遲沒有成品，合作容易只剩資源分配的爭論。']
  ];
  const focus = role(month.fuXing[0]);
  const complete = paths.filter(([groups]) => groups.every(g => sources.some(p => role(p) === g)));
  if (!complete.length) return null;
  const [groups, text] = complete.find(([g]) => g[1] === focus) || complete[0];
  const links = groups.map(g => sources.find(p => role(p) === g));
  const unrooted = links.filter(p => p.place.endsWith('干') && !chart.some(c => rootIn(c, element(p.stem))));
  return {
    title: links.map(p => p.place + star(p)).join(' → '),
    text: text + (unrooted.length ? `其中${join(unrooted.map(star))}未見同類根，這條生扶路徑的力量仍要保留看待。` : '')
  };
}

function wealthPositions(chart) {
  return chart.flatMap(p => [
    ...(p.name !== '日柱' && role(p) === '財星' ? [p.name[0] + '干' + star(p)] : []),
    ...p.fuXing.filter(h => role(h) === '財星').map(h => p.name[0] + '支藏' + star(h))
  ]);
}

function periodReading(base, period, name, options) {
  const { stems } = options;
  const incoming = node(name, period);
  const [, month, day] = base;
  const { tenGod, fuXing, stem, branch } = incoming;
  const main = fuXing[0];
  const partner = base.find(p => p.name === '大運') || month;
  const relations = interactions(base, incoming);
  const candidates = patterns([...base, incoming], options.natal);
  const source = base.filter(p => p.fuXing.some(h => h.stem === stem));
  const alreadyOpen = base.some(p => p.name !== '日柱' && p.stem === stem);
  const newlyRooted = base.filter(p => fuXing.some(h => h.stem === p.stem));
  const rootNotes = [
    source.length && !alreadyOpen && `${join(source.map(p => p.name + p.branch))}原藏的${stem}，在${name}透出，${gods[tenGod].theme}的主題更容易被看見。`,
    newlyRooted.length && `${branch}中所藏的${join([...new Set(newlyRooted.map(p => p.stem))])}，為${join(newlyRooted.map(p => p.name + p.stem))}添了根氣。`
  ].filter(Boolean);
  const support = rootIn(incoming, element(day.stem)) ? '這一支也給日主添了同類根氣。'
    : main.tenGod === tenGod ? '干支本氣呼應，這個主題值得多留意。' : '';
  return {
    ...period,
    theme: gods[tenGod].theme,
    ...forecast(base, incoming, relations, { ...options, candidates }),
    basis: `${name}天干${stem}是${tenGod}，${branch}的本氣${main.stem}是${main.tenGod}，也可從${gods[main.tenGod].theme}來看。${support}`,
    roots: rootNotes.join(''),
    pairTitle: pairLabel(tenGod, partner.tenGod, stems),
    relations, themes: relationThemes(relations), candidates
  };
}

function yearReading(chart, cycles, year, options) {
  const from = instant(year, 'start');
  const active = cycleAt(cycles, from);
  const change = cycles.find(c => instant(c, 'start') > from && instant(c, 'start') < instant(year, 'end'));
  const read = cycle => {
    const base = cycle ? [...chart, node('大運', cycle)] : chart;
    return { ...periodReading(base, year, '流年', options), cycle };
  };
  const first = read(active);
  if (!change) return first;
  const late = read(change);
  const student = options.context.work === 'student';
  if (late.headline === first.headline) {
    // The annual stem is unchanged. Explain what the new cycle contributes.
    const changeOfFocus = student ? {
      比劫: '和同學一起練習，試著輪流帶隊',
      食傷: '把學過的東西做成一份自己的作品',
      財星: '在幾項有興趣的活動之間分配時間',
      官殺: '時間表有變，先看哪項功課最急',
      印星: '遇到卡住的地方，找人帶你做一次'
    } : {
      比劫: '有人加入時，先分清誰可以做決定',
      食傷: '讓別人看看成品，比口頭解釋更容易談下去',
      財星: '新安排可能改變你要先付的費用',
      官殺: '責任有變時，先核對誰要為結果負責',
      印星: '接觸不熟悉的工作時，先找人示範'
    };
    late.headline = changeOfFocus[role(change)];
  }
  if (late.focus.action === first.focus.action) {
    const steps = student ? {
      比劫: '重新分配小組工作，讓每個同學都有機會試一次。',
      食傷: '拿一份舊作品出來，挑一個地方試用新學的技巧。',
      財星: '按新的時間表，選出最想繼續的一項活動。',
      官殺: '核對新的交件日期，把最接近的一項先排進日程。',
      印星: '找一位可以請教的人，帶著自己試過的做法去問。'
    } : {
      比劫: '換了合作方式後，重新確認哪件事由誰拍板。',
      食傷: '用一份新樣本核對大家對成果的期待。',
      財星: '按新安排再算一次可用的時間和實際開支。',
      官殺: '把新舊責任列在一起，確認哪一項已經可以交回去。',
      印星: '把新安排中還不熟悉的一步，先請有經驗的人示範。'
    };
    late.focus.action = steps[role(change)];
  }
  return { ...first, change: late };
}

export function buildReading(result, context = {}) {
  const chart = ['年柱', '月柱', '日柱', '時柱'].map(name => node(name, {
    pillar: result.pillars[name], tenGod: result.shishen[name], fuXing: result.shishenDetail[name].branch
  }));
  const [year, month, day, hour] = chart;
  const [season, term, inner] = months[month.branch];
  const portrait = dayMasters[day.stem];
  const self = day.stem + element(day.stem);
  const partner = day.fuXing[0];
  const family = year.fuXing[0];
  const moneyStars = wealthPositions(chart);
  const cycles = result.daYun;
  const current = cycleAt(cycles, instant(result, 'asOf'));
  const cycle = current || cycles[0];
  const nextCycle = cycles[cycles.indexOf(cycle) + 1];
  const tenGods = analyzeGods(chart, result.outlook, current, result.tenGodStems);
  const support = structure(chart, season);
  const birth = result.birth.date;
  const asOfDate = result.asOf.slice(0, 10);
  const age = Number(asOfDate.slice(0, 4)) - Number(birth.slice(0, 4)) - Number(asOfDate.slice(5) < birth.slice(5));
  const child = age < 18;
  const options = { natal: support, stems: tenGods.stems, context: child ? { work: 'student' } : context };
  const personality = personalitySummary(chart, season, support, options.context);
  const teamwork = cooperation(chart, support);
  const relations = interactions(chart);
  const candidates = patterns(chart, support);
  const decade = periodReading(chart, cycle, '大運', options);
  const nextDecade = nextCycle && distinguishStep(decade, periodReading(chart, nextCycle, '大運', options));
  const years = result.outlook.map(y => yearReading(chart, cycles, y, options));
  return {
    self, season, term, inner, month: month.branch, image: portrait.image,
    ...personality, everyday: everyday(chart, personality, teamwork, options.context),
    child, context: options.context,
    cooperation: teamwork,
    example: disposition[day.stem][month.branch], outer: portrait[season],
    life: [
      { title: '成長與家庭', basis: `年干${star(year)}・年支${year.branch}藏${star(family)}`,
        text: `面對長輩和外界的期待，你可能會${gods[year.tenGod].trait}。回到家裏，${gods[family.tenGod].theme}也可能是你熟悉的相處方式。` },
      { title: '朋友與合作', basis: '月干' + star(month),
        text: `與同輩相處時，你傾向${gods[month.tenGod].trait}。${pairMeaning(month.tenGod, month.fuXing[0].tenGod)}` },
      { title: '感情與相處', basis: `日支${day.branch}・本氣${star(partner)}`, text: gods[partner.tenGod].love },
      { title: '收入與資源', basis: `日支本氣${star(partner)}・${join(moneyStars) || '原局未見財星'}`,
        text: gods[partner.tenGod].money + (moneyStars.length ? '' : '財星未現，仍可從日支觀察你怎樣運用資源。') },
      { title: '事業與長遠發展', basis: '時干' + star(hour), text: gods[hour.tenGod].work },
      { title: '照顧與傳承', basis: `時支${hour.branch}・本氣${star(hour.fuXing[0])}`,
        text: `帶領後輩或分擔家務時，你可能會${gods[hour.fuXing[0].tenGod].trait}。${pairMeaning(hour.tenGod, hour.fuXing[0].tenGod)}` }
    ],
    support,
    tenGods, synthesis: flowIn(chart),
    relations, themes: relationThemes(relations), candidates,
    beforeStart: !current, decade, nextDecade, years,
    outlook: buildOutlook(result, years, decade, nextDecade, !current)
  };
}
