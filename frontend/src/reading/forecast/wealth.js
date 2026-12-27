// 財星受沖要找出所在的支。只看見劫財、偏財或地支沖，不直接判破財。
const expense = {
  年柱: ['家裏可能臨時有一筆比平常大的開支，例如替長輩分擔搬遷或修繕費，一次就用掉原本幾個月才要花的錢。', '這十年你可能逐漸接手家中較大的開支。長輩的住屋安排一變，你能留下來的積蓄也會跟著變。'],
  月柱: ['你可能要替合作項目先墊一筆比平常大的款項，到了結算時，才發現有些成本要自己吸收。', '合夥方式或團隊分工可能幾度變動。每次拆帳或重新出資，手上能自由動用的錢都容易比預期少。'],
  日柱: ['你可能因搬屋、添置家具或重新分擔家用，多了一筆比平常大的開支。即使收入沒變，能存下來的也可能明顯減少。', '這十年較大的資金變動可能跟住屋或兩個人如何分擔生活費有關。一筆原本各自負擔的費用，可能逐漸變成你固定要付的大筆開支。'],
  時柱: ['你可能為了趕交件、換設備或重做一部分工作，臨時付出一筆超出預算的費用，實際賺到的比報價時估計的少。', '這十年可能有幾次因為轉換工作方向、添置設備或重啟計畫，要把累積下來的收入再投入工作。']
};

const ordinary = {
  比肩: ['你可能跟別人平分一筆本來預計由自己收取的報酬，工作量沒少，個人實收卻比預期低。', '你的收入可能逐步由個人計酬轉成和夥伴分帳。即使整體生意做大，分到你手上的比例也可能縮小。'],
  劫財: ['朋友邀你一起出資或臨時請你代付的情況可能增多。錢先付了，對方卻未必在原定日子還給你。', '這十年金錢往來容易和人情綁在一起。你可能數次替人墊支，或替共同計畫補上別人退出後的缺口。'],
  食神: ['之前做過的一份作品或服務，可能讓同一批人再次付費找你，一次性的酬勞有機會變成幾筆小額收入。', '你可能靠一項熟練的手藝逐年累積熟客。每次收入未必很高，但重複訂單有機會變成穩定的第二份收入。'],
  傷官: ['你可能靠改良做法、重新報價或一個新點子多賺一筆，實際金額容易跟最後採用的版本有關。', '你可能慢慢從按工時計酬，轉為按設計、方案或整個項目收費。每筆報酬變大，入帳的間隔也可能拉長。'],
  偏財: ['你可能在固定收入以外，多收到一筆轉介費、佣金或短期合作的分成。款項容易集中在一兩次結算。', '你可能逐漸有幾個收入來源，當中以轉介、佣金或合作分紅的起伏較大，收入高低更受客戶和檔期影響。'],
  正財: ['一筆拖延已久的款項可能落實，或有原本不定期的報酬改為按月支付，日常收入會較容易預計。', '你的收入可能從零散的短約逐步轉成固定薪酬或長期合約，累積的錢多半來自同一份工作持續的回報。'],
  七殺: ['你可能為了臨時出差、趕工或找人代班，先付一筆比平常高的費用。即使事後能報銷，當月手頭也容易較緊。', '你可能幾次在工作交接期間先付出一大筆成本，等項目完成才收款。收入提高的階段也容易是現金最吃緊的時候。'],
  正官: ['你可能開始領取固定津貼，或有一部分報酬要等考核或審批通過才發放，到帳時間比原先預期晚。', '薪酬變化多半跟職級、合約年期或評核掛鈎。你可能先接下較多責任，到下一輪調薪才反映在收入上。'],
  偏印: ['一項想研究的技術可能令你額外花錢買器材、軟件或資料，這筆開支短期內未必能靠接案賺回。', '你可能幾次花費積蓄轉學新的專長。從開始投入到有人願意付費找你，中間容易有一段收入較少的時間。'],
  正印: ['你可能有一筆課程、考試或資格認證的支出，繳費時間比相應的津貼或薪酬調整早。', '進修或考取資格可能佔去一部分積蓄，回報較容易在轉職或取得正式資格後，逐步反映在固定收入上。']
};

