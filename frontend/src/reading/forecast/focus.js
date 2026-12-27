// The three short lines interpret one situation. The detail below shows which
// placement, period or condition changed it, including evidence against it.
const themes = {
  比肩: ['你有機會獨立負責一部分工作。', '職責重疊時，別人可能替你答應做不到的事。', '先分清哪些承諾要兩人一起確認。'],
  劫財: ['有人願意介紹人手，原本做不完的事有機會接下來。', '大家都想帶頭，最後卻可能沒人願意收尾。', '把每項工作的負責人和交接日期寫下來。'],
  食神: ['一項做得熟的本事可能讓人再次找上你。', '重複的要求一多，就容易沒時間改進。', '把最常示範的步驟整理成一份可重用的樣本。'],
  傷官: ['你提出的改動可能省下整組人的時間。', '若一下子推翻原有做法，最需要配合的人反而可能反對。', '挑一個最耗時的步驟，先試一次給對方看。'],
  偏財: ['一次臨時幫忙可能帶來原來接觸不到的機會。', '幾件事同時起步，前期開支可能集中在一起。', '逐項核對要先付多少和何時才會有回報。'],
  正財: ['原本按次安排的工作有機會變成固定合作。', '固定回報也可能綁住更多時間。', '續約時把每次額外花的時間也算進去。'],
  七殺: ['處理突發難題的能力容易被看見。', '急件一多，原來的期限卻未必跟著延後。', '接手前先問哪件舊工作可以順延。'],
  正官: ['你一直代人處理的事有機會變成正式職責。', '責任可能比權限更早交到你手上。', '確認由誰驗收，以及你能自行決定哪些事。'],
  偏印: ['一個少見的難題可能讓你的專長派上用場。', '研究得愈深，愈容易遲遲交不出第一版。', '先定一個可以拿來試用的小成果。'],
  正印: ['累積的經驗可能換來進修或帶新人的機會。', '準備時間可能擠掉原本可以實作的時間。', '選一項剛學會的方法，在手上的事試一次。']
};

// A longer period calls for a repeatable habit. An annual step deals with one decision.
const habits = {
  比肩: '每次分工後，約一個日子一起看成果，期間各自作主。',
  劫財: '每次有人加入或退出，重新確認各人要做的事和能分到的回報。',
  食神: '把別人一再找你幫忙的做法記下來，慢慢整理成能教人的方法。',
  傷官: '每改一次做法，留下前後的例子，讓人看得出改善了甚麼。',
  偏財: '每隔一段時間算一次，哪類額外工作扣掉成本後仍值得做。',
  正財: '定期把實際花的時間和收入放在一起看，再決定哪些承諾值得延續。',
  七殺: '把反覆出現的急事記下來，為最常見的一項安排後備人手。',
  正官: '每次職責改變，重新核對你可以決定的事和需要別人批准的事。',
  偏印: '學一項新技巧，就找一個實際問題試用，保留有用的例子。',
  正印: '定期回看學過的東西，選一項教給剛開始的人。'
};

