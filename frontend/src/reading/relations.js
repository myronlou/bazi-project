import { element, elements } from '../fiveElements';
export { element, elements };

// 第七至九章。每一對只記一次，保留同時存在的關係與原來的藏干。
export function relativeTo(day, other) {
  const offset = (elements.indexOf(other) - elements.indexOf(day) + 5) % 5;
  return ['比劫', '食傷', '財星', '官殺', '印星'][offset];
}

export const seasonalElement = { 春: '木', 夏: '火', 秋: '金', 冬: '水' };
const stemUnions = { 甲己: '土', 乙庚: '金', 丙辛: '水', 丁壬: '木', 戊癸: '火' };
const stemClashes = {
  甲庚: '長遠計畫要配合眼前的取捨', 乙辛: '變通的做法遇上嚴格的標準',
  丙壬: '一面想趕快行動，一面又想看清全局', 丁癸: '眼前的感受和反覆推敲的結果可能不同'
};
const unions = { 子丑: '土', 寅亥: '木', 卯戌: '火', 辰酉: '金', 巳申: '水', 午未: '土' };
const clashes = {
  子午: '快慢節奏需要協調', 丑未: '舊有安排和新需要之間要作取捨', 寅申: '想拓展的方向遇上現實限制',
  卯酉: '靈活協調和精確標準之間有拉扯', 辰戌: '原有分工和責任可能需要重整', 巳亥: '想往前走，也想停下來重新考慮'
};
const harms = {
  子未: '彼此的步調和安排未必一致', 丑午: '求穩和求快的想法容易錯開', 寅巳: '對如何起步可能有不同看法',
  卯辰: '計畫的規模和能承擔的責任需要配合', 申亥: '共用資源的界線需要說清', 酉戌: '細節要求可能超過實際能負擔的程度'
};
const breaks = ['子酉', '卯午', '辰丑', '未戌', '寅亥', '巳申'];
const punishments = ['子卯', '寅巳', '巳申', '申寅', '丑戌', '戌未', '未丑'];
const repetitions = { 辰: '事情容易積著反覆考慮', 午: '留意自己是否催得太急', 酉: '留意是否反覆檢查同一個細節', 亥: '想法可能繞回原點' };
const trines = { 亥卯未: '木', 寅午戌: '火', 巳酉丑: '金', 申子辰: '水' };
const seasons = { 寅卯辰: '木', 巳午未: '火', 申酉戌: '金', 亥子丑: '水' };

const areas = {
  年柱: '成長環境與長輩的期待', 月柱: '內在節奏與同輩相處', 日柱: '親密關係與資源分配',
  時柱: '家庭分工與長期計畫', 大運: '這十年的安排', 流年: '這一年的選擇'
};

function match(table, a, b) {
  return Object.keys(table).find(key => key === a + b || key === b + a);
}

function stemLink(a, b) {
  const first = element(a);
  const second = element(b);
  switch (relativeTo(first, second)) {
    case '食傷': return a + '生' + b;
    case '財星': return a + '剋' + b;
    case '官殺': return b + '剋' + a;
    case '印星': return b + '生' + a;
    default: return a === b ? '天干同為' + a : a + b + '同屬' + first;
  }
}

