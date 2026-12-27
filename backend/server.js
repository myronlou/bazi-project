const express = require('express');
const cors = require('cors');
const LunarCalendar = require('lunar-calendar');
const { Solar, LunarYear } = require('lunar-javascript');
const moment = require('moment-timezone');

const app = express();
app.use(cors());
app.use(express.json());

// ========== 1) 八字常數 ==========
const TIANGAN = ['甲','乙','丙','丁','戊','己','庚','辛','壬','癸'];
const DIZHI = ['子','丑','寅','卯','辰','巳','午','未','申','酉','戌','亥'];

// 建立六十甲子陣列
const JIAZI_60 = [];
for (let i = 0; i < 60; i++) {
  const stem = TIANGAN[i % 10];
  const branch = DIZHI[i % 12];
  JIAZI_60.push(stem + branch);
}

// 地支藏干
const branchHiddenStems = {
  '子': ['癸'],
  '丑': ['己','癸','辛'],
  '寅': ['甲','丙','戊'],
  '卯': ['乙'],
  '辰': ['戊','乙','癸'],
  '巳': ['丙','戊','庚'],
  '午': ['丁','己'],
  '未': ['己','丁','乙'],
  '申': ['庚','壬','戊'],
  '酉': ['辛'],
  '戌': ['戊','辛','丁'],
  '亥': ['壬','甲']
};

// 天干資訊
const stemInfo = {
  '甲': { element: 'wood',  yin: false },
  '乙': { element: 'wood',  yin: true  },
  '丙': { element: 'fire',  yin: false },
  '丁': { element: 'fire',  yin: true  },
  '戊': { element: 'earth', yin: false },
  '己': { element: 'earth', yin: true  },
  '庚': { element: 'metal', yin: false },
  '辛': { element: 'metal', yin: true  },
  '壬': { element: 'water', yin: false },
  '癸': { element: 'water', yin: true  }
};

// 五行生剋關係
const outputs = {
  wood: 'fire',
  fire: 'earth',
  earth: 'metal',
  metal: 'water',
  water: 'wood'
};
const resources = {
  wood: 'water',
  fire: 'wood',
  earth: 'fire',
  metal: 'earth',
  water: 'metal'
};
const wealth = {
  wood: 'earth',
  fire: 'metal',
  earth: 'water',
  metal: 'wood',
  water: 'fire'
};
const officer = {
  wood: 'metal',
  fire: 'water',
  earth: 'wood',
  metal: 'fire',
  water: 'earth'
};

/** 2) 計算十神 */
function calculateTenGod(dayStem, otherStem) {
  const dm = stemInfo[dayStem];
  const ot = stemInfo[otherStem];
  if (!dm || !ot) return '';

  const samePolarity = (dm.yin === ot.yin);
  const diffPolarity = !samePolarity;

  // 1) 同我者 => 比肩(同性), 劫財(異性)
  if (ot.element === dm.element) {
    return samePolarity ? '比肩' : '劫財';
  }
  // 2) 我生者 => 食神(同性), 傷官(異性)
  if (outputs[dm.element] === ot.element) {
    return samePolarity ? '食神' : '傷官';
  }
  // 3) 我克者 => 正財(異性), 偏財(同性)
  if (wealth[dm.element] === ot.element) {
    return diffPolarity ? '正財' : '偏財';
  }
  // 4) 生我者 => 正印(異性), 偏印(同性)
  if (resources[dm.element] === ot.element) {
    return diffPolarity ? '正印' : '偏印';
  }
  // 5) 克我者 => 正官(異性), 七殺(同性)
  if (officer[dm.element] === ot.element) {
    return diffPolarity ? '正官' : '七殺';
  }
  return '';
}

/** 3) 計算地支藏干的十神 */
function calculateBranchTenGods(dayStem, branchChar) {
  const hiddenStems = branchHiddenStems[branchChar] || [];
  return hiddenStems.map(hs => ({
    stem: hs,
    tenGod: calculateTenGod(dayStem, hs)
  }));
}