function cashFlow({ incoming, annual, chart, day, hour, month, group, link, context, support }) {
  const { name, branch, tenGod } = incoming;
  const when = annual ? 0 : 1;
  const independent = ['freelance', 'partner'].includes(context.work);
  const topic = group(incoming);
  const isWealth = p => group(p) === '財星';
  const ordered = [day, hour, month, chart[0]];
  const hit = ordered.find(p => link(p) === '沖' && p.fuXing.some(isWealth));
  const result = (text, basis) => ({ title: '財運', text, basis });

  if (hit) {
    const star = hit.fuXing.find(isWealth);
    const text = context.work === 'employee' && ['月柱', '時柱'].includes(hit.name)
      ? '部門安排有變，你可能得先墊付一筆交通或設備費。報銷比平常慢，手頭會緊一點。'
      : expense[hit.name][when];
    return { ...result(text,
      `你的${hit.name[0]}支${hit.branch}藏${star.stem}（${star.tenGod}），與${name}地支${branch}相沖，原先安排好的收支容易變動。`), expense: true };
  }

  // 先找透干和各支本氣，只有餘氣時不把它當成主要收入來源。
  const visible = [hour, month, chart[0]].map(p => ({ ...p, place: p.name[0] + '干' + p.stem }));
  const roots = ordered.map(p => ({ ...p.fuXing[0], place: p.name[0] + '支' + p.branch + '的本氣' }));
  const sources = [...visible, ...roots];
  const money = sources.find(isWealth);
  const output = sources.find(p => group(p) === '食傷');
  const finds = (star, reason) => `你的${star.place}是${star.tenGod}，遇上${name}的${tenGod}，${reason}。`;

  if (context.work === 'employee' && (topic === '比劫' || topic === '食傷')) {
    const team = topic === '比劫';
    const compensation = {
      比肩: '你可能和同事分攤一個業績目標，獎金也按各自完成的部分計算。',
      劫財: '團隊獎金可能按整組成績發放。你做得比別人多，最後分到的卻未必較多。',
      食神: '你可能因為示範技術或培訓新人，多拿一筆津貼。',
      傷官: '你的做法替公司省了時間，這份成果可能換來一次獎金，底薪卻未必同步調整。'
    };
    return result(compensation[tenGod],
      `${name}的${tenGod}牽動${team ? '團隊分配' : '個人表現與回報'}。`);
  }
  if (independent && !annual && topic === '財星') {
    return result(tenGod === '正財' ? '你的收入會更依賴固定客戶續約。收入較易預算，但少了一個長約時，短期內也較難補回。'
      : '幾次大額結算可能佔去全年收入的大半，生意最忙的月份，手頭的現金反而可能最少。',
      `大運透${tenGod}，按你補充的工作方式看結算和現金周轉。`);
  }
  if (topic === '印星' && independent) {
    return result(tenGod === '正印' ? '你可能先付一筆課程或考試費用，未必能馬上靠新資格調高收費。'
      : '一項特別的委託可能要先添置器材，報價若沒有計入這筆成本，實收可能比預計少。',
    `${name}見${tenGod}，先看學習或工具支出與收款的時間差。`);
  }
  if (context.work === 'employee' && tenGod === '偏印') {
    return result('新工作可能要用到額外的軟件或器材，即使可以報銷，也可能需要先自行墊付。',
      `${name}偏印，專門技術與工作工具的開支值得分開看。`);
  }
  if (context.work === 'employee' && tenGod === '七殺') {
    return result('臨時出差或代班可能多了一筆交通費。若報銷要等到月底，當月可用的錢就會少一點。',
      `${name}七殺，突發任務可能帶來額外墊支。`);
  }
  if (independent && topic === '官殺') {
    return result(tenGod === '正官' ? '對方可能加了一道驗收程序，尾款要等正式簽收才會到帳。'
      : '委託方臨時趕工，你可能要自付加急費或額外人手的成本。',
      `${name}${tenGod}，限期和驗收要求牽動收支。`);
  }
  if (topic === '財星' && context.work === 'employee') {
    return result(tenGod === '正財'
      ? '你可能爭取到固定津貼或調薪，原先逐次申請的補貼改為跟薪金一起入帳。'
      : '薪金以外，你可能因一次業績結算多拿獎金。這部分未必每月都有。', `${name}見${tenGod}，以受僱收入看回報。`);
  }
  if (topic === '財星' && support === 'thin') {
    return result('收入機會增多，先花出去的成本也大。若要另外請人趕工，最後留下的錢可能比小額工作還少。',
      `原局日主偏弱，${name}見${tenGod}，承擔成本的壓力同時增加。`);
  }
  if (topic === '比劫' && money) {
    return result(ordinary[tenGod][when], finds(money, '個人收入容易牽涉同伴之間的分配'));
  }
  if ((topic === '財星' && output) || (topic === '食傷' && money)) {
    const resource = topic === '財星' ? output : money;
    const steady = (topic === '財星' ? incoming : money).tenGod === '正財';
    if (annual && tenGod === '傷官') {
      return result(steady
        ? '你可能因為縮短交件時間或改良服務，和長期客戶談成新的收費方式。變化會反映在每次結算的單價上。'
        : '你提出的新方案有機會被客戶單獨買下，帶來一筆合約以外的設計費或額外分成。',
      finds(resource, '傷官生財，額外收入容易來自改良做法和新提案'));
    }
    const recurring = annual
      ? '你曾經做過的作品可能帶來續約或追加訂單。一次性收費的工作有機會變成按月收款。'
      : '你的技術或服務有機會逐步換來一批固定客戶，長期合約可能成為這十年最穩定的一筆收入。';
    if (independent && !annual) {
      return result('收入逐漸由逐次報價，轉成按成果收費。交付時間一改，原先預計的收款月份也會改變。',
        finds(resource, '食傷生財，實收受交付條件影響'));
    }
    const variable = annual
      ? '你可能因一次展示或客戶介紹，多接到一宗金額較大的短期工作。這筆額外收入多半要等交件才入帳。'
      : '你靠專長賺到的錢可能逐漸從固定薪酬轉向項目分成。幾次大額結算容易拉高全年收入，但每月進帳也更不平均。';
    return result(steady ? recurring : variable, finds(resource, '可從食傷生財看作品能否換來報酬'));
  }
  if (topic === '官殺' && money) {
    const urgent = tenGod === '七殺';
    return result(annual
      ? urgent ? '為了趕上新工作的期限，你可能要自付加急費、交通費或臨時找人幫忙的費用，單次開支比平常大。'
        : '你可能接下一份報酬較穩定的工作，同時多了每月固定的通勤或照顧家人的費用。實際結餘未必增加。'
      : '職位提升可能伴隨一連串固定支出，例如搬近工作地點或另請人照顧家人。加薪後，手上能自由動用的錢未必增加。',
    finds(money, `財生${urgent ? '殺' : '官'}，新的責任也容易帶來開支`));
  }
  const source = sources.find(p => p.stem === incoming.stem) || roots[0];
  const theme = {
    比劫: '錢的去向容易受共同承諾影響', 食傷: '收入較受作品能否交付影響',
    財星: '客戶付款和結算方式成為重點', 官殺: '收支較受工作要求和期限影響', 印星: '開支較集中在學習和準備上'
  }[topic];
  return result(ordinary[tenGod][when], finds(source, theme));
}