function unionConditions(target, all, involved, isStem = false) {
  const family = relativeTo(element(all[2].stem), target);
  const month = all[1];
  const monthly = element(month.fuXing[0].stem) === target;
  const roots = all.filter(p => p.fuXing.some(h => element(h.stem) === target));
  const open = all.filter(p => element(p.stem) === target);
  const rivals = [];
  const collisions = new Set();
  for (const p of all.filter(p => !involved.includes(p))) {
    for (const q of involved) {
      // A third visible partner competes for a stem. An opposing stem only clashes.
      if (isStem && match(stemUnions, p.stem, q.stem)) rivals.push(p.name + p.stem);
      const clash = isStem ? match(stemClashes, p.stem, q.stem) : match(clashes, p.branch, q.branch);
      if (clash) collisions.add(clash + '沖');
    }
  }
  const label = (nodes, key) => nodes.map(p => p.name + p[key]).join('、');
  const support = [
    monthly && '得月令本氣支持',
    open.length && label(open, 'stem') + '明見' + target,
    roots.length && label(roots, 'branch') + '藏' + target
  ].filter(Boolean);
  const resistance = isStem && involved.filter(p => element(p.stem) !== target &&
    all.some(q => q.fuXing[0].stem === p.stem));
  const blockers = [
    !monthly && month.branch + '月本氣屬' + element(month.fuXing[0].stem) + '，化神未得月令',
    !open.length && target + '未透干',
    !roots.length && target + '無根',
    resistance?.length && label(resistance, 'stem') + '另有本氣根',
    rivals.length && rivals.join('、') + '也可配合，另有爭合候選',
    ...collisions
  ].filter(Boolean);
  const text = `若向${target}發展，對日主屬${family}。` +
    (support.length ? support.join('，') + '。' : '') +
    (blockers.length ? blockers.join('，') + '。' : '仍要核對原有根氣與制約。') +
    '保留原干支，只論牽引，未定合化。';
  return { target, support, blockers, rivals, text };
}

function fullGroups(all, added) {
  const groups = [];
  const present = (nodes, key) => [...key].every(char => nodes.some(p => p.branch === char));
  for (const [type, table] of [['三合', trines], ['三會', seasons], ['三刑', { 寅巳申: '', 丑戌未: '' }]]) {
    for (const [key, target] of Object.entries(table)) {
      if (!present(all, key) || (added && present(all.slice(0, -1), key))) continue;
      const involved = all.filter(p => key.includes(p.branch));
      const condition = target && unionConditions(target, all, involved);
      groups.push({
        formation: type, target, conditions: condition ? [condition] : [],
        title: involved.map(p => p.name + p.branch).join('、'),
        tags: [key + type + target + (target ? '局候選' : '')],
        text: (added ? `${added.name}補上${added.branch}，三支齊見。` : '') +
          (target ? condition.text : '三支互有牽制，先確認幾方的要求能否同時滿足。')
      });
    }
  }
  return groups;
}

