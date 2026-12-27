import { element } from './relations';
import { family } from './structure';

// 以實際出處判斷每一環。日干只作參照，不當作另一顆比肩。
// 根氣跟隨所讀時段，不能從歲運倒填出生四柱。
function occurrences(nodes) {
  const last = nodes.length > 4 ? nodes[nodes.length - 1] : null;
  const places = nodes.flatMap((p, column) => {
    const scope = column < 4 ? '原局' : p.name;
    const prefix = scope === '原局' ? p.name[0] : p.name;
    const visible = column === 2 ? [] : [{
      stem: p.stem, tenGod: p.tenGod, open: true, column, scope,
      place: prefix + (column < 4 ? '干' : '天干'), current: p === last
    }];
    return visible.concat(p.fuXing.map((h, i) => ({
      ...h, scope, column, primary: i === 0, monthly: column === 1 && i === 0,
      place: prefix + (column < 4 ? '支' : '地支') + p.branch + (i === 0 ? '本氣' : '藏'),
      current: p === last
    })));
  });
  const hidden = places.filter(p => !p.open);
  const ordered = [
    ...places.filter(p => p.open).reverse(),
    ...hidden.filter(p => p.monthly),
    ...hidden.filter(p => p.primary && !p.monthly).reverse(),
    ...hidden.filter(p => !p.primary).reverse()
  ];
  return ordered.map(p => {
    const exact = hidden.filter(h => h.stem === p.stem);
    const related = hidden.filter(h => h.stem !== p.stem && element(h.stem) === element(p.stem));
    const grounded = p.open ? exact.length > 0 : Boolean(p.primary);
    return { ...p, exact, related, grounded, label: p.place + p.stem + p.tenGod };
  });
}

function rootEvidence(s) {
  if (!s.open) return s.primary ? s.label + (s.monthly ? '當令' : '在本氣') : s.label + '僅藏於支中';
  if (s.exact.length) return s.label + '有本根（' + s.exact.map(r => r.place + r.stem).join('、') + '）';
  if (s.related.length) return s.label + '未見本根，僅有同類根（' +
    s.related.map(r => r.place + r.stem).join('、') + '）';
  return s.label + '在地支未見同類根';
}

// 每種結構只選一條有出處的路徑。生剋是配對事實，能否發揮要另看反證。
export function patterns(nodes, natal) {
  const stars = occurrences(nodes);
  const pick = name => stars.find(s => s.tenGod === name || family(s) === name);
  const food = pick('食神');
  const kill = pick('七殺');
  const seal = pick('印星');
  const owl = pick('偏印');
  const money = pick('財星');
  const officer = pick('官殺');
  const rival = pick('劫財');
  const output = pick('食傷');
  const study = pick('正印');
  const critic = pick('傷官');
  const official = pick('正官');
  const speculative = pick('偏財');
  const weak = natal.strength === '偏弱';
  const peerRoot = nodes.some(n => n.fuXing.some(s => family(s) === '比劫'));
  const competing = food?.grounded && seal?.grounded && kill?.grounded;
  const items = [];

  function consider(title, left, link, right, meaning, counters) {
    if (!left || !right) return;
    const pair = [left, right];
    const newRoot = pair.filter(s => s.open && s.exact.some(h => h.current));
    if (nodes.length > 4 && !pair.some(s => s.current) && !newRoot.length) return;
    const hidden = pair.filter(s => !s.open);
    const secondary = hidden.some(s => !s.primary);
    const blockers = [
      secondary && '有一環只見於藏干餘氣，不能當作透干',
      ...pair.filter(s => s.open && !s.grounded).map(s => s.stem + s.tenGod + '缺本根'),
      ...counters
    ].filter(Boolean);
    const path = left.label + link + right.label;
    const scope = nodes.length === 4 ? '原局' : nodes[nodes.length - 1].name;
    const condition = secondary ? '僅有藏干線索' : blockers.length ? '有制約' : '有支持';
    const distance = pair.every(s => s.scope === '原局' && s.open) && Math.abs(left.column - right.column) > 1;
    if (distance) blockers.push('兩干隔柱，作用要看中間的干支');
    items.push({
      title, scope, path, meaning, blockers, condition: distance ? '有制約' : condition,
      roots: pair.map(rootEvidence), positions: pair.map(s => s.place),
      supported: !blockers.length && pair.every(s => s.grounded)
    });
  }

  consider('食神制殺', food, '剋', kill,
    '限期愈緊，愈有機會靠熟練的做法解難。也要看有沒有餘力持續交付。', [
      (!peerRoot || weak) && '日主承托有限，輸出也會耗力',
      owl?.grounded && owl.label + '可剋食神，反覆研究可能拖慢動手',
      competing && '印亦有力，要分辨靠技術解難還是先借助指導',
      food?.grounded && !kill?.grounded && '殺的根氣有限，制得太過未必有利'
    ]);
  consider('殺印相生', kill, '生', seal,
    '遇上責任時，較容易由前輩示範或專門訓練入手，再自己接手。', [
      money?.grounded && money.label + '可剋印，眼前回報會佔去準備時間',
      competing && '印會制食，不能同時認定食神制殺也成立',
      natal.strength === '偏旺' && '日主已有支持，印再增未必有助實作'
    ]);
  consider('財生官殺', money, '生', officer,
    officer?.tenGod === '正官' ? '資源或業績有機會換來正式職責，報酬未必同時調整。'
      : '多一個機會，也可能多一項有期限的要求，成本和責任會一同增加。', [
      weak && '日主偏弱，要看能否承擔新增責任',
      rival?.grounded && rival.label + '可制財，資源未必能直接承接責任',
      officer?.tenGod === '七殺' && !food?.grounded && !seal?.grounded && '食、印承接有限，財也可能增添壓力'
    ]);
  consider('劫財剋偏財', rival, '剋', speculative,
    '同伴可能帶來機會，也可能分走收益。能否核對成本與實收，比單看成交額更重要。', [
      weak && '日主偏弱，比劫也能分擔工作',
      output?.grounded && output.label + '有根，可由比劫生食傷、食傷生財',
      officer?.grounded && officer.label + '可制比劫，清楚的權責有助分配',
      speculative?.grounded && '偏財本身有根，不能只按受剋推論損失'
    ]);
  consider('食傷生財', output, '生', money,
    '完成的作品或實用方法有機會換來回報，仍要看有沒有人接手、驗收和付款。', [
      weak && '日主偏弱，額外產出也會消耗支援',
      seal?.grounded && seal.label + '能制食傷，準備可能擠掉實作'
    ]);
  consider('傷官見官', critic, '剋', official,
    '想改流程時容易碰到審批要求。規則是否必要，也會影響這次改動。', [
      seal?.grounded && seal.label + '可制傷官',
      money?.grounded && money.label + '可承食傷再生官，先看能否用成果說服對方'
    ]);
  consider('傷官佩印', study, '剋', critic,
    '有根據的批評較能推動改進，印太強時也會妨礙試驗。', [
      !critic?.grounded && '傷官未必需要制約',
      money?.grounded && money.label + '可制印'
    ]);
  consider('偏印剋食神', owl, '剋', food,
    '研究有助找出細節，但若每次都查到最後才動手，容易耽誤交付。', [
      money?.grounded && money.label + '可制偏印，未必妨礙產出',
      weak && '日主偏弱時，印也能提供支援'
    ]);
  return items;
}
