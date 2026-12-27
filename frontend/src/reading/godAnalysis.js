import { gods } from './tenGods';
import { element, relativeTo } from './relations';
import { pairMeaning } from './pairs';

const areas = {
  年干: '外在環境、父親或男性長輩', 年支: '家庭環境、母親或女性長輩',
  月干: '手足、朋友與同輩合作', 月支: '內在需要和做事節奏',
  日支: '伴侶與賺錢方式', 時干: '事業、家庭、帶領後輩與人際', 時支: '事業、家庭、照顧後輩與人際'
};

const polarity = stem => '甲丙戊庚壬'.includes(stem) ? '陽' : '陰';

function definition(day, stem, name) {
  const self = element(day);
  const other = element(stem);
  if (day === stem) return `日主${day}為${polarity(day)}${self}。其他位置再見${stem}，五行與陰陽都相同，稱為比肩。日主本人不重複計入。`;
  const relation = {
    比劫: `兩者同屬${self}`, 食傷: `${self}生${other}`, 財星: `${self}剋${other}`,
    官殺: `${other}剋${self}`, 印星: `${other}生${self}`
  }[gods[name].group];
  const parity = polarity(day) === polarity(stem) ? '相同' : '相異';
  return `日主${day}為${polarity(day)}${self}，${stem}為${polarity(stem)}${other}。${relation}，陰陽${parity}，所以${stem}對你是${name}。`;
}

// 日干是十神的參照點。日支藏干和其他三柱均照常列入。
function placements(chart) {
  return chart.flatMap(p => {
    const prefix = p.name[0];
    const visible = p.name === '日柱' ? [] : [{
      name: p.tenGod, place: prefix + '干' + p.stem, area: areas[prefix + '干'], visible: true
    }];
    return [...visible, ...p.fuXing.map((h, i) => ({
      name: h.tenGod, place: prefix + '支' + p.branch + '藏' + h.stem,
      area: areas[prefix + '支'], primary: i === 0, monthly: i === 0 && p.name === '月柱'
    }))];
  });
}

function rootNote(chart, stem, visible, hidden) {
  if (!visible.length && !hidden.length) {
    return '原局未見這顆十神，並不表示缺少相應的能力。可以留意它在歲運出現時，帶來哪些新的情境。';
  }
  const positions = list => list.map(p => p.place).join('、');
  const monthly = hidden.some(h => h.monthly) ? '這是月令本氣，也是理解你內在需要的起點。' : '';
  if (!visible.length) return monthly + `${positions(hidden)}。只見於藏干，較適合從相關場合中的反應來觀察。`;
  const opening = `${positions(visible)}，在天干直接可見。`;
  if (hidden.length) return monthly + opening + `${positions(hidden)}，同一個${stem}在地支也有根。`;
  const similar = chart.filter(p => p.fuXing.some(h => element(h.stem) === element(stem)));
  return opening + (similar.length
    ? `地支雖未藏${stem}，但${similar.map(p => p.name[0] + '支' + p.branch).join('、')}仍有同屬${element(stem)}的根氣。`
    : `四支未見同屬${element(stem)}的根氣，還要看有沒有其他生扶。`);
}

// 用相生、相剋的方向排列兩星。名稱描述配對，是否成格須另看全局。
export function pairLabel(a, b, stems) {
  if (a === b) return a + '重見';
  switch (relativeTo(element(stems[a]), element(stems[b]))) {
    case '比劫': return a + '、' + b + '並見';
    case '印星':
    case '官殺': return pairLabel(b, a, stems);
    case '食傷': return a + '生' + b;
    default:
      if (a === '食神' && b === '七殺') return '食神剋七殺 · 制殺候選';
      if (a === '傷官' && b === '正官') return '傷官見官';
      return a + '剋' + b;
  }
}

export function analyzeGods(chart, outlook, current, tenGodStems) {
  const [year, month, day, hour] = chart;
  const chief = month.fuXing[0];
  // 連續十個年干恰好涵蓋十天干，只借用後端已換算的對照，不把歲運計入原局。
  const stems = tenGodStems || Object.fromEntries(outlook.map(y => [y.tenGod, y.pillar[0]]));
  const places = placements(chart);
  const ordered = [...places.filter(p => p.monthly), ...places.filter(p => p.visible),
    ...places.filter(p => p.primary && !p.monthly), ...places.filter(p => !p.primary && !p.visible)];
  const entries = Object.keys(gods).map(name => {
    const stem = stems[name];
    const found = ordered.filter(p => p.name === name);
    const visible = found.filter(p => p.visible);
    const hidden = found.filter(p => !p.visible);
    const pairs = [];
    if (found.length) {
      const others = new Set();
      for (const p of ordered) {
        if (p === found[0] || others.has(p.name)) continue;
        others.add(p.name);
        pairs.push({
          title: pairLabel(name, p.name, stems),
          basis: `${found[0].place}（${name}）與${p.place}（${p.name}）`,
          text: pairMeaning(name, p.name)
        });
      }
    }
    const timing = [];
    for (const [label, period] of [['當前大運', current], [outlook[0].year + ' 流年', outlook[0]]]) {
      if (!period) continue;
      if (period.tenGod === name) timing.push(label + period.pillar + '的天干');
      if (period.fuXing.some(h => h.tenGod === name)) timing.push(label + period.pillar + '的藏干');
    }
    return {
      name, stem, visible, hidden, found, pairs, timing,
      status: visible.length ? '透干' : hidden.length ? '藏而未透' : '原局未見',
      definition: definition(day.stem, stem, name),
      roots: rootNote(chart, stem, visible, hidden)
    };
  });
  return {
    entries, stems, chief: chief.tenGod,
    headline: `月支${month.branch}的本氣是${chief.stem}，對${day.stem}${element(day.stem)}日主來說是${chief.tenGod}。你內心可能很看重${gods[chief.tenGod].theme}。月干${month.stem}是${month.tenGod}，與同輩相處時，你傾向${gods[month.tenGod].trait}。`,
    outerPair: `年干${year.stem}${year.tenGod}與時干${hour.stem}${hour.tenGod}，從長輩的期待到自己的長遠計畫，都可以留意這組互動。${pairMeaning(year.tenGod, hour.tenGod)}`
  };
}
