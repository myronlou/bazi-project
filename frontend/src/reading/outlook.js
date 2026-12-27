import { instant, periodsOf } from '../timing';
import { family as group } from './structure';
import { dynamics } from './forecast/dynamics';
import { studyForecast } from './forecast/study';
import { element } from './relations';
import { periodFocus, distinguishStep } from './forecast/focus';
import { career } from './forecast/career';
import { wealth } from './forecast/wealth';
import { relationships } from './forecast/relationships';

const meanings = {
  比肩: '自主與同輩合作', 劫財: '競爭與資源分配', 食神: '技藝和作品', 傷官: '表達與改革',
  正財: '穩定收入和固定開支', 偏財: '額外收入和外來機會', 正官: '正式職責與考核',
  七殺: '急務與壓力', 正印: '學習和長輩的支持', 偏印: '獨立研究和專門技術'
};

// 第六章的組合。由外到內，分開大運的長期背景與當年新增的變化。
const shifts = {
  比劫: {
    比肩: '原本一起工作的人可能開始各自負責不同的客戶', 劫財: '合作多年的夥伴也可能成為競爭對手',
    食神: '朋友的引薦可能讓你的作品得到曝光', 傷官: '你提出的新做法容易在同伴之間引起爭論',
    正財: '共同經營的項目可能開始有穩定收入', 偏財: '熟人可能帶來新生意，分帳也成為焦點',
    正官: '原來平級的同事之間可能出現上下級的變化', 七殺: '你和同事可能臨時被調到同一個專案趕工',
    正印: '你可能跟熟悉的夥伴一起進修', 偏印: '朋友的經歷可能讓你開始探索另一條出路'
  },
  食傷: {
    比肩: '原本獨力完成的作品可能有人邀你一起經營', 劫財: '共同作品的署名和報酬分配容易出現爭議',
    食神: '大家可能開始指定找你做同一類工作', 傷官: '你可能靠著改良自己的舊作品打開新的市場',
    正財: '累積的作品有機會換來長期訂單', 偏財: '作品有機會引來新客戶的合作邀請',
    正官: '你的工作方式容易遇到更嚴格的審核', 七殺: '一項突如其來的挑戰可能剛好需要你最熟悉的技術',
    正印: '進修和交件時間容易撞在一起', 偏印: '反覆研究和試做可能令成品比預期遲面世'
  },
  財星: {
    比肩: '原本由你掌管的預算可能改由兩人共同負責', 劫財: '合夥分成可能直接影響你實際收到的報酬',
    食神: '靠技術賺取固定報酬的機會增加', 傷官: '你可能因為改變收費方式而接觸到新客群',
    正財: '工作收入和日常開支都可能逐漸固定下來', 偏財: '你可能同時有幾筆額外進帳和臨時支出',
    正官: '過去的業績可能成為職位調整的依據', 七殺: '業績帶來的責任可能比報酬更快增加',
    正印: '進修時間和眼前的收入容易互相牽制', 偏印: '客戶的特別要求可能促使你重新學一門技術'
  },
  官殺: {
    比肩: '你可能獲得更多獨立決定工作的權限', 劫財: '你可能要跟資歷相近的人競逐一個職位',
    食神: '一次棘手的任務可能讓人看見你的專長', 傷官: '你的新主張容易碰上既有的規定',
    正財: '職責和固定報酬可能一併調整', 偏財: '額外收入可能伴隨更高的工作指標',
    正官: '臨時安排的任務容易變成固定職責', 七殺: '你可能同時面對兩套要求，一邊趕進度，一邊等審批',
    正印: '你可能因為職責增加而獲得受訓的機會', 偏印: '你可能要為一件少見的難題找出自己的處理方法'
  },
  印星: {
    比肩: '你可能離開原本帶領你的人，開始獨當一面', 劫財: '同期受訓的夥伴可能找你一起接案',
    食神: '早前所學有機會首次變成公開的作品', 傷官: '你可能開始質疑以往學到的一套做法',
    正財: '手上的長期合約可能改變原定的學習計畫', 偏財: '你鑽研過的專題可能帶來意外的合作邀約',
    正官: '學歷或專業資格可能讓你獲得正式職位', 七殺: '突發任務可能令你提早結束準備，直接上場',
    正印: '你可能比預期花更長時間準備資格考試', 偏印: '你可能逐漸把時間投入一門較少人熟悉的專業'
  }
};

