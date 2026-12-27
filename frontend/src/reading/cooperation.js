import { family, pillarRoot } from './structure';

const label = s => s.place + s.stem + s.tenGod;
const leadStars = p => p ? [
  { ...p, place: p.name + p.pillar + '天干' },
  { ...p.fuXing[0], place: p.name + p.pillar + '本氣' }
] : [];

// 比劫能幫身，也能爭財。先查實際位置與根氣，再看財星、食傷和官殺。
// 歲運只在當期引動同輩、財星或相關宮位時才另提分帳風險。
export function cooperation(chart, natal, { incoming, cycle, relations = [] } = {}) {
  const { peers, wealth, output, duty, chiefGroup, strength } = natal;
  const now = leadStars(incoming);
  const background = leadStars(cycle);
  const periods = [...now, ...background];
  const team = [...peers.open, ...peers.primary, ...periods.filter(s => family(s) === '比劫')];
  const competitor = team.find(s => s.tenGod === '劫財');
  const equal = team.find(s => s.tenGod === '比肩');
  const money = periods.find(s => family(s) === '財星') || wealth.source;
  const disruption = relations.find(row => {
    if (row.branchLink === '重見' || !row.branchLinks?.some(k => ['沖', '刑', '害', '破'].includes(k))) return false;
    const p = [...chart, cycle].find(q => q?.name === row.source);
    return p && (p.name === '月柱' || p.fuXing.some(h => family(h) === '財星'));
  });
  const trigger = now.find(s => ['比劫', '財星'].includes(family(s)));
  const triggered = !incoming || disruption || trigger;
  const rootedPeers = peers.grounded || [incoming, cycle].some(p => p && pillarRoot(p, peers.element));
  const splitPower = Boolean(equal && competitor);
  const strongPeers = rootedPeers && (team.length > 1 || chiefGroup === '比劫');
  const exposed = money && (!wealth.grounded || disruption);
  const officer = duty.open.find(s => s.rooted) || periods.find(s => s.tenGod === '正官');
  const channels = [...output.open, ...periods.filter(s => family(s) === '食傷')];
  const bridge = channels.find(s => [...chart, cycle, incoming].some(p =>
    p?.fuXing.some(h => h.stem === s.stem)));
  const assist = strength === '偏弱' || (!peers.grounded && wealth.grounded);

  function result(kind, title, natalText, periodText, basis) {
    const action = {
      trust: '先看雙方都能核對的收款紀錄，再決定由誰墊支。',
      sharing: '用一筆實際訂單試算，扣除各自墊付的成本後才分帳。',
      support: '找一件你最容易分心的事交給搭檔，約好何時交接。',
      control: '下次分工時，講清楚哪件事由你決定，哪件事交由對方。',
      independent: '先拿一小部分給對方看，核對彼此想要的結果。'
    }[kind];
    return { kind, title, action, text: incoming ? periodText : natalText, basis,
      risk: kind === 'trust' || kind === 'sharing' };
  }

  if (triggered && strongPeers && exposed && !assist && !officer) {
    const peer = competitor || equal;
    const peerBasis = splitPower ? label(equal) + '與' + label(competitor) + '並見' : label(peer) + '有同類根';
    const activation = trigger && trigger !== money && trigger !== peer ? label(trigger) + '再牽動共同分配。' : '';
    const why = peerBasis + '，遇' + label(money) + '。' + activation +
      (disruption ? disruption.title + '見' + disruption.branchTags.join('、') + '，原有分工或結算容易變動。'
        : '原局財星' + (wealth.open.length ? '透而無根' : wealth.status) + '，分帳時較易受同伴牽制。');
    // 有食傷本根時，能靠交付產生收益；分攤成本和失去收款權是不同風險。
    if (competitor && !bridge) {
      const friction = splitPower ? '你有自己的做法。若兩個人都想拍板，合作可能卡在誰有最後決定權。' : '你可能因為跟對方熟，就答應多擔一份責任。';
      return result('trust', '合夥前先約定收款和核數方式',
        friction + '若你先墊錢、交貨，合夥人卻獨自收款，連帳目也不讓你看，你可能無法核實實收金額，甚至收不回墊款。',
        disruption ? '若合夥人中途改了分帳方式，你可能要獨自吸收已經墊出去的費用。'
          : '若你先墊款，合夥人卻獨自收錢，沒有共同紀錄就難以核對分帳，墊款也可能收不回來。',
        why + (output.active || channels.length ? '食傷可助產出，仍要分開看接單和收款。' : '原局食傷未見於明干或本氣。'));
    }
    let text = money.tenGod === '正財'
      ? '若長期合約由你先付固定成本，合夥人又按總收入分帳，你實收的錢可能愈來愈少。'
      : '若熟人帶來生意卻由你承擔成本，大單成交後，分到手的利潤也可能很少。';
    if (incoming?.name === '大運') {
      text = '合夥初期你可能只負責交貨，後來連人手和設備都由你出錢，分成比例卻一直沒變。';
    }
    if (disruption?.mixed) text = '合作容易談成，之後卻可能由你一個人墊支。若對方只按營業額分帳，你拿到的利潤就會比預期少。';
    else if (disruption) text = '若合作中途有人退出，你可能要獨力補回資金缺口，還要跟對方分帳。';
    return result('sharing', '先算清成本，再談怎樣分帳',
      '你和同伴各有所長，但容易忽略彼此負擔的成本。若按收入分錢，開支卻由你獨力負責，做得多也可能只剩很少利潤。',
      text, why + (bridge ? label(bridge) + '有本根，能靠成果爭取報酬，仍有分配問題。' : '同輩之間容易出現成本分攤的爭議。'));
  }

  if (team.length) {
    const mixed = splitPower ? label(equal) + '和' + label(competitor) + '並見' : label(team[0]) + '牽動同輩關係';
    if (assist) {
      return result('support', '找人分擔跟進，好讓自己專心解難',
        '你獨自接下大項目時，容易顧到交貨就顧不到客戶。若有人負責聯絡和跟進，你反而能把最難的部分做好。',
        '有同伴分擔聯絡或交接，你更容易把手上的工作做完。',
        mixed + (strength === '偏弱' ? '，日主偏弱，先看同伴的支援。' : '，原局財星有根，比劫可分擔管理資源的壓力。'));
    }
    if (officer) {
      return result('support', '先分清權責，合作會更順手',
        '大家各自負責一部分，你通常較願意配合。最磨人的情況是兩個人都可以改決定，出了問題卻只有你要交代。',
        '各自負責一段工作時，原本跟你競爭的人反而可能成為你最得力的搭檔。',
        mixed + '，' + label(officer) + '牽制比劫，明確的權責有利合作。');
    }
    if (output.grounded && wealth.grounded && !disruption) {
      return result('support', '找一個懂得介紹你作品的搭檔',
        '你跟人合作的好處是各有所長。你做得出成品，搭檔知道誰剛好需要，兩人一起做比自己逐個找客戶更容易接到生意。',
        '你和同伴可能靠一次共同交付，得到客戶下一次的指名邀請。',
        mixed + '，原局食傷和財星都有根，有比劫生食傷、食傷生財的條件。');
    }
    if (competitor && !equal) {
      return result('control', '幫朋友前，先說好誰負責收尾',
        '朋友一開口，你很快就想替他解決問題。最令你不平的是，說好大家分擔，到最後卻只剩你一個人跟進。',
        '一項說好只幫一次的工作，可能逐漸變成固定由你收尾。', mixed + '，彼此承擔的責任未必相同。');
    }
    return result('control', '合作時先分清誰能拍板',
      '你習慣自己作決定，別人一改你的安排，你就容易把工作拿回來自己做。遇到同樣有主見的夥伴，兩人最容易為誰有最後決定權而僵持。',
      '兩人可能各自答應客戶不同的條件，到交付時才發現誰都不願讓步。', mixed + '，較在意自己能作主的範圍。');
  }

  return result('independent', '先試做一小部分，再和對方核對',
    '你較習慣先獨自想好做法，再拿出來和大家討論。碰到需要邊談邊改的合作，你可能覺得花在解釋上的時間比動手還多。',
    '你可能先按自己的理解做完，交接時才發現對方期待的成果不同。',
    '比劫未見於明干或地支本氣，單憑藏干不足以推斷合夥時會有金錢損失。');
}
