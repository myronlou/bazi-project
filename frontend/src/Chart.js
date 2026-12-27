import React, { useState } from 'react';
import { cycleAt, instant } from './timing';
import { element, elementGroups } from './fiveElements';
import './Chart.css';

const elementLabel = char => element(char) ? `${char}屬${element(char)}` : char;

function GanZhi({ text }) {
  if (!text) return '—';
  return [...text].map(char => {
    const label = elementLabel(char);
    return <span key={char} role="term" data-element={element(char)} title={label} aria-label={label}>{char}</span>;
  });
}

function ElementKey() {
  return (
    <details className="element-key">
      <summary>
        五行對照
        {elementGroups.map(({ name }) => <b key={name} aria-hidden="true" data-element={name}>{name}</b>)}
      </summary>
      <table aria-label="天干地支五行對照">
        <thead>
          <tr>
            <th scope="col">五行</th>
            {elementGroups.map(({ name }) => <th key={name} scope="col" data-element={name}>{name}</th>)}
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">天干</th>
            {elementGroups.map(({ name, stems }) => <td key={name} data-element={name}>{stems}</td>)}
          </tr>
          <tr>
            <th scope="row">地支</th>
            {elementGroups.map(({ name, branches }) => <td key={name} data-element={name}>{branches}</td>)}
          </tr>
        </tbody>
      </table>
      <p>只為本命四柱標色。地支按本氣，藏干各按自己的五行。顏色不代表吉凶、強弱或合化。</p>
    </details>
  );
}

function HiddenStems({ values = [] }) {
  return values.map(({ stem, tenGod }) => (
    <span className="hidden-stem" key={stem}><GanZhi text={stem} /> {tenGod}</span>
  ));
}

function Chart({ result, showReadingLink }) {
  const { pillars, shishen, shishenDetail, lunar, daYun, outlook } = result;
  const current = cycleAt(daYun, instant(result, 'asOf'));
  const annual = outlook[0];
  const columns = ['時柱', '日柱', '月柱', '年柱'].map(name => ({
    name, natal: true, pillar: pillars[name], tenGod: shishen[name], fuXing: shishenDetail[name].branch
  }));
  columns.push({ name: '當前大運', ...current }, { name: '當前流年', ...annual });

  return (
    <section className="chart panel" aria-labelledby="chart-title">
      <header className="section-title">
        <span className="muted fine">農曆 {lunar.lunarYear} 年 {lunar.lunarMonthName}{lunar.lunarDayName}</span>
        {showReadingLink && <a href="#reading-title">直接看解讀 <span aria-hidden="true">↓</span></a>}
      </header>
      <div className="table-scroll" tabIndex="0" role="region" aria-label="四柱與歲運">
        <table className="pillars">
          <thead>
            <tr>
              <th scope="col">柱位</th>
              {columns.map(c => <th scope="col" key={c.name}>{c.name}</th>)}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="row">十神</th>
              {columns.map(c => <td key={c.name}>{c.tenGod || '未起運'}</td>)}
            </tr>
            {['天干', '地支'].map((label, index) => (
              <tr className="characters" key={label}>
                <th scope="row">{label}</th>
                {columns.map(c => <td key={c.name} data-natal={c.natal}><GanZhi text={c.pillar?.[index]} /></td>)}
              </tr>
            ))}
            <tr className="hidden-row">
              <th scope="row">藏干</th>
              {columns.map(c => <td key={c.name} data-natal={c.natal}><HiddenStems values={c.fuXing} /></td>)}
            </tr>
          </tbody>
        </table>
      </div>
      <ElementKey />
      <p className="muted fine">藏干首行為本氣 · 排盤時刻 {result.asOf} · {annual.start} 立春換年</p>
      <CycleTables result={result} current={current} />
    </section>
  );
}

function PeriodButton({ period, selected, current, onSelect }) {
  const isCycle = period.startCalendarYear != null;
  const year = isCycle ? period.startCalendarYear : period.year;
  const age = isCycle ? period.startAge : period.age;
  const labels = [...period.pillar].map(elementLabel).join('、');
  return (
    <button type="button" aria-pressed={selected} aria-current={current ? 'date' : undefined}
      aria-label={`${year} 年${isCycle ? '起' : ''}，虛歲 ${age}，${period.pillar}，${period.tenGod}，${labels}`}
      onClick={onSelect}>
      <span>{year}{isCycle && ' 起'}</span>
      <b><GanZhi text={period.pillar} /></b>
      <span className="period-god">{period.tenGod}</span>
    </button>
  );
}

function PeriodInfo({ period, children }) {
  return (
    <div className="period-info" aria-live="polite" aria-atomic="true">
      <strong><GanZhi text={period.pillar} /> · {period.tenGod}</strong>
      <span>{children}</span>
      <span>藏干　<HiddenStems values={period.fuXing} /></span>
    </div>
  );
}