/** 4) 天干轉五行 */
function getStemElementChar(stemChar) {
  const map = {
    '甲': '木','乙': '木',
    '丙': '火','丁': '火',
    '戊': '土','己': '土',
    '庚': '金','辛': '金',
    '壬': '水','癸': '水'
  };
  return map[stemChar] || '';
}

/** 5) 計算五行數量（僅計算天干） */
function countFiveElements(pillars) {
  const counts = { 木: 0, 火: 0, 土: 0, 金: 0, 水: 0 };
  for (let key in pillars) {
    const stem = pillars[key][0];
    const elemChar = getStemElementChar(stem);
    if (counts[elemChar] !== undefined) {
      counts[elemChar] += 1;
    }
  }
  return counts;
}

/** 6) 找出缺失的五行 */
function findMissingElements(counts) {
  const missing = [];
  for (let elem in counts) {
    if (counts[elem] === 0) {
      missing.push(elem);
    }
  }
  return missing;
}

// 節氣表以東八區標準時間記錄。月、年看交節瞬間，日、時沿用出生地鐘錶時間。
function solarAt(time) {
  return Solar.fromYmdHms(time.year(), time.month() + 1, time.date(),
    time.hour(), time.minute(), time.second());
}

function period(pillar, dayStem) {
  return {
    pillar,
    tenGod: calculateTenGod(dayStem, pillar[0]),
    fuXing: calculateBranchTenGods(dayStem, pillar[1])
  };
}

function calculateDaYun(birth, calendar, gender, dayStem, throughYear) {
  // 第二種起運法按分鐘折算，三日為一年，一日為四個月。
  const yun = calendar.getEightChar().getYun(gender === 'male' ? 1 : 0, 2);
  const first = birth.clone().add(yun.getStartYear(), 'years')
    .add(yun.getStartMonth(), 'months').add(yun.getStartDay(), 'days')
    .add(yun.getStartHour(), 'hours');
  const count = Math.max(10, Math.floor((throughYear - first.year()) / 10) + 1);

  // 第零運為起運前，另行標示。交運時刻用左閉右開區間，避免交運年重疊。
  return yun.getDaYun(count + 1).slice(1).map((cycle, offset) => {
    const start = first.clone().add(offset * 10, 'years');
    const end = first.clone().add((offset + 1) * 10, 'years');
    const startAge = start.year() - birth.year() + 1;
    return {
      ...period(cycle.getGanZhi(), dayStem),
      index: cycle.getIndex(),
      startAge, endAge: startAge + 9,
      startCalendarYear: start.year(), endCalendarYear: start.year() + 9,
      startCalendarMonth: start.month() + 1,
      startYear: yun.getStartYear() + offset * 10, startMonth: yun.getStartMonth(),
      startDay: yun.getStartDay(), startHour: yun.getStartHour(),
      startSolarYear: solarYear(start), endSolarYear: solarYear(end.clone().subtract(1, 'second')),
      startMs: start.valueOf(), endMs: end.valueOf(),
      start: start.format('YYYY-MM-DD HH:mm'), end: end.format('YYYY-MM-DD HH:mm'),
      forward: yun.isForward()
    };
  });
}

// 以立春所在的公曆年標示流年。出生時若尚未立春，年柱仍屬上一個流年。
function annualPillar(year, dayStem) {
  return { ...period(JIAZI_60[(year - 4) % 60], dayStem), year };
}

function springInstant(year, timezone) {
  const spring = Solar.fromYmd(year, 6, 1).getLunar().getJieQiTable()['立春'];
  return moment.parseZone(spring.toYmdHms() + '+08:00', 'YYYY-MM-DD HH:mm:ssZ')
    .tz(timezone);
}

function springStart(year, timezone) {
  return springInstant(year, timezone).format('YYYY-MM-DD HH:mm:ss');
}