export function periodFocus(fields) {
  const { incoming, annual, context, topic, hour, day, main, group,
    cycle, turn, link, partner, candidates, support } = fields;
  const { tenGod, name, branch } = incoming;
  const summarize = ([opportunity, caution, step], basis, longStep) => ({
    opportunity, caution, action: annual ? step : longStep || habits[tenGod], basis
  });
  const independent = ['partner', 'freelance'].includes(context.work);
  const officer = candidates.find(c => c.title === '財生官殺' && c.path.endsWith(tenGod));
  const division = candidates.find(c => c.title === '劫財剋偏財');
  const location = annual && cycle ? cycle.pillar + '大運的' + cycle.tenGod :
    '時干' + hour.stem + hour.tenGod;
  const basis = location + '遇' + name + incoming.stem + tenGod + '，' + branch + '以' + main.tenGod + '為本氣。';
  const scenario = context.work === 'employee' && tenGod === '正財'
    ? ['額外工作有機會納入正式職責。', '新增的工作未必即時反映在薪酬。', '下次評核前記下新增的工作和所需時間。']
    : themes[tenGod];
  if (partner.risk && context.work !== 'employee' && ['比劫', '財星'].includes(topic)) {
    const pay = tenGod === '正財' ? '長期訂單可能讓收入穩定下來。'
      : group(hour) === '食傷' ? '你靠手藝交出成品，熟人有機會替你帶來下一批客戶。' : '同伴可能帶來客戶，讓你接下原本做不來的生意。';
    return summarize([pay, partner.kind === 'trust' ? '若你先墊款、對方獨自收款，沒有共同紀錄就難以核對實收。'
      : '若分帳前沒有扣回墊款，工作增加也未必有更多收入。', partner.action],
    [division?.path, partner.basis].filter(Boolean).join('。'), {
      偏財: '每接一宗新生意，先用實際報價算一遍，扣回墊款後再分帳。',
      正財: '長期合作前約好每月對帳的日子，讓雙方都能查到收款紀錄。',
      比肩: '每次分工有變，重新寫清楚誰負責收款、誰核對開支。',
      劫財: '每次替人墊支都保留共同紀錄，寫明哪天結清。'
    }[tenGod]);
  }
  if (turn?.type === 'disrupt') {
    const who = { 時柱: '交付時間', 月柱: '原定的分工', 年柱: '家人的時間安排', 日柱: '日常作息', 大運: '原有的長期安排' }[turn.source];
    return summarize([scenario[0], (who || '幾方原有的約定') + '可能改變，連帶影響你已答應的事。',
      {
        時柱: '把最易受延誤的工序提前試一次。', 月柱: '問清楚誰可以在有人臨時缺席時補上。',
        年柱: '把家人需要你在場的日子先留出來。', 日柱: '先和受影響的人約定一個後備日期。',
        大運: '找出原計畫中最早需要重新確認的日期。'
      }[turn.source] || scenario[2]], turn.reason + basis);
  }
  if (officer) {
    const formal = tenGod === '正官';
    return summarize([formal ? independent ? '零散委託有機會變成長約。' : '過去的業績可能換來更正式的職責。'
      : '一件有期限的難題，可能讓人看見你的本事。',
    formal ? '驗收或考核多了一關，報酬可能晚於責任落實。' : '為了趕期限，可能要先付一筆平常不會有的額外費用。',
    formal ? '把新增的職責、驗收條件和報酬生效日期放在一起核對。' : context.work === 'employee' ? '先確認額外交通費的報銷方式和時間。' : '先分清哪筆加急費由你承擔，哪筆可以取回。'],
    officer.path + '。' + officer.meaning);
  }
  if (link(day) === '合' && (!annual || context.relationship)) {
    return summarize([context.relationship === 'single' ? '常見面的熟人可能主動約你單獨見面。' : '原本各自安排的事，可能有人願意和你一起承擔。',
      group(main) === '比劫' ? '兩邊都想保留決定權，涉及共同開支時容易談不攏。' : '雙方都以為已有默契，到了要定日期才發現想法不同。',
      context.relationship === 'single' ? '留意對方是否也會主動安排下一次見面。' : '約定一件雙方都能做到的事，說清楚由誰跟進。'],
    name + branch + '與日支' + day.branch + '相合，日支同看親密關係與資源。' + basis,
    context.relationship === 'single' ? '多留意相處一段時間後，彼此是否仍願意為見面留出時間。' :
      '每次生活安排有變，都重新商量各自能分擔多少。');
  }
  const [opportunity, risk, step] = scenario;
  const thin = support === 'thin' && ['官殺', '財星'].includes(topic);
  const caution = thin ? '人手不足時，多接一件事就可能耽誤原有承諾。' : risk;
  const action = thin ? '先找出哪一步有人可以接手，再答應期限。' : step;
  return summarize([opportunity, caution, action], basis + (thin ? '原局偏弱，當期未添同類根。' : ''));
}

// Adjacent periods can have the same trigger. Keep the shared caution but
// give the second period its own action based on its actual incoming stem.
export function distinguishStep(first, second) {
  if (!second || first.focus.action !== second.focus.action) return second;
  const action = themes[second.tenGod][2];
  return { ...second, focus: { ...second.focus, action } };
}
