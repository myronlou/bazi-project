import React, { useState } from 'react';
import { Conditions } from './Reasoning';
import { periodsOf } from '../timing';
import TenGods, { PeriodGods } from './GodProfiles';
import './ReadingDetails.css';

function Relations({ rows, label }) {
  return (
    <details className="evidence">
      <summary>{label}的干支關係<span>{rows.length} 組</span></summary>
      <dl>
        {rows.map(({ title, tags, text }) => (
          <div key={title + tags[0]}>
            <dt>{title}</dt>
            <dd>
              <strong>{tags.join('、')}</strong>
              {text && <p>{text}</p>}
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}

function Structure({ data }) {
  const { support, relations } = data;
  return (
    <>
      <h3>命局裏的支持與壓力</h3>
      <p>{support.approach}</p>
      <p>{support.contrast}</p>
      <p><strong>月令格局</strong>　{support.pattern}</p>
      <p><strong>扶抑</strong>　{support.balance}</p>
      <p><strong>調候</strong>　{support.climate}</p>
      <details className="evidence">
        <summary>五行、月令與根氣</summary>
        <table className="elements">
          <thead><tr><th>五行</th><th>對日主</th><th>明干</th><th>藏干</th></tr></thead>
          <tbody>
            {support.positions.map(row => (
              <tr key={row.element}>
                <th scope="row">{row.element}</th><td>{row.role}</td>
                <td>{row.visible || '—'}</td><td>{row.hidden || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="muted fine">明干包括日主本人，判斷其他十神是否透出時不計日主。藏干能提供根氣，各自的力量不同，單憑數量無法決定喜忌。</p>
      </details>
      <Relations rows={relations} label="原局" />
    </>
  );
}

function PeriodNotes({ period, label, analysis }) {
  const topics = period.applications.map(item => item.title).join('、');
  return (
    <>
      <p>{period.basis}{period.roots}</p>
      <PeriodGods period={period} analysis={analysis} />
      <p><strong>{period.pairTitle}</strong>　{period.pairing}</p>
      <details className="evidence">
        <summary>{label}的{topics}</summary>
        <dl>
          {period.applications.map(({ title, basis, text }) => (
            <div key={title}>
              <dt>{title}<div className="basis">{basis}</div></dt>
              <dd>{text}</dd>
            </div>
          ))}
        </dl>
      </details>
      <details className="evidence">
        <summary>{label}的候選與制約</summary>
        <Conditions data={period} />
      </details>
      <Relations rows={period.relations} label={label} />
    </>
  );
}

function AnnualReading({ years, analysis }) {
  const [index, setIndex] = useState(0);
  const year = years[index];
  const segments = periodsOf(year);

  return (
    <section id="annual">
      <h3>流年走勢</h3>
      <p className="muted">從當前流年起計十年。選擇年份，查看當年與命盤、大運的互動。</p>
      <div className="year-picker" role="group" aria-label="選擇流年">
        {years.map((entry, i) => (
          <button key={entry.year} type="button" aria-pressed={index === i} onClick={() => setIndex(i)}>
            <span>{entry.year}</span>
            <b>{entry.pillar}</b>
            <span>{entry.tenGod}</span>
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <h4>{year.year} {year.pillar}年 · {year.tenGod} · {year.theme}</h4>
        <p className="muted fine">{year.start} 立春至 {year.end} 立春</p>
        <p className="lead">{year.lead}</p>
      </div>
      <div key={year.year}>
        {segments.map((segment, i) => (
          <div key={segment.start}>
            <h5>{segments.length > 1 && (i === 0 ? '交運前 · ' : '交運後 · ')}
              {segment.cycle ? segment.cycle.pillar + '大運' : '起運前，以原局看流年'}</h5>
            {segments.length > 1 && <p className="fine muted">{segment.start} 至 {segment.end}</p>}
            <p>{segment.headline}。{segment.focus.caution}{segment.focus.action}</p>
            <PeriodNotes analysis={analysis} period={segment} label={i === 0 ? '流年' : '交運後流年'} />
          </div>
        ))}
      </div>
    </section>
  );
}

export default function ReadingDetails({ data }) {
  const { self, image, season, term, month, outer, inner, decade, beforeStart } = data;
  return (
    <>
      <details className="reference">
        <summary>十神與五行分析</summary>
        <p className="fine muted">四季與宮位按課程解讀，生活情境參照諮詢方式。古典條件用來核對支持與制約，不能單憑一兩個字斷定結果。</p>
        <TenGods analysis={data.tenGods} flow={data.synthesis} />
        <section className="chapter">
          <Structure data={data} />
        </section>
      </details>
      <details className="reference">
        <summary>性格與生活的命盤依據</summary>
        <h3>{self}日主 · {season}季{month}月</h3>
        <p className="lead">{data.example}</p>
        <p>{data.workStyle}</p>
        <h4>外在表現 · {season}天的{image}</h4>
        <p>{outer}</p>
        <h4>內在性情 · {term}起的{month}月</h4>
        <p>{inner}</p>
        <p><strong>親近後的反應</strong>　{data.closeResponse}</p>
        <div className="life-grid">
          {data.life.map(item => (
            <div key={item.title}>
              <h4>{item.title}</h4>
              <div className="basis">{item.basis}</div>
              <p>{item.text}</p>
            </div>
          ))}
        </div>
      </details>
      <details className="reference">
        <summary>流年與大運詳解</summary>
        <AnnualReading years={data.years} analysis={data.tenGods} />
        {[decade, data.nextDecade].filter(Boolean).map((period, index) => (
          <section className="chapter" key={period.start}>
            <h3>{beforeStart ? (index ? '第二步大運' : '首個十年大運') : (index ? '下一步大運' : '當前十年大運')}</h3>
            <h4>{period.pillar}大運 · {period.tenGod} · {period.theme}</h4>
            <p className="muted fine">{period.start} 起，至 {period.end} 交運</p>
            <p className="lead">{period.lead}</p>
            <PeriodNotes analysis={data.tenGods} period={period} label="大運" />
          </section>
        ))}
      </details>
    </>
  );
}