function compare(a, b, all) {
  const stemUnion = match(stemUnions, a.stem, b.stem);
  const stemClash = match(stemClashes, a.stem, b.stem);
  const branchUnion = match(unions, a.branch, b.branch);
  const branchClash = match(clashes, a.branch, b.branch);
  const harm = match(harms, a.branch, b.branch);
  const pair = a.branch + b.branch;
  const reverse = b.branch + a.branch;
  const broken = breaks.find(key => key === pair || key === reverse);
  const penalty = punishments.find(key => key === pair || key === reverse);
  const repeated = a.branch === b.branch;
  const self = repeated && repetitions[a.branch];
  const link = stemLink(a.stem, b.stem);
  const tags = [];
  const notes = [];

  const wholePillar = a.pillar === b.pillar;
  if (wholePillar) {
    tags.push(a.name === '大運' && b.name === '流年' ? '歲運並臨' : '天同地同・伏吟');
    notes.push('干支一同重現，值得回看同一個課題是否又出現');
  }
  if (stemUnion) tags.push(stemUnion + '合' + stemUnions[stemUnion] + '候選');
  if (stemClash) tags.push(stemClash + '沖');
  const branchStart = tags.length;
  if (branchClash) {
    tags.push(branchClash + '沖');
    notes.push(clashes[branchClash]);
  }
  if (branchUnion) {
    tags.push(branchUnion + '六合');
    notes.push(broken ? '有合作的牽引，也有細節要磨合' : '兩邊容易互相牽動，適合先談共同需要');
  }
  if (repeated) {
    tags.push(pair + (self ? '自刑候選' : '重見'));
    notes.push(self || '同一地支的需要再次浮現');
  }
  if (penalty) {
    tags.push(penalty + '相刑');
    if (!branchUnion && !branchClash) notes.push('彼此的做法容易互相牽制');
  }
  if (harm) {
    tags.push(harm + '相害');
    notes.push(harms[harm]);
  }
  if (broken) {
    tags.push(broken + '相破');
    if (!branchUnion) notes.push('原來的默契值得再確認');
  }

  if (!repeated) {
    for (const [key, target] of Object.entries(trines)) {
      if (!key.includes(a.branch) || !key.includes(b.branch)) continue;
      const missing = [...key].find(c => !all.some(p => p.branch === c));
      if (!missing) continue;
      const two = key.replace(missing, '');
      tags.push(missing === key[1] ? two + '拱' + target : two + '半合' + target);
      notes.push(`還欠${missing}才齊${key}三合，先留意${target}所代表的${relativeTo(element(all[2].stem), target)}`);
    }
  }

  const branchTags = tags.slice(branchStart);
  const stemTags = tags.slice(wholePillar ? 1 : 0, branchStart);
  const wholeStem = a.stem === b.stem ? '天同' : stemUnion ? '天合' : link.includes('剋') ? '天克' : '';
  if (wholeStem && branchClash) tags.push(wholeStem + '地沖');
  if (wholeStem && branchUnion) tags.push(wholeStem + '地合');
  if ((penalty || self) && wholeStem) tags.push((stemClash ? '天沖' : wholeStem) + '地刑');
  if (stemClash) notes.push(stemClashes[stemClash]);
  if (!notes.length && stemUnion) notes.push('兩個角色彼此吸引，也可能使各自的選擇受限');
  const text = notes.length ? notes.join('，') + '。' : '';
  const stemCondition = stemUnion && unionConditions(stemUnions[stemUnion], all, [a, b], true);
  const branchCondition = branchUnion && unionConditions(unions[branchUnion], all, [a, b]);
  const conditions = [stemCondition, branchCondition].filter(Boolean);
  const unionsText = conditions.map(c => c.text).join('');
  const focus = b.name === '大運' || b.name === '流年' ? areas[a.name] : areas[a.name] + '、' + areas[b.name];
  const branchLinks = [
    branchClash && '沖', branchUnion && '合', repeated && '重見', harm && '害',
    (penalty || self) && '刑', broken && '破'
  ].filter(Boolean);
  return {
    source: a.name, other: b.name, stemTags, branchTags, conditions, wholePillar,
    stemCondition, branchCondition, branchLinks, branchLink: branchLinks[0] || null,
    mixed: Boolean(branchUnion && (penalty || broken || harm)),
    title: `${a.name}${a.pillar}與${b.name}${b.pillar}`,
    tags: [...tags, link],
    text: notes.length ? `從${focus}來看，${text}${unionsText}` : '',
    // 整柱重見、沖合、其餘支干訊號、一般生剋。只影響列示順序。
    order: a.pillar === b.pillar ? 0 : branchClash || branchUnion ? 1 : tags.length ? 2 : 3
  };
}

export function interactions(base, added) {
  const all = added ? [...base, added] : base;
  const pairs = added ? base.map(p => compare(p, added, all))
    : base.flatMap((p, i) => base.slice(i + 1).map(q => compare(p, q, all)));
  return [...fullGroups(all, added), ...pairs.sort((a, b) => a.order - b.order)];
}

// The detail view keeps every edge. The summary mentions a shared theme once,
// including all of its locations and simultaneous 刑、破 or competing stems.
export function relationThemes(rows) {
  const themes = new Map();
  function add(kind, tags, row, condition) {
    if (!tags.length) return;
    const key = kind + tags.join('、');
    if (!themes.has(key)) themes.set(key, {
      kind, title: tags.join('、'), places: [], conditions: condition ? [condition] : []
    });
    const theme = themes.get(key);
    for (const name of [row.source, row.other]) {
      if (!theme.places.includes(name)) theme.places.push(name);
    }
  }
  for (const row of rows) {
    if (row.formation) {
      themes.set(row.tags[0], { kind: row.formation, title: row.tags[0], places: [row.title], conditions: row.conditions });
      continue;
    }
    if (row.wholePillar) add('整柱', [row.tags[0]], row);
    add('天干', row.stemTags, row, row.stemCondition);
    add('地支', row.branchTags, row, row.branchCondition);
  }
  return [...themes.values()];
}
