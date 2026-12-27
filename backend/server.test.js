const test = require('node:test');
const assert = require('node:assert/strict');
const moment = require('moment-timezone');
const { calculateBazi, springStart, calculateTenGod, civilInstants } = require('./server');

for (const zone of ['Asia/Hong_Kong', 'Asia/Taipei']) {
  const local = stamp => moment.tz(stamp, zone);

  test(zone + ' switches natal and annual pillars at the same 立春 instant', () => {
    const boundary = local(springStart(2026, zone));
    const before = boundary.clone().subtract(1, 'second');
    const a = calculateBazi(before, 'female', before);
    const b = calculateBazi(boundary, 'female', boundary);
    assert.equal(a.pillars.年柱, '乙巳');
    assert.equal(b.pillars.年柱, '丙午');
    assert.equal(a.pillars.月柱, '己丑');
    assert.equal(b.pillars.月柱, '庚寅');
    assert.equal(a.outlook[0].pillar, a.pillars.年柱);
    assert.equal(b.outlook[0].pillar, b.pillars.年柱);
    assert.equal(a.outlook[0].end, b.outlook[0].start);
    assert.equal(b.outlook[0].start, b.asOf);
  });

  test(zone + ' uses local civil time at the shichen boundary', () => {
    const at = local('2026-06-22');
    // Both zones observed summer time here. A fixed UTC+8 conversion gives the wrong hour.
    const a = calculateBazi(local('1975-06-01 10:59'), 'male', at);
    const b = calculateBazi(local('1975-06-01 11:00'), 'male', at);
    assert.equal(a.pillars.日柱, b.pillars.日柱);
    assert.equal(a.pillars.時柱[1], '巳');
    assert.equal(b.pillars.時柱[1], '午');
  });
}

test('gender changes cycle direction, not natal pillars or annual boundaries', () => {
  const birth = moment.tz('1984-07-13 23:40', 'Asia/Taipei');
  const at = moment.utc('2026-02-03T20:03:00Z');
  const a = calculateBazi(birth, 'male', at);
  const b = calculateBazi(birth, 'female', at);
  assert.deepEqual(a.pillars, b.pillars);
  assert.deepEqual(a.outlook, b.outlook);
  assert.equal(a.asOf, '2026-02-04 04:03:00');
  assert.equal(a.daYun[0].pillar, '壬申');
  assert.equal(b.daYun[0].pillar, '庚午');
  assert.ok(a.daYun[0].forward && !b.daYun[0].forward);
  assert.equal(birth.format('HH:mm'), '23:40');
  assert.ok(at.isUTC());
});

test('cycles cover even the earliest supported birth through the outlook without gaps', () => {
  const birth = moment.tz('1890-01-01 12:00', 'Asia/Hong_Kong');
  const { daYun, outlook } = calculateBazi(birth, 'female', moment.utc('2026-06-22'));
  assert.equal(outlook.length, 10);
  assert.ok(daYun[daYun.length - 1].end >= outlook[9].end);
  for (const periods of [daYun, outlook]) {
    periods.slice(1).forEach((period, i) => assert.equal(periods[i].end, period.start));
  }
});

test('all 100 day-stem and ten-god relationships, including reversed polarity', () => {
  const names = ['比肩', '劫財', '食神', '傷官', '偏財', '正財', '七殺', '正官', '偏印', '正印'];
  const rows = [
    '甲乙丙丁戊己庚辛壬癸', '乙甲丁丙己戊辛庚癸壬',
    '丙丁戊己庚辛壬癸甲乙', '丁丙己戊辛庚癸壬乙甲',
    '戊己庚辛壬癸甲乙丙丁', '己戊辛庚癸壬乙甲丁丙',
    '庚辛壬癸甲乙丙丁戊己', '辛庚癸壬乙甲丁丙己戊',
    '壬癸甲乙丙丁戊己庚辛', '癸壬乙甲丁丙己戊辛庚'
  ];
  for (const row of rows) {
    assert.deepEqual([...row].map(stem => calculateTenGod(row[0], stem)), names);
  }
});

