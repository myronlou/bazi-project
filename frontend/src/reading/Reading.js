import React from 'react';
import { Why } from './Reasoning';
import './Reading.css';

export { buildReading } from './buildReading';
export { default as ReadingDetails } from './ReadingDetails';

function dateLabel(value) {
  const [year, month, day] = value.slice(0, 10).split('-').map(Number);
  return `${year}年${month}月${day}日`;
}

const choices = {
  work: ['工作方式', { employee: '受僱', freelance: '獨立接案', partner: '合夥經營', student: '在學' }],
  stage: ['手上的計畫', { idea: '還在構思', trial: '已經試做', active: '正式投入' }],
  relationship: ['感情狀況', { single: '單身', couple: '有伴侶' }]
};

function Background({ context, onChange }) {
  const active = Object.values(context).some(Boolean);
  const set = (key, value) => onChange({ ...context, [key]: value });
  const studying = context.work === 'student';
  return (
    <details className="background">
      <summary>補充近況<span>{active ? '已按你的近況更新解讀' : '選填，讓例子更貼近你'}</span></summary>
      <p className="fine muted">只在此頁調整解讀，毋須重新排盤。修改出生資料或離開頁面後會清除。</p>
      <div className="background-fields">
        {Object.entries(choices).map(([key, [title, values]]) => (
          <label key={key}>{title}
            <select disabled={studying && key === 'relationship'} value={context[key] || ''}
              onChange={e => set(key, e.target.value)}>
              <option value="">不指定</option>
              {Object.entries(values).map(([value, label]) =>
                <option value={value} key={value}>{label}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="background-actions">
        <label><input type="checkbox" checked={Boolean(context.moving)} disabled={studying}
          onChange={e => set('moving', e.target.checked)} /> 正在考慮搬遷</label>
        <button type="button" onClick={() => onChange({})} disabled={!active}>清除近況</button>
      </div>
    </details>
  );
}

function Takeaways({ focus }) {
  return (
    <dl className="takeaways">
      {focus.strength && <div><dt>長處</dt><dd>{focus.strength}</dd></div>}
      <div><dt>機會</dt><dd>{focus.opportunity}</dd></div>
      <div><dt>留意</dt><dd>{focus.caution}</dd></div>
      <div><dt>下一步</dt><dd>{focus.action}</dd></div>
    </dl>
  );
}

function Topics({ period }) {
  return period.applications.map(item => (
    <div className="topic" key={item.title}>
      <h3>{item.title}</h3>
      <p>{item.text}</p>
    </div>
  ));
}

function DateRange({ period }) {
  return <div className="dates">{dateLabel(period.start)} 至 {dateLabel(period.end)}</div>;
}

function Transition({ transition }) {
  const { early, late, later } = transition;
  const other = later ? early : late;
  return (
    <section className="turning-point" aria-label="同一年另一段">
      <b>{later ? '轉換前' : '轉換後'}</b>
      <DateRange period={other} />
      <h3>{other.headline}</h3>
      <p><b>下一步</b>　{other.focus.action}</p>
      <details>
        <summary>查看這段的機會和注意事項</summary>
        <p>{other.focus.opportunity}{other.focus.caution}</p>
        <Topics period={other} />
        <Why data={other} />
      </details>
    </section>
  );
}

function Forecast({ id, label, period }) {
  const { year, transition, highlights } = period;
  const heading = id + '-title';
  return (
    <section id={id} className={year ? 'panel forecast' : 'panel forecast long-term'} aria-labelledby={heading}>
      <div className="forecast-intro">
        <header>
          <h2 id={heading}>{label}{year && <span>{year} 年</span>}</h2>
          <DateRange period={period} />
        </header>
        {period.beforeStart && <p className="fine">第一個十年還未開始，以下是這段時間的展望。</p>}
        {transition && <p className="fine split-notice">
          {dateLabel(transition.start)}開始新的十年，這一段是轉換{transition.later ? '後' : '前'}的情況。
        </p>}
        <h3>{period.headline}</h3>
        <Takeaways focus={period.focus} />
      </div>
      <Topics period={period} />
      <div className="forecast-more">
        <Why data={period} />
        {transition && <Transition transition={transition} />}
        {highlights?.length > 0 && <details className="milestones">
          <summary>這十年還有哪些年份值得留意？</summary>
          {highlights.map(h => <p key={h.year}>
            <b>{h.year} 年</b>　{h.headline}。
            <span className="fine muted"> {dateLabel(h.start)} 至 {dateLabel(h.end)}</span>
          </p>)}
        </details>}
      </div>
    </section>
  );
}

function Portrait({ data, onContext }) {
  const { headline, scene, cooperation, context, child } = data;
  const study = context.work === 'student';
  return (
    <section className="portrait panel" id="personality" aria-labelledby="personality-title">
      <h2 id="personality-title">我是怎樣的人？</h2>
      <h3>{headline.match(/[^，]+，?/g).map((phrase, i) => <span key={i}>{phrase}</span>)}</h3>
      <p className="example">{scene}</p>
      <Takeaways focus={data.everyday} />
      {data.goal && <p className="fine"><b>按你的近況</b>　{data.goal}</p>}
      {!study && <aside aria-label="人際與合作">
        <details className="cooperation">
          <summary>{cooperation.risk && context.work !== 'employee' ? '合夥風險怎樣出現？' : '和別人一起做事時，你會怎樣？'}</summary>
          <p>{cooperation.text}</p>
          <p>{cooperation.action}</p>
          <details className="reason">
            <summary>命盤依據</summary>
            <p>月柱用來看你怎樣與同輩合作。「比肩」著重各自作主，「劫財」則看共同投入和分配。{cooperation.basis}</p>
          </details>
        </details>
      </aside>}
      <Why data={data} />
      {child ? <p className="fine muted">以下從學習、時間分配和人際相處來看。</p>
        : <Background context={context} onChange={onContext} />}
    </section>
  );
}

export default function Reading({ data, onContext, onChart }) {
  const { thisYear, nextYear, decade, nextDecade, beforeSpring } = data.outlook;
  return (
    <>
      <h2 className="report-heading" id="reading-title" tabIndex={-1}><span aria-hidden="true">02</span>個人解讀</h2>
      <nav className="reading-links" aria-label="跳至解讀章節">
        <a href="#chart" onClick={onChart}>命盤</a>
        <a href="#personality">性格</a>
        <a href="#this-year">{beforeSpring ? thisYear.year : '今年'}</a>
        <a href="#next-year">{beforeSpring ? nextYear.year : '明年'}</a>
        <a href="#decade">{decade.beforeStart ? '首十年' : '這十年'}</a>
        {nextDecade && <a href="#next-decade">{decade.beforeStart ? '再十年' : '下十年'}</a>}
      </nav>
      <Portrait data={data} onContext={onContext} />
      {beforeSpring && <p className="fine muted">這裏按立春換年。公曆已到 {nextYear.year} 年，{dateLabel(nextYear.start)}才開始新一年的解讀。</p>}
      <div className="annuals">
        <Forecast id="this-year" label={beforeSpring ? '目前這一年' : '今年運勢'} period={thisYear} />
        <Forecast id="next-year" label={beforeSpring ? '接下來一年' : '明年運勢'} period={nextYear} />
      </div>
      <Forecast id="decade" label={decade.beforeStart ? '第一個十年' : '這十年的運勢'} period={decade} />
      {nextDecade && <Forecast id="next-decade" label={decade.beforeStart ? '第二個十年' : '下一個十年的運勢'} period={nextDecade} />}
    </>
  );
}
