import React from 'react';

export function Conditions({ data }) {
  return (
    <div className="conditions">
      {data.themes.length > 0 && <div className="theme-list">
        <b>干支互動</b>
        <p>「合」指兩件事互相牽動，「沖」指原有安排可能要調整。「刑、破、害」可看作磨合的地方。同一件事可能有幾種關係。</p>
        {data.themes.map(t => {
          const key = t.kind + t.title;
          const summary = t.title + ' · ' + t.places.join('、');
          return t.conditions.length ? (
            <details key={key}>
              <summary>{summary}</summary>
              {t.conditions.map(c => <p key={c.target}>{c.text}</p>)}
            </details>
          ) : <p key={key}>{summary}</p>;
        })}
      </div>}
      {data.candidates.length > 0 && (
        <div className="candidates">
          <b>古典條件 · 逐項核對</b>
          <p>「候選」表示還要看條件。「透干」是表面看得到，「藏干」是藏在地支裏，「有根」指有相應的支持。這些線索有時也會互相抵銷。</p>
          {data.candidates.map(item => (
            <details key={item.title}>
              <summary>{item.title}候選 · {item.condition}</summary>
              <p><b>{item.scope}依據</b>　{item.path}。</p>
              <p>{item.roots.join('。')}。</p>
              <p><b>成立時</b>　{item.meaning}</p>
              <p><b>保留條件</b>　{item.blockers.length ? item.blockers.join('。') + '。' :
                '仍要核對月令、根氣強弱、位置和其他制約，不能據此定格。'}</p>
            </details>
          ))}
        </div>
      )}
    </div>
  );
}

function PortraitReason({ data }) {
  return (
    <>
      <p><b>別人眼中的你</b>　{data.outer}</p>
      <p><b>你心裏在意的事</b>　{data.inner}</p>
      <p><b>課程主解</b>　用出生日的天干（日主）看外在表現，再用出生月份的地支（月支）看內心需要。你是{data.self}日主，生於{data.season}季的{data.month}月。</p>
      <p><b>十神與宮位</b>　「十神」是其他干支和日主的關係。出現的位置叫「宮位」，例如月干看同輩，時干看做事方式。{data.portraitBasis}</p>
      <details>
        <summary>哪些條件會改變解讀？</summary>
        <p>「原局」是出生時的四柱。「月令」看出生月份的環境，「本氣」是地支中最主要的天干。</p>
        <p>{data.support.approach}{data.support.contrast}</p>
        <Conditions data={data} />
      </details>
    </>
  );
}

function PeriodReason({ data }) {
  const scope = data.year
    ? (data.cycle ? data.cycle.pillar + '大運、' : '起運前、') + data.pillar + '流年'
    : data.pillar + '大運';
  return (
    <>
      <p><b>{data.title}</b>　{data.lead}</p>
      <p><b>歲運推演 · {scope}</b>　{data.year
        ? '「流年」看這一年的變化，「大運」看當時的十年背景。'
        : '「大運」是從實際起運日算起的十年，比較這段時間和你平日的做事方式。'}
        {data.focus.basis}{data.trigger && !data.focus.basis.includes(data.trigger) && data.trigger}</p>
      <p><b>出生地時間</b>　{data.start} 至 {data.end}。{data.year && '流年以立春為界，遇上大運更替則分兩段看。'}</p>
      <details>
        <summary>{data.applications.map(item => item.title).join('、')}的依據</summary>
        {data.applications.map(item => <p key={item.title}><b>{item.title}</b>　{item.basis}</p>)}
      </details>
      <details>
        <summary>哪些條件會改變解讀？</summary>
        {data.roots && <p>{data.roots}</p>}
        <Conditions data={data} />
      </details>
    </>
  );
}

export function Why({ data }) {
  return (
    <details className="reason why">
      <summary>為甚麼這樣解讀？</summary>
      {data.support ? <PortraitReason data={data} /> : <PeriodReason data={data} />}
    </details>
  );
}
