import { element, elements, relativeTo, seasonalElement } from './relations';
import { gods } from './tenGods';

export const family = p => gods[p.tenGod].group;
export const pillarRoot = (p, e) => p.fuXing.some(h => element(h.stem) === e);
const support = g => g === '比劫' || g === '印星';
const star = s => s.place + s.stem + s.tenGod;

// 日主是比較的基準。支中餘氣能提供根氣，但不能當作透干或本氣。
export function structure(chart, season) {
  const [, month, day] = chart;
  const self = element(day.stem);
  const visible = chart.filter(p => p !== day).map(p => ({
    ...p, place: p.name[0] + '干', rooted: chart.some(q => pillarRoot(q, element(p.stem)))
  }));
  const hidden = chart.flatMap(p => p.fuXing.map((h, index) => ({
    ...h, place: p.name[0] + '支' + p.branch + (index ? '藏' : '本氣'), primary: index === 0
  })));
  const roles = {};
  for (const e of elements) {
    const group = relativeTo(self, e);
    const open = visible.filter(p => family(p) === group);
    const roots = hidden.filter(p => family(p) === group);
    const primary = roots.filter(h => h.primary);
    roles[group] = {
      element: e, open, roots, primary,
      active: Boolean(open.length || primary.length),
      grounded: Boolean(primary.length || (open.length && roots.length)),
      status: open.length ? '透干' : roots.length ? '藏而未透' : '原局未見',
      source: open[0] || primary[0] || roots[0]
    };
  }
  const peers = roles.比劫;
  const study = roles.印星;
  const wealth = roles.財星;
  const output = roles.食傷;
  const duty = roles.官殺;
  const chief = month.fuXing[0];
  const chiefGroup = family(chief);
  const aid = visible.filter(p => support(family(p)));
  const supported = support(chiefGroup);
  const exposed = visible.some(p => p.stem === chief.stem);
  const mainRoot = peers.primary.length > 0;
  const rooted = peers.roots.length > 0;
  const seasonAgrees = support(relativeTo(self, seasonalElement[season])) === supported;
  // 季末土月、得令無根、失令有助等情況保留兩個方向，不把柱數換成分數。
  const rootedAid = aid.some(p => p.rooted);
  const strong = seasonAgrees && supported && ((mainRoot && aid.length > 0) || (rooted && rootedAid && study.grounded));
  const weak = seasonAgrees && !supported && !mainRoot && !rootedAid && !study.grounded &&
    (!rooted || (!aid.length && duty.grounded && wealth.active));
  const strength = strong ? '偏旺' : weak ? '偏弱' : '未定';
  const roots = mainRoot ? '地支有本氣根' : rooted ? '地支有同類藏根' : '地支未見同類根';
  const backing = aid.length ? aid.map(star).join('、') + '生扶日主' : '明干未見印比相助';
  const approach = `月令${month.branch}的${chief.stem}${chief.tenGod}${supported ? '生扶日主' : '使日主有所耗洩或受制'}，${roots}，${backing}。` +
    (strength === '未定' ? '幾項條件未能一致判斷強弱，以下保留兩種可能。' : `日主可先按${strength}看。`);
  const favorable = [...peers.roots, ...study.roots].map(star);
  const pressure = [...output.primary, ...wealth.primary, ...duty.primary,
    ...visible.filter(p => !support(family(p)))].map(star);
  const contrast = (favorable.length ? '生扶可見於' + favorable.join('、') : '四支未見印比根氣') +
    (pressure.length ? '。耗洩或制約見於' + pressure.join('、') : '。明干與地支本氣未見食傷、財或官殺') + '。';
  const check = {
    比肩: '同輩能幫身，也可能令分工重疊。還要看食傷或官殺能否疏導。',
    劫財: '要分清共同承擔和競爭資源，再看官殺是否能約束比劫。',
    食神: '先看能否持續輸出、有沒有財承接，偏印太重則會制食。',
    傷官: '有財承接或印調節時，才較容易將質疑化為改進。',
    正官: '要看官星是否有根、是否另見七殺，還要查傷官有沒有制約。',
    七殺: '先查印能否承接、食神能否制殺。兩條路也可能互相牽制。',
    正印: '先看日主需不需要支援，再查財星是否制印或印重妨礙實作。',
    偏印: '要分辨專門知識能否助身，還是準備過多而制食。',
    正財: '先看日主有沒有根氣承擔，再辨比劫是幫忙還是分走回報。',
    偏財: '要看機會是否有根氣承接，財生殺時能否應付新增要求。'
  }[chief.tenGod];
  const pattern = month.branch + '月本氣為' + chief.stem + chief.tenGod +
    (exposed ? '，另見透干。' : '，年、月、時干未透此字。') + check + '單看月令不足以定格。';
  const path = {
    比劫: '有食傷時，同伴之間的競爭可以轉成共同成果。財星單獨受制時，分配容易有爭議。',
    財星: '有根或印比相助時較能承擔收入帶來的責任。若財再生官殺，成本和壓力也會增加。',
    官殺: '印星可把要求轉為學習，食傷可用技術處理難題。兩條路會互相牽制，不能同時認定成格。',
    印星: '支援不足時，印星有利吸收和準備。已有足夠支援時，印重反而可能拖慢實作。',
    食傷: '日主有根，產出才較能持續。有財承接時，成果較容易換來報酬。印重時，準備可能擠掉實作。'
  }[chiefGroup];
  const lift = `${study.element}印星、${self}比劫可補足支援，財官過重則增加負擔`;
  const release = `${output.element}食傷可讓能力有出口，${wealth.element}財星可承接成果，印比再增則可能阻滯發揮`;
  const balance = strong ? release + '。' : weak ? lift + '。'
    : `若支援不足，${lift}。若根氣足，${release}。`;
  const climateElement = season === '冬' || season === '春' ? '火' : '水';
  const climateRole = roles[relativeTo(self, climateElement)];
  const climate = { 春: '初春仍涼時看火能否暖局', 夏: '夏熱時看水能否調節燥熱', 秋: '秋燥時看水能否潤燥', 冬: '冬寒時看火能否暖局' }[season] +
    `。${climateElement === self ? '日主本身屬' + self : climateRole.status === '原局未見' ? '原局未見' + climateElement : climateElement + climateRole.status}，調候所需與扶抑取用分開判斷。`;
  const route = duty.active && output.active && study.active
    ? (output.grounded && !study.grounded ? '技藝' : study.grounded && !output.grounded ? '研習' : '兩者並見')
    : null;
  return {
    roles, peers, study, wealth, output, duty, chief, chiefGroup, strength, approach, route,
    focus: `${month.branch}月以${chief.stem}${chief.tenGod}為本氣，${exposed ? '亦見於其他天干' : '未另透於年、月、時干'}。${path}`,
    balance, climate, visible, hidden, contrast, pattern,
    basis: [star({ ...chief, place: '月令' + month.branch + '藏' }), ...visible.map(star), star(hidden.find(h => h.place.startsWith('日支')))].join('、'),
    positions: Object.entries(roles).map(([role, r]) => ({
      element: r.element, role, status: r.status,
      visible: chart.filter(p => element(p.stem) === r.element).map(p => p.name[0] + p.stem).join('、'),
      hidden: r.roots.map(h => h.place + h.stem).join('、')
    }))
  };
}
