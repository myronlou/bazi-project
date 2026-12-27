import { family, pillarRoot } from '../structure';
import { element, relativeTo, interactions } from '../relations';
import { cooperation } from '../cooperation';

// One shared event per period. Each topic decides whether the event changes its outcome.
function turningPoint({ chart, cycle, incoming, relations, link, natal }) {
  const [, month, day, hour] = chart;
  const clash = [cycle, hour, month, day, chart[0]].find(p => p && link(p) === '沖');
  const group = relations.find(r => r.formation);
  const cycleLink = cycle && link(cycle);
  const repeats = chart.filter(p => link(p) === '重見');
  const change = (type, headline, reason) => ({ type, headline, reason, source: clash?.name });
  const where = { 大運: '長期計畫', 時柱: '工作分工', 月柱: '合作方式', 日柱: '生活安排', 年柱: '家庭安排' };
  if (clash || group?.formation === '三刑') {
    const event = clash ? where[clash.name] + '容易生變' : '幾方的要求容易撞在一起';
    const evidence = [clash && `${incoming.name}${incoming.branch}沖${clash.name}${clash.branch}`, group?.tags[0]].filter(Boolean);
    return change('disrupt', event + '，原定時間可能要改', evidence.join('，') + '。');
  }
  if (group?.target) {
    const role = relativeTo(element(day.stem), group.target);
    const title = {
      官殺: '接下更多責任前，先確認有多少決定權', 比劫: '若有同伴加入，重新分清工作和決定權',
      食傷: '有機會展示新做法，也可能聽到不同意見', 財星: '幾個機會同時出現時，先比較可用的時間和預算',
      印星: '有人願意教你，也可能因此改變原本的方向'
    }[role];
    return change('gather', title, `${group.tags[0]}，${group.target}對日主屬${role}，先看三支牽動，不假定已合化。`);
  }
  const mixed = relations.find(r => r.mixed && ['月柱', '大運'].includes(r.source));
  if (mixed) {
    return change('join', '合作前先談分工，尤其是誰負責交付',
      mixed.title + '同見' + mixed.branchTags.join('、') + '。合中有牽制，按一件事的兩面來看。');
  }
  if (cycleLink === '合' || cycleLink === '重見') {
    const combined = cycleLink === '合';
    const row = relations.find(r => r.source === '大運');
    const mixed = row.tags.some(t => /相刑|相破/.test(t));
    return change(combined ? 'join' : 'intensify',
      combined ? mixed ? '談合作時，把最後由誰負責說清楚' : '原本各自處理的事，可能變成長期合作'
        : '回看長期計畫，確認還欠哪一步',
      `大運${cycle.pillar}與流年${incoming.pillar}，${row.tags.filter(t => /六合|相刑|相破|重見|自刑|歲運並臨/.test(t)).join('、')}。`);
  }
  const money = family(incoming) === '財星';
  if (repeats.length && (money || repeats.length > 1)) {
    return change('revisit', money ? '機會可能來自舊人，談過的條件卻要重議' : '翻出以前擱下的決定，看看條件有沒有變',
      `${incoming.name}的${incoming.branch}再見於${repeats.map(p => p.name).join('、')}，舊安排容易重現。`);
  }
  if (money && chart.some(p => p.fuXing.some(h => h.stem === incoming.stem)) &&
      !natal.visible.some(p => p.stem === incoming.stem)) {
    return change('emerge', '把未談清的報酬與交付標準寫下來',
      `原局藏而未透的${incoming.stem}${incoming.tenGod}在${incoming.name}透出。`);
  }
  return null;
}

export function dynamics(base, incoming, relations, options) {
  const [, month, day, hour, cycle] = base;
  const chart = base.slice(0, 4);
  const { natal } = options;
  const link = p => relations.find(row => row.source === p.name)?.branchLink;
  const annual = incoming.name === '流年';
  const main = incoming.fuXing[0];
  const topic = family(incoming);
  const background = cycle || month;
  const source = natal.output.open[0];
  // 本根和同類根分開。歲運新增的根不回寫原局。
  const newRoot = source && !natal.hidden.some(s => s.stem === source.stem) &&
    [cycle, incoming].find(p => p?.fuXing.some(s => s.stem === source.stem));
  const gainsRoot = !natal.peers.primary.length && [cycle, incoming].some(p => p && pillarRoot(p, element(day.stem)));
  const support = natal.strength === '偏弱' && !gainsRoot ? 'thin' : newRoot ? 'backed' : 'normal';
  const cycleLinks = cycle ? interactions(chart, cycle) : [];
  const cycleContact = p => cycleLinks.find(row => row.source === p.name)?.branchLink;
  const fields = { cycleContact, chart, month, day, hour, cycle, incoming, relations, main, annual, link, group: family,
    topic, background, source, newRoot, support, ...options };
  return {
    ...fields, turn: turningPoint(fields),
    partner: cooperation(chart, natal, { incoming, cycle, relations })
  };
}

// 大運提供持續的條件。流年才指出這個條件如何影響眼前的事情。
export function cycleEffect({ cycle, topic, main, group, annual, hour, context }) {
  if (!annual) return {
    比劫: '進度容易受你找誰一起做影響。', 食傷: '真正讓人記住你的，多半是能反覆拿出來的成果。',
    財星: '你會愈來愈在意，花下去的時間究竟能換回多少。', 官殺: '分工一變，別人可能直接找你為結果負責。',
    印星: '後來最常用的本事，可能是這段時間重新學回來的。'
  }[group(hour)];
  if (!cycle) return '';
  const fast = group(main) === '官殺';
  const driver = cycle.tenGod;
  const action = {
    比肩: '同一份工作可能有兩個人爭取，最後各自負責一部分。',
    劫財: '最初找你合作的人，後來也可能跟你爭同一個機會。',
    食神: '對方看過你交出的成果，才願意把下一份工作交給你。',
    傷官: '原來的流程可能容不下你的做法，你得親自證明這樣改有用。',
    正財: '對方在意你能否按原定預算，持續交出相同水準的成果。',
    偏財: '原本臨時幫的一次忙，可能引來另一批客戶。',
    正官: '你提出的條件要先通過正式審批才算數。',
    七殺: '對方可能突然縮短期限，逼你提早交出第一版。',
    正印: '熟悉流程的前輩可能是你接手時最重要的支援。',
    偏印: '以前私下鑽研的技術，可能讓你比別人更快找到解決辦法。'
  };
  if (topic === '官殺' && group(cycle) === '財星') {
    if (context.work === 'partner' || context.work === 'freelance') return '原先談妥的費用可能要按新增的工作重算。';
    return driver === '正財' ? '職責擴大後，原本固定的薪酬條件也可能重談。' : '考核很可能直接跟收入或成本目標掛鈎。';
  }
  if (topic === '財星' && group(cycle) === '食傷') {
    return driver === '食神' ? action.食神 : '你能否拿出更省時的做法，會直接影響這次能不能成交。';
  }
  if (fast && driver === '七殺') return '若限期和評核撞在一起，原有責任也未必減少。';
  return action[driver];
}