function CycleTables({ result, current }) {
  const { daYun, liuNian, outlook } = result;
  const first = daYun[0];
  const currentYear = outlook[0].year;
  const hasPreCycle = !current || Boolean(first.startYear || first.startMonth || first.startDay || first.startHour);
  const initial = liuNian.find(y => y.year === currentYear) || liuNian[0];
  const [{ selected, cycle }, setSelection] = useState({ selected: initial, cycle: current });
  const [showAll, setShowAll] = useState(false);

  // A solar year that straddles a handover is selectable in both decades.
  const start = cycle?.startSolarYear ?? cycle?.startCalendarYear ?? liuNian[0].year;
  const end = cycle?.endSolarYear ?? cycle?.endCalendarYear ?? first.startSolarYear ?? first.startCalendarYear;
  const years = showAll ? liuNian : liuNian.filter(y => start <= y.year && y.year <= end);
  const crossing = daYun.find(d => (d.startSolarYear ?? d.startCalendarYear) === selected.year);
  const previous = crossing && daYun[daYun.indexOf(crossing) - 1];

  function selectGroup(nextCycle) {
    const entry = nextCycle === current ? initial : liuNian.find(y => y.year === (nextCycle?.startSolarYear ?? nextCycle?.startCalendarYear));
    setSelection({ cycle: nextCycle, selected: entry || liuNian[0] });
    setShowAll(false);
  }

  function selectYear(entry) {
    const group = daYun.find(d => (d.startSolarYear ?? d.startCalendarYear) <= entry.year && entry.year <= (d.endSolarYear ?? d.endCalendarYear));
    const active = entry === initial ? current : group;
    setSelection({ cycle: showAll ? active : cycle, selected: entry });
  }

  return (
    <div className="cycles">
      <section aria-labelledby="decades-label">
        <header>
          <h3 id="decades-label">大運表</h3>
          {hasPreCycle && <button type="button" aria-pressed={!cycle}
            onClick={() => selectGroup(undefined)}>起運前</button>}
          <button type="button" onClick={() => selectGroup(current)}>回到當前</button>
        </header>
        <div className="period-grid" role="group" aria-label="選擇大運以查看流年">
          {daYun.map(d => (
            <PeriodButton key={d.index} period={d} selected={cycle === d} current={current === d}
              onSelect={() => selectGroup(d)} />
          ))}
        </div>
        {cycle ? (
          <PeriodInfo period={cycle}>
            虛歲 {cycle.startAge}–{cycle.endAge} · {cycle.start} 起
          </PeriodInfo>
        ) : (
          <div className="period-info">尚未起運 · 首個大運從 {first.start} 開始</div>
        )}
      </section>

      <section aria-labelledby="years-label">
        <header>
          <h3 id="years-label">流年表</h3>
          <span className="muted fine">{years[0].year}–{years[years.length - 1].year}</span>
          <button type="button" aria-expanded={showAll} aria-controls="year-grid"
            onClick={() => setShowAll(!showAll)}>{showAll ? '只看所選時段' : '全部流年'}</button>
        </header>
        <div id="year-grid" className={showAll ? 'period-grid all-years' : 'period-grid'}
          role="group" aria-label="選擇流年">
          {years.map(y => (
            <PeriodButton key={y.year} period={y} selected={selected === y} current={currentYear === y.year}
              onSelect={() => selectYear(y)} />
          ))}
        </div>
        <PeriodInfo period={selected}>
          {selected.year} 年 · 虛歲 {selected.age}
          {crossing && ` · ${crossing.start} 由${previous ? previous.pillar : '起運前'}轉入${crossing.pillar}大運`}
        </PeriodInfo>
      </section>
      <details className="timing">
        <summary>起運時間與排法</summary>
        <p>出生後 {first.startYear} 年 {first.startMonth} 個月 {first.startDay} 日 {first.startHour} 小時起運，
          由月柱{first.forward ? '順' : '逆'}排。虛歲按公曆年概算，流年以立春為界。交運流年可橫跨兩步大運，以交運時刻分段。</p>
        <p>全部時間以出生地（{result.birth.timezone}）顯示。出生時為 UTC{result.birth.offset}。年、月柱按節氣交接的瞬間換柱。日柱於當地午夜換日，23 時起為子時，晚子時沿用當日日干。未作真太陽時校正。</p>
        <p>起運按出生至前一或下一個「節」的分鐘差折算，三日折一年，從出生地時間起計。交界附近如出生時間有誤差，或採用不同的換日與起運方法，結果可能有別。</p>
        {cycle && <p>{cycle.pillar}大運從 {cycle.start} 至 {cycle.end}。</p>}
      </details>
    </div>
  );
}

export default Chart;
