import React, { useState } from 'react';
import { gods } from './tenGods';

function Pair({ pair }) {
  return (
    <div className="god-pair">
      <strong>{pair.title}</strong>
      <div className="basis">{pair.basis}</div>
      <p>{pair.text}</p>
    </div>
  );
}

function GodProfile({ entry }) {
  const { name, definition, roots, found, pairs, timing } = entry;
  const god = gods[name];
  return (
    <div className="god-profile" id="god-profile">
      <div aria-live="polite">
        <h4>{name} · {god.theme}</h4>
        <p className="muted fine">{definition}</p>
        <p>{roots}</p>
      </div>
      {found.length > 0 && (
        <dl className="god-places">
          {found.map(p => (
            <div key={p.place}>
              <dt>{p.place}{p.primary && (p.monthly ? ' · 月令本氣' : ' · 本氣')}</dt>
              <dd>{p.area}</dd>
            </div>
          ))}
        </dl>
      )}
      <div className="god-traits">
        <div><strong>能發揮的長處</strong><p>{god.strength}</p></div>
        <div><strong>容易忽略的地方</strong><p>{god.tension}</p></div>
      </div>
      {timing.length > 0 && <p><strong>當前歲運</strong>　{timing.join('、')}可見{name}。</p>}
      {pairs.length > 0 && <Pair pair={pairs[0]} />}
      {pairs.length > 1 && (
        <details className="evidence">
          <summary>{name}與原局其他十神<span>另有 {pairs.length - 1} 組</span></summary>
          {pairs.slice(1).map(pair => <Pair key={pair.title} pair={pair} />)}
        </details>
      )}
    </div>
  );
}

export default function TenGods({ analysis, flow }) {
  const { chief, entries, headline, outerPair } = analysis;
  const [selected, select] = useState(chief);
  const entry = entries.find(p => p.name === selected);
  return (
    <section id="ten-gods" aria-labelledby="gods-heading">
      <h3 id="gods-heading">十神解讀</h3>
      <p className="lead">{headline}</p>
      <p>{outerPair}</p>
      <p className="muted fine">選一個十神，查看它在命盤中的位置與作用。明干不計日主本人，藏干包括本氣。次數只代表出現位置，強弱還要看月令和根氣。</p>
      <div className="god-selector" role="group" aria-label="選擇十神">
        {['比劫', '食傷', '財星', '官殺', '印星'].map(group => (
          <div className="god-family" key={group} role="group" aria-label={group}>
            <strong>{group}</strong>
            {entries.filter(g => gods[g.name].group === group).map(({ name, stem, visible, hidden, found }) => (
              <button type="button" key={name} aria-pressed={name === selected} aria-controls="god-profile"
                onClick={() => select(name)}>
                <span><b>{name}</b> {stem}</span>
                <small>{found.length ? `明 ${visible.length} · 藏 ${hidden.length}` : '原局未見'}</small>
              </button>
            ))}
          </div>
        ))}
      </div>
      <GodProfile key={selected} entry={entry} />
      {flow && (
        <div className="highlight">
          <strong>三神相生 · {flow.title}</strong>
          <p>{flow.text}</p>
        </div>
      )}
    </section>
  );
}

export function PeriodGods({ period, analysis }) {
  const entries = [{ tenGod: period.tenGod, stem: period.pillar[0], place: '天干' },
    ...period.fuXing.map((h, i) => ({ ...h, place: period.pillar[1] + (i === 0 ? '中本氣' : '中藏干') }))];
  return (
    <dl className="period-gods">
      {entries.map(({ tenGod, stem, place }, i) => {
        const { visible, hidden } = analysis.entries.find(g => g.name === tenGod);
        const natal = visible[0] || hidden[0];
        const status = !natal ? '原局未見' : i === 0 && !visible.length
          ? `原局${natal.place}，此時透出` : `原局見於${natal.place}`;
        return (
          <div key={place + stem}>
            <dt>{place} <strong>{stem} · {tenGod}</strong></dt>
            <dd>{gods[tenGod].theme}<small>{status}</small></dd>
          </div>
        );
      })}
    </dl>
  );
}