const settlement = {
  比劫: '款項可能要等同伴先完成結算才到手。',
  官殺: '即使已經完成工作，尾款也容易卡在驗收。',
  印星: '早前花在學習上的成本，這時才開始有回報。',
  食傷: '收款快慢尤其取決於對方何時確認成品。',
  財星: '同時增加的固定成本，可能會吃掉一部分新增收入。'
};

export function wealth(fields) {
  const { partner, cycle, group, turn, topic, incoming, newRoot, source, context, annual, natal } = fields;
  const cash = cashFlow(fields);
  const { tenGod } = incoming;
  const base = cycle ? `${cycle.pillar}大運見${cycle.tenGod}。` : '';
  const revision = turn?.type === 'revisit' && topic === '財星';
  if (revision) {
    cash.text = context.work === 'employee'
      ? '舊有的獎金條件可能要再談。即使業績達標，入帳時間也可能比預期遲。'
      : '客戶可能帶來一筆較大的生意，卻在付款前要求重做。額外工時一多，利潤就會縮水。';
    cash.basis = turn.reason + cash.basis;
  }
  if (turn?.type === 'disrupt' && topic === '財星' && !cash.expense) {
    cash.text = '原先預計能收到的一筆錢可能因改期而延遲，已付的成本卻不能一同押後。';
    cash.basis = turn.reason + base + `${incoming.name}見${tenGod}，收款和開支一起受牽動。`;
  }
  if (partner.risk && context.work !== 'employee' && ['財星', '比劫'].includes(topic)) {
    // 先寫實收與收入的落差。只在有合作訊號時加入具體的分配風險。
    if (topic === '比劫' && !cash.expense) {
      cash.text = (tenGod === '劫財' ? '共同出資時，你可能比原定多付一份。' : '一筆本來獨收的報酬，可能變成兩人平分。') + partner.text;
    } else cash.text += partner.text;
    cash.basis += partner.basis;
  } else if (partner.kind === 'support' && topic === '比劫' && !cash.expense && context.work !== 'employee') {
    cash.text = annual ? tenGod === '比肩'
      ? '你可能與人分攤設備或場地費。雖然收入也要拆分，個人先付的成本反而較低。'
      : '熟人可能替你找到更便宜的供應商，省下的成本卻要和對方分享。'
      : '你逐漸有機會和別人共用設備、人手或客源。每宗工作分到的錢少了，自己要先付的成本也會下降。';
    cash.basis = partner.basis;
  } else if (cycle && !cash.expense && !revision && turn?.type !== 'disrupt') {
    const tie = {
      官殺: { 財星: '若業績要等核實才發放，收入增加可能遲於工作量增加。', 比劫: '團隊若要一起達標，個人完成了也未必馬上收到獎金。' },
      印星: { 財星: '課程或器材的支出容易和原有固定開支撞在同一個月。', 官殺: '有些費用可能要通過考試才獲發還。' },
      食傷: { 比劫: '若和別人共同製作，收款還會受分帳時間影響。', 官殺: '成品要先通過審批，報酬才會落實。' }
    }[topic]?.[group(cycle)];
    let timing = topic === '財星' ? settlement[group(cycle)] : tie;
    if (context.work === 'employee' && ['財星', '食傷'].includes(topic)) {
      timing = '這部分收入往往要等下一次評核後才確定。';
    }
    if (['partner', 'freelance'].includes(context.work) && topic === '官殺') {
      timing = tenGod === '正官' ? '若有分期收款，最後一期可能跨月。' : '交件愈急，這筆開支佔利潤的比例愈高。';
    }
    if (!context.work && tenGod === '正官' && group(cycle) === '財星') {
      timing = '若你要為新職務多付交通費，加薪後能存下的錢可能沒有預期多。';
    }
    if (timing) {
      cash.text += timing;
      cash.basis = base + cash.basis;
    }
  }
  if (topic === '財星' && newRoot && !partner.risk) {
    cash.basis += `${source.place}${source.stem}${source.tenGod}在${newRoot.name}${newRoot.branch}得本根，技術較能轉成收入。`;
  }
  if (!annual && topic === '財星' && !partner.risk && natal.wealth.status === '藏而未透') {
    cash.basis += '原局財星藏而未透，大運才在明干見財。';
  }
  return cash;
}