export function forecast(base, incoming, relations, options) {
  const fields = dynamics(base, incoming, relations, options);
  const { month, day, cycle, main, annual, turn, partner, context } = fields;
  const { pillar, branch, stem, name, tenGod } = incoming;
  const label = pillar + (annual ? '年' : '大運');
  const same = main.tenGod === tenGod;
  const title = same ? `${label}・${tenGod}重見` : `${label}・${tenGod}與${main.tenGod}`;
  const self = `你是${day.stem}${element(day.stem)}日主，`;
  const lead = self + (same
    ? `${stem}和${branch}中本氣${main.stem}同為${tenGod}，${meanings[tenGod]}的影響更突出。`
    : `${stem}是${tenGod}，代表${meanings[tenGod]}。${branch}中本氣${main.stem}是${main.tenGod}，牽動${meanings[main.tenGod]}。`);
  const background = cycle || month;
  const place = cycle ? `${cycle.pillar}大運的天干${cycle.stem}` : `你本命的月干${month.stem}`;
  const pairing = `${place}是${background.tenGod}，遇上${name}的${tenGod}，${shifts[group(background)][tenGod]}。`;
  if (context.work === 'student') return { title, lead, ...studyForecast(fields) };
  const focus = periodFocus(fields);
  const job = context.work;
  const workFocus = {
    employee: { 比肩: '獨立帶項目的機會增加', 劫財: '同事之間容易爭取同一個位置', 正財: '職責和固定報酬一起調整', 偏財: '額外業績可能換來獎金' },
    freelance: { 比肩: '你有機會直接接觸客戶', 劫財: '同行帶來的生意也牽涉分帳', 七殺: '趕工容易吃掉利潤', 正官: '穩定委託伴隨更嚴格的驗收' },
    partner: { 比肩: '兩人開始各自帶隊', 劫財: '分工和收款權容易引起爭議', 七殺: '急件一來，誰負責交付成了關鍵', 正官: '口頭分工變成正式承諾' }
  }[job]?.[tenGod];
  const standard = workFocus || shifts[group(background)][tenGod];
  const headline = (turn?.type === 'emerge' && job === 'employee' ? workFocus : turn?.headline) ||
    (partner.risk && ['比劫', '財星'].includes(group(incoming)) && context.work !== 'employee' ? partner.title : standard);
  return {
    title, lead, focus, headline, pairing: workFocus ? `${place}是${background.tenGod}，遇上${name}的${tenGod}，${workFocus}。` : pairing,
    trigger: turn?.reason,
    applications: [career(fields), wealth(fields), relationships(fields)]
  };
}

function mainPeriod(year, now) {
  if (!year.change) return year;
  const [early, late] = periodsOf(year);
  const boundary = instant(late, 'start');
  // Today always leads with the active segment. For future years, lead with the longer one.
  const later = now >= instant(year, 'start') ? now >= boundary :
    instant(year, 'end') - boundary >= boundary - instant(year, 'start');
  return {
    ...(later ? late : early),
    transition: { start: late.start, early, late, later }
  };
}

export function buildOutlook(result, years, decade, nextDecade, beforeStart) {
  const now = instant(result, 'asOf');
  const thisYear = mainPeriod(years[0], now);
  const nextYear = distinguishStep(thisYear, mainPeriod(years[1], now));
  const highlights = years.flatMap(periodsOf)
    .filter(p => p.cycle?.start === decade.start && p.year > nextYear.year &&
      (p.trigger || p.tenGod === decade.tenGod))
    .slice(0, 2)
    .map(({ year, pillar, headline, start, end }) => ({ year, pillar, headline, start, end }));
  return {
    thisYear, nextYear, beforeSpring: Number(result.asOf.slice(0, 4)) !== thisYear.year,
    decade: { ...decade, beforeStart, highlights }, nextDecade
  };
}