function solarYear(time) {
  if (time.month() === 0) return time.year() - 1;
  if (time.month() > 1) return time.year();
  return time.isBefore(springInstant(time.year(), time.tz())) ? time.year() - 1 : time.year();
}

function calculateBazi(birth, gender, at = moment()) {
  const year = birth.year();
  const hour = birth.hour();
  const timezone = birth.tz();
  const now = at.clone().tz(timezone);
  const calendar = solarAt(birth.clone().utcOffset(480)).getLunar();
  const yearGZ = calendar.getYearInGanZhiExact();
  const monthGZ = calendar.getMonthInGanZhiExact();
  const local = solarAt(birth).getLunar();
  const dayGZ = local.getDayInGanZhiExact2();
  const leap = LunarYear.fromYear(local.getYear()).getLeapMonth();
  const lunar = {
    // 保留舊介面的節日、假期等附加資料。1890 年初超出舊節日表的範圍。
    ...(year > 1890 ? LunarCalendar.solarToLunar(year, birth.month() + 1, birth.date()) : {}),
    GanZhiYear: yearGZ, GanZhiMonth: monthGZ, GanZhiDay: dayGZ,
    zodiac: calendar.getYearShengXiaoExact(),
    lunarYear: local.getYear(), lunarLeapMonth: leap,
    lunarMonth: Math.abs(local.getMonth()) + (leap && (local.getMonth() < 0 || local.getMonth() > leap) ? 1 : 0),
    lunarMonthName: local.getMonthInChinese().replace('闰', '閏').replace('腊', '臘') + '月',
    lunarDay: local.getDay(), lunarDayName: local.getDayInChinese()
  };

  // 計算時柱
  const shichen = Math.floor((hour + 1) / 2) % 12;
  const dayStem = dayGZ[0];
  const dayStemIndex = TIANGAN.indexOf(dayStem);
  if (dayStemIndex === -1) {
    throw new Error(`找不到日干: ${dayStem}`);
  }
  const timeGanIndex = ((dayStemIndex % 5) * 2 + shichen) % 10;
  const timeGan = TIANGAN[timeGanIndex];
  const timeZhi = DIZHI[shichen];

  const pillars = {
    年柱: yearGZ,
    月柱: monthGZ,
    日柱: dayGZ,
    時柱: timeGan + timeZhi
  };

  // 天干十神計算
  const stemTenGod = {
    年柱: calculateTenGod(dayStem, yearGZ[0]),
    月柱: calculateTenGod(dayStem, monthGZ[0]),
    日柱: '日主',
    時柱: calculateTenGod(dayStem, timeGan)
  };

  // 地支藏干十神計算 => 陣列格式 { stem, tenGod }
  const branchTenGod = {
    年柱: calculateBranchTenGods(dayStem, yearGZ[1]),
    月柱: calculateBranchTenGods(dayStem, monthGZ[1]),
    日柱: calculateBranchTenGods(dayStem, dayGZ[1]),
    時柱: calculateBranchTenGods(dayStem, timeZhi)
  };

  const shishenDetail = {};
  for (let key of ['年柱','月柱','日柱','時柱']) {
    shishenDetail[key] = {
      stem: stemTenGod[key],
      branch: branchTenGod[key]
    };
  }

  // Legacy API fields count only the four visible stems. Never use these for the full reading.
  const fiveElementCounts = countFiveElements(pillars);
  const missingElements   = findMissingElements(fiveElementCounts);
  const tenGodStems = Object.fromEntries(TIANGAN.map(s => [calculateTenGod(dayStem, s), s]));

  const asOf = now.format('YYYY-MM-DD HH:mm:ss');
  const currentYear = solarYear(now);
  // Cover the entire next decade even for births near the lower calendar limit.
  const daYun = calculateDaYun(birth, calendar, gender, dayStem, currentYear + 20);
  const starts = Array.from({ length: 11 }, (_, i) => springInstant(currentYear + i, timezone));
  const outlook = starts.slice(0, 10).map((start, i) => ({
    ...annualPillar(currentYear + i, dayStem),
    start: start.format('YYYY-MM-DD HH:mm:ss'), end: starts[i + 1].format('YYYY-MM-DD HH:mm:ss'),
    startMs: start.valueOf(), endMs: starts[i + 1].valueOf()
  }));
  // 包括起運前的年份，並列足最後一步大運的十個公曆年。
  const firstYear = solarYear(birth);
  const lastYear = daYun[daYun.length - 1].endSolarYear;
  const liuNian = Array.from({ length: lastYear - firstYear + 1 }, (_, i) => ({
    ...annualPillar(firstYear + i, dayStem), age: Math.max(1, firstYear + i - year + 1)
  }));

  return {
    success: true,
    asOf, asOfMs: now.valueOf(), outlook, tenGodStems,
    birth: { date: birth.format('YYYY-MM-DD'), time: birth.format('HH:mm'), gender, timezone, offset: birth.format('Z') },
    pillars,
    lunar,
    shishen: stemTenGod,
    shishenDetail,
    fiveElementCounts,
    missingElements,
    favorableElement: null, // Legacy API key. The four visible stems cannot establish a 用神.
    daYun,
    liuNian
  };
}