test('wall clock validates gaps, folds, fractional shifts, invalid dates and skipped days', () => {
  for (const [stamp, zone] of [
    ['2024-03-10 02:30', 'America/New_York'], ['2011-12-30 12:00', 'Pacific/Apia'],
    ['2024-10-06 02:15', 'Australia/Lord_Howe'], ['2023-02-29 00:30', 'Asia/Taipei'],
    ['2024-07-01 24:00', 'UTC'], ['2024-03-12 12:00', 'Unknown/Zone']
  ]) assert.equal(civilInstants(stamp, zone).length, 0);
  for (const [stamp, zone, interval] of [
    ['2024-11-03 01:30', 'America/New_York', 60],
    ['2024-04-07 01:40', 'Australia/Lord_Howe', 30],
    ['1975-10-19 02:45', 'Asia/Hong_Kong', 60]
  ]) {
    const [early, late] = civilInstants(stamp, zone);
    assert.equal(late.diff(early, 'minutes'), interval);
    assert.equal(early.format('HH:mm'), late.format('HH:mm'));
    const at = moment.utc('2026-05-01');
    const a = calculateBazi(early, 'female', at);
    const b = calculateBazi(late, 'female', at);
    assert.notEqual(a.birth.offset, b.birth.offset);
    assert.notEqual(a.daYun[0].startMs, b.daYun[0].startMs);
  }
  assert.equal(civilInstants('2017-03-23 20:45', 'Asia/Kathmandu')[0].format('Z'), '+05:45');
});

test('worldwide annual, month and year boundaries use the same 立春 instant', () => {
  const spring = moment.utc('2027-02-04T01:46:15Z');
  const before = spring.clone().subtract(1, 'second');
  assert.equal(springStart(2027, 'Asia/Hong_Kong'), '2027-02-04 09:46:15');
  for (const zone of moment.tz.names()) {
    assert.equal(springStart(2027, zone), spring.clone().tz(zone).format('YYYY-MM-DD HH:mm:ss'), zone);
  }
  for (const zone of ['UTC', 'Asia/Kathmandu', 'Pacific/Kiritimati', 'America/Toronto',
    'Pacific/Chatham', 'Pacific/Pago_Pago', 'Asia/Hong_Kong', 'Africa/Cairo', 'Europe/London']) {
    const a = calculateBazi(before.clone().tz(zone), 'male', before);
    const b = calculateBazi(spring.clone().tz(zone), 'male', spring);
    assert.deepEqual([a.pillars.年柱, a.pillars.月柱, a.outlook[0].year], ['丙午', '辛丑', 2026]);
    assert.deepEqual([b.pillars.年柱, b.pillars.月柱, b.outlook[0].year], ['丁未', '壬寅', 2027]);
    assert.equal(a.outlook[0].endMs, b.asOfMs);
    assert.equal(b.outlook[0].startMs, b.asOfMs);
    assert.equal(b.favorableElement, null);
    assert.equal(Object.keys(b.tenGodStems).length, 10);
  }
});

test('all 12 double hours use civil clock time, with a midnight day change', () => {
  const at = moment.utc('2026-07-16');
  const date = moment.tz('1998-06-15 00:00', 'America/Los_Angeles');
  const read = h => calculateBazi(date.clone().add(h, 'hours'), 'male', at).pillars;
  const first = read(0);
  const next = read(24);
  assert.notEqual(next.日柱, first.日柱);
  assert.notEqual(next.時柱, first.時柱);
  for (let i = 0; i < 24; i++) {
    const p = read(i);
    assert.equal(p.日柱, first.日柱);
    assert.equal(p.時柱[1], '子丑寅卯辰巳午未申酉戌亥'[Math.floor((i + 1) / 2) % 12]);
    if (i === 23) assert.equal(p.時柱, first.時柱);
  }
});