// Resolve a wall clock time using the offsets on both sides of a possible clock change.
// A missing hour has no match. A repeated hour has two instants, even for 30-minute shifts.
function civilInstants(stamp, timezone) {
  const format = 'YYYY-MM-DD HH:mm';
  const civil = moment.utc(stamp, format, true);
  const zone = moment.tz.zone(timezone);
  if (!zone || !civil.isValid() || civil.format(format) !== stamp) return [];
  const offsets = new Set([-1, 0, 1].map(days => zone.utcOffset(civil.valueOf() + days * 86400000)));
  return [...offsets].map(offset => moment.tz(civil.valueOf() + Math.round(offset * 60000), timezone))
    .filter(date => date.format(format) === stamp).sort((a, b) => a - b);
}

app.get('/api/timezones', (req, res) => res.json(moment.tz.names()));

app.post('/api/bazi', (req, res) => {
  // Chart results contain the submitted birth details.
  res.set('Cache-Control', 'no-store');
  try {
    const { birthdate, birthtime, gender = 'male', timezone = 'Asia/Hong_Kong', occurrence } = req.body || {};
    if (typeof timezone !== 'string' || !moment.tz.zone(timezone) || !['male', 'female'].includes(gender)) {
      return res.status(400).json({ success: false, message: '請選擇有效的時區及性別。' });
    }
    const stamp = `${birthdate} ${birthtime}`;
    const instants = civilInstants(stamp, timezone);
    if (!instants.length) {
      return res.status(400).json({ success: false, message: '這個日期或時間在當地不存在，請核對日期、時區及夏令時間。' });
    }
    if (instants.length > 1 && !['earlier', 'later'].includes(occurrence)) {
      return res.status(400).json({ success: false, message: '當天調慢時鐘，這個時間出現兩次。請選擇出生時段。',
        offsets: instants.map(t => t.format('Z')) });
    }
    const birth = occurrence === 'later' ? instants[instants.length - 1] : instants[0];
    if (birth.year() < 1890 || birth.isAfter()) {
      return res.status(400).json({ success: false, message: '請輸入自 1890 年起至今有效的出生日期及時間。' });
    }
    const result = calculateBazi(birth, gender);
    if (instants.length > 1) result.birth.occurrence = occurrence;
    return res.json(result);
  } catch (err) {
    return res.status(500).json({ success: false, message: '暫時無法排盤，請核對出生資料後再試。' });
  }
});

module.exports = { app, calculateBazi, springStart, civilInstants, calculateTenGod };

if (require.main === module) {
  const port = process.env.PORT || 5001;
  app.listen(port, () => console.log(`後端運行中: http://localhost:${port}`));
}
