// ---------- 遊戲 ----------
const $ = (q) => document.querySelector(q);
const $$ = (q) => [...document.querySelectorAll(q)];
const esc = (s) =>
  String(s).replace(
    /[&<>"]/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c],
  );
const pick = (a) => a[(Math.random() * a.length) | 0];
const shuf = (a) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = (Math.random() * (i + 1)) | 0;
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const TS = new Map([...ZH[0]].map((c, i) => [c, [...ZH[1]][i]]));
let sc = /^zh-(cn|sg|hans)/i.test(navigator.language || '');
try {
  const v = localStorage.getItem('sangeng-sc');
  if (v) {
    sc = v === '1';
  }
} catch (e) {}
const fresh = () => ({
  v: 1,
  night: 0,
  slips: [],
  heard: {},
  seen: {},
  last: {},
  ties: [],
  cards: [],
  folk: [],
  q: [],
  i: 0,
  quilts: 0,
  quiltby: [],
  wall: 0,
  walled: [],
  gifts: [],
  tonight: [],
  newc: [],
  name: '',
});
let S = fresh();
const seen = (id) => S.seen[id] !== undefined && S.seen[id] < S.night;
const save = () => {
  try {
    localStorage.setItem('sangeng', JSON.stringify(S));
  } catch (e) {}
};
const load = () => {
  try {
    const s = JSON.parse(localStorage.getItem('sangeng'));
    if (
      !s ||
      s.v !== 1 ||
      !(s.night > 0) ||
      !Array.isArray(s.ties) ||
      !Array.isArray(s.folk) ||
      !Array.isArray(s.q) ||
      !Array.isArray(s.slips)
    ) {
      return null;
    }
    s.folk = s.folk.filter(
      (f) =>
        f &&
        Number.isInteger(f.id) &&
        TR[f.k] &&
        (!f.q || TR[f.q]) &&
        SUR[f.s] &&
        Number.isInteger(f.r),
    );
    const ok = (x) =>
      PP[x] || (typeof x === 'string' && /^f\d+$/.test(x) && s.folk.some((f) => 'f' + f.id === x));
    s.ties = s.ties
      .filter((t) => Array.isArray(t) && ok(t[0]) && ok(t[1]))
      .map((t) => [t[0], t[1], String(t[2]).slice(0, 20), String(t[3]).slice(0, 60)]);
    s.q = s.q.filter(ok);
    s.cards = s.cards.filter((c) => CARD[c]);
    s.newc = (s.newc || []).filter((c) => CARD[c]);
    s.name = String(s.name || '').slice(0, 6);
    s.slips = s.slips.filter(
      (x) => TALK[x] || (/^[fg]\d+$/.test(x) && s.folk.some((f) => f.id === +x.slice(1))),
    );
    return { ...fresh(), ...s };
  } catch (e) {
    return null;
  }
};
// 路人
const FO = (k) => S.folk.find((f) => f.id === +k.slice(1));
const nm = (k) =>
  PP[k]
    ? PP[k].n
    : k === 'you'
      ? S.name || '你'
      : ((f) => SUR[f.s] + (TR[f.k].fem ? RF[f.r % 6] : RK[f.r % 8]))(FO(k));
const jobOf = (k) => (PP[k] ? PP[k].w : TR[FO(k).k].n);
const look = (k) => {
  if (PP[k]) {
    return PP[k].k;
  }
  const f = FO(k);
  const r = (n) => (f.id * 7919 + n * 104729) % 997;
  const fem = TR[f.k].fem;
  return {
    hat0: fem ? 'v' : ['k', 'f', 'k', 's', 'k'][r(1) % 5],
    hat: FHAT[r(2) % 5],
    robe: FROBE[r(3) % 10],
    edge: dk(FROBE[r(3) % 10], 0.4),
    skin: [SK.a, SK.b, SK.c, SK.b][r(4) % 4],
    w: 0.93 + (r(5) % 5) * 0.04,
    wide: 0.96 + (r(6) % 4) * 0.05,
    beard: fem ? 0 : [0, 'm', 's', 'f', 'g', 0, 'l'][r(7) % 7],
    age: fem ? 2 : r(8) % 3 === 0 ? 1 : 0,
    fem,
    hc: fem ? '#a9a6a5' : r(7) % 7 === 6 ? '#b5afa8' : INK,
    brow: (r(9) % 3) - 0.5,
  };
};
const draw = (k, m) => (PP[k] && PP[k].cat ? catBust({}, m) : bust(look(k), m));
// 一件事：TALK 裡的，或路人的（f 是他會的，g 是他缺的）
const T_ = (id) =>
  TALK[id] ||
  ((f) =>
    id[0] === 'f'
      ? { t: `${nm('f' + f.id)}，${TR[f.k].n}`, f: 'f' + f.id, tr: f.k }
      : { t: `${nm('f' + f.id)}：${TR[f.q] ? TR[f.q].s : ''}`, f: 'f' + f.id, need: 1, q: f.q })(
    FO('f' + id.slice(1)),
  );
const OVER = {
  h_letter: () => S.letter,
  s_job: () => S.letter,
  s_paper: () => S.paper,
  a_paper: () => S.paper,
  i_brush: () => S.brush,
  a_brush: () => S.brush,
  x_wake: () => S.woke && S.joke,
  c_early: () => S.woke,
  c_coal: () => S.coal,
  j_joke: () => S.joke,
  j_home: () => S.coat && S.fan,
  q_end: () => S.ending,
  i_fail: () => S.tutor || S.leakli,
  e_tutor: () => S.tutor,
  li_ok: () => S.letter && S.tutor,
  a_who: () => S.coat && S.ending,
  f_quilt: () => S.quilts >= 10,
  o_queen: () => S.leakq,
  o_story: () => S.wall >= 3,
  m_cat: () => S.cathome,
  z_wind: () => S.posted,
  l_notice: () => S.posted,
  n_notes: () => S.posted || S.lsold,
  n_home: () => S.gift || S.lingone,
  n_bed: () => S.bed,
  z_job: () => S.zjob,
  l_job: () => S.ljob,
  s_su: () => S.leaksu,
};
const tidy = () =>
  (S.slips = S.slips.filter((x) =>
    TALK[x]
      ? !(OVER[x] && OVER[x]())
      : x[0] === 'f'
        ? FO(x)
        : FO('f' + x.slice(1)) && FO('f' + x.slice(1)).q,
  ));
const slots = () => 5 + (S.gifts.includes('book') ? 2 : 0);
const sipsMax = () => 3 + (S.gifts.includes('bench') ? 1 : 0);
function tieNow(t) {
  if (S.ties.some((x) => x[0] === t[0] && x[1] === t[1] && x[2] === t[2])) {
    return;
  }
  S.ties.push(t);
  S.tonight.push(t);
}
const addCard = (c) => {
  if (c && CARD[c] && !S.cards.includes(c)) {
    S.cards.push(c);
    S.newc.push(c);
  }
};

// ---------- 今晚誰會來 ----------
const newFolk = (k) => {
  const id = S.folk.reduce((a, f) => Math.max(a, f.id), 0) + 1;
  const ks = TK.filter((x) => !S.folk.some((f) => f.k === x));
  const kk = k || pick(ks.length ? ks : TK);
  const f = {
    id,
    k: kk,
    s: (Math.random() * SUR.length) | 0,
    r: (Math.random() * 8) | 0,
    flip: Math.random() < 0.5 ? 1 : 0,
  };
  f.q = needFor(f);
  S.folk.push(f);
  return 'f' + id;
};
const needFor = (f) =>
  pick(
    (TR[f.k].fem ? ['guo', 'xie', 'chai', 'ma', 'wan', 'yin'] : TK).filter(
      (x) => x !== f.k && x !== f.od && !S.folk.some((g) => g.q === x),
    ),
  ) || null;
const beat = (k) => {
  const p = PP[k];
  if (!p || (p.away && p.away())) {
    return null;
  }
  const g = S.last[k] === undefined ? 99 : S.night - S.last[k];
  return p.v.find((b) => S.seen[b.id] === undefined && (!b.if || b.if()) && g >= (b.gap || 2));
};
function plan() {
  const n = 4 + (S.gifts.includes('light') ? 1 : 0);
  const fix =
    {
      1: ['han', 'shen', 'cui', 'xing'],
      2: ['li', '*', 'he', 'man'],
      3: ['lu', 'zhou', 'lin', 'cat'],
      4: ['hui', 'zhang'],
      5: ['qiu', 'huan'],
    }[S.night] || [];
  const q = fix.map((x) => (x === '*' ? newFolk() : x));
  const room = () => n - q.length;
  if (S.night <= 3) {
    return q;
  }
  const av = Object.keys(PP).filter((k) => !q.includes(k) && S.last[k] !== undefined);
  const bs = shuf(av.map((k) => [k, beat(k)]).filter((x) => x[1])).sort(
    (a, b) => (b[1].pri || 0) - (a[1].pri || 0) || S.last[a[0]] - S.last[b[0]],
  );
  const song = bs.find((x) => x[1].song);
  for (const [k, b] of bs) {
    if (b.song) {
      continue;
    }
    if (room() > ((b.pri || 0) >= 6 ? 0 : 1) + (song ? 1 : 0)) {
      q.push(k);
    }
  }
  // 有人在等的手藝，讓會的人出現
  const open = S.folk.filter((f) => f.q && S.heard['g' + f.id]);
  const back = S.folk
    .filter((f) => f.fix && S.night - (S.last['f' + f.id] || 0) >= 2)
    .map((f) => 'f' + f.id);
  if (back.length && room() > (song ? 1 : 0)) {
    q.push(pick(back));
  }
  if (open.length && room() > (song ? 1 : 0) && Math.random() < 0.75) {
    const o = pick(open);
    const h = S.folk.find((f) => f.k === o.q);
    const k = h ? 'f' + h.id : newFolk(o.q);
    if (!q.includes(k) && S.night - (S.last[k] || -9) >= 2) {
      q.push(k);
    }
  }
  const ag = shuf(
    av.filter(
      (k) =>
        !q.includes(k) &&
        !(PP[k].away && PP[k].away()) &&
        S.night - S.last[k] >= 3 &&
        PP[k].again &&
        PP[k].again(),
    ),
  );
  if (ag.length && room() > (song ? 1 : 0)) {
    q.push(ag[0]);
  }
  while (room() > (song ? 1 : 0)) {
    const id = av.filter(
      (k) => !q.includes(k) && !(PP[k].away && PP[k].away()) && S.night - S.last[k] >= 3,
    );
    const old = S.folk.filter(
      (f) => !q.includes('f' + f.id) && S.night - (S.last['f' + f.id] || 0) >= 4,
    );
    const r = Math.random();
    if (id.length && r < 0.4) {
      q.push(pick(id));
    } else if (S.folk.length >= 26 || (old.length && r < 0.6)) {
      const f = pick(old.length ? old : S.folk.filter((f) => !q.includes('f' + f.id)));
      if (!f.q && !f.fix) {
        f.q = needFor(f);
      }
      q.push('f' + f.id);
    } else {
      q.push(newFolk());
    }
  }
  if (!song) {
    return shuf(q);
  }
  // 唱歌那一晚秋娘最後才來，前面就不要再排她
  return [...shuf(q.filter((k) => k !== 'qiu')), 'qiu'];
}

// ---------- 畫面 ----------
let who = null;
let mood = 'n';
let sips = 0;
let asks = [];
let sel = null;
let vis = {};
const mark = (s, plain) =>
  s.replace(/\{(\w+)\|([^}]+)\}/g, (_, id, t) =>
    plain ? t : `<button class="say" data-id="${id}">${t}</button>`,
  );
const parts = (s) => {
  const m = /^([nslwtod])\|/.exec(s);
  return m ? [m[1], s.slice(2)] : [null, s];
};
let tms = [];
function face(m) {
  if (!who || !m || m === mood) {
    return;
  }
  mood = m;
  $('#guest').innerHTML = draw(who, m);
}
function speak(lines, o = {}) {
  const box = $('#talk');
  tms.forEach(clearTimeout);
  tms = [];
  let d = o.now ? 0 : 120;
  const els = [];
  lines.forEach((l) => {
    const [m, t] = parts(l);
    const p = document.createElement('p');
    p.innerHTML = mark(t);
    if (o.cls) {
      p.className = o.cls;
    }
    p.style.animationDelay = d + 'ms';
    box.append(p);
    els.push(p);
    if (m) {
      tms.push(setTimeout(() => face(m), d));
    }
    t.replace(/\{(\w+)\|/g, (_, id) => (S.heard[id] = 1));
    d += Math.min(1500, 380 + t.length * 14);
  });
  lit();
  requestAnimationFrame(() => {
    if (els[0] && !o.top) {
      els[0].scrollIntoView({ block: 'start', behavior: o.now ? 'auto' : 'smooth' });
    }
  });
  return d;
}
const lit = () =>
  $$('#talk .say').forEach((b) => {
    b.classList.toggle('on', S.slips.includes(b.dataset.id));
    b.onclick = () => note(b.dataset.id);
  });
function note(id) {
  if (S.slips.includes(id)) {
    return;
  }
  if (OVER[id] && OVER[id]()) {
    return hint('這件事已經過去了');
  }
  if (!TALK[id] && !FO('f' + id.slice(1))) {
    return;
  }
  if (S.slips.length >= slots()) {
    tray(1);
    return hint(`你只記得住 ${slots()} 件事，先忘掉一件`);
  }
  S.slips.push(id);
  Snd.wood();
  lit();
  tray(null, id);
  $('#tip') && $('#tip').remove();
}
let ht;
function hint(t) {
  const h = $('#hint');
  h.textContent = t;
  h.classList.add('on');
  clearTimeout(ht);
  ht = setTimeout(() => h.classList.remove('on'), 2600);
}
function tray(open, nw) {
  if (open != null) {
    document.body.classList.toggle('open', !!open);
  }
  $('#cnt').textContent = `${S.slips.length}／${slots()}`;
  const can = who && sips > 0;
  $('#slips').innerHTML =
    S.slips
      .map((id) => {
        const t = T_(id);
        return `<li class="${t.sec ? 'sec' : ''} ${sel === id ? 'sel' : ''} ${nw === id ? 'new' : ''}"><button class="st" data-id="${id}">${esc(t.t)}${t.sec ? '<em>別說出去</em>' : ''}</button>${sel === id ? `<div>${can ? `<button data-tell="${id}">說給${esc(PP[who] && PP[who].cat ? '貓' : nm(who))}聽</button>` : ''}<button data-drop="${id}" class="q">忘掉</button></div>` : ''}</li>`;
      })
      .join('') || `<li class="none">還沒有記下什麼。</li>`;
  $$('#slips .st').forEach(
    (b) =>
      (b.onclick = () => {
        sel = sel === b.dataset.id ? null : b.dataset.id;
        tray();
      }),
  );
  $$('[data-tell]').forEach((b) => (b.onclick = () => tell(b.dataset.tell)));
  $$('[data-drop]').forEach(
    (b) =>
      (b.onclick = () => {
        S.slips = S.slips.filter((x) => x !== b.dataset.drop);
        sel = null;
        lit();
        tray();
      }),
  );
}
const bowl = () => {
  $('#cup').innerHTML = who
    ? `<svg viewBox="0 0 44 26" aria-hidden="true"><path d="M3 4H41Q39 22 28 22H16Q5 22 3 4Z" fill="none" stroke="currentColor" stroke-width="2"/><clipPath id="cp"><path d="M4 5H40Q38 21 28 21H16Q6 21 4 5Z"/></clipPath><rect x="0" y="${21 - (17 * sips) / sipsMax()}" width="44" height="22" fill="#d9a25a" clip-path="url(#cp)"/></svg><span>${sips ? `還有${'零一兩三四'[sips]}口` : '碗空了'}</span>`
    : '';
};
function acts() {
  const a = $('#acts');
  a.innerHTML = '';
  const b = (t, f, c = '', off) => {
    const x = document.createElement('button');
    x.textContent = t;
    x.className = c;
    x.disabled = !!off;
    x.onclick = () => {
      Snd.wood();
      f();
    };
    a.append(x);
    return x;
  };
  if (who) {
    if (asks.length) {
      b(PP[who] && PP[who].cat ? '摸摸牠' : '再聽他說', askMore, '', !sips);
    }
    b(
      '說一件事給' + (PP[who] && PP[who].cat ? '牠' : fem(who) ? '她' : '他'),
      () => tray(!document.body.classList.contains('open')),
      'tellb',
      !sips || !S.slips.length,
    );
    b(sips ? '送客' : '收碗', leave, sips ? 'q' : 'main');
  }
  bowl();
  if (fem(who)) {
    const x = a.firstChild;
    if (x && x.textContent === '再聽他說') {
      x.textContent = '再聽她說';
    }
  }
}
const fem = (k) => k && (PP[k] ? PP[k].k.fem : FO(k) && TR[FO(k).k].fem);
const she = (k, t) => (fem(k) && !PP[k] ? t.replace(/他/g, '她') : t);

// ---------- 一個客人 ----------
const firstQ = (t, id) => t.replace(/「([^。，？]+)/, `「{${id}|$1}`);
function visit() {
  save();
  who = S.q[S.i];
  const k = who;
  sips = sipsMax();
  sel = null;
  vis = {};
  let m = 'n';
  let say = [];
  let b = null;
  asks = [];
  if (PP[k]) {
    const p = PP[k];
    b = beat(k);
    if (b) {
      m = b.m;
      say = typeof b.say === 'function' ? b.say() : b.say;
      asks = [...(typeof b.ask === 'function' ? b.ask() : b.ask || [])];
      b.do && b.do();
      S.seen[b.id] = S.night;
      addCard(b.card);
    } else {
      const a = S.last[k] !== undefined && p.again && p.again();
      if (a) {
        m = a.m;
        say = typeof a.say === 'function' ? a.say() : a.say;
        asks = [pick(p.idle)];
      } else {
        const i = shuf(p.idle);
        say = [i[0]];
        asks = i[1] ? [i[1]] : [];
      }
    }
    if (S.name && !p.cat && !(b && b.song) && Math.random() < 0.45) {
      say = [`「${esc(S.name)}，老樣子。」`, ...say];
    }
  } else {
    const f = FO(k);
    const t = TR[f.k];
    if (f.fix) {
      m = 's';
      say = [she(k, TR[f.fix].af)];
      asks = [firstQ(t.has, 'f' + f.id)];
      f.od = f.fix;
      f.fix = null;
      f.nx = S.night + 3;
    } else {
      if (!f.q && (!f.nx || S.night >= f.nx)) {
        f.q = needFor(f);
      }
      const A = firstQ(t.has, 'f' + f.id);
      const B = f.q ? firstQ(TR[f.q].need, 'g' + f.id) : null;
      const op =
        S.last[k] === undefined
          ? `${t.fem ? '一個婆婆' : '一個沒見過的人'}在你面前停下來。`
          : '「又是我。」';
      say = B ? (f.flip ? [op, B] : [op, A]) : [op, A];
      if (B) {
        asks = [f.flip ? A : B];
      }
      m = f.q ? 'w' : 'n';
      addCard('zase');
    }
  }
  S.last[k] = S.night;
  tidy();
  $('#talk').innerHTML = '';
  mood = '';
  $('#guest').setAttribute('class', '');
  void $('#guest').getBoundingClientRect();
  $('#guest').setAttribute('class', 'in');
  face(m);
  $('#place').textContent = nm(k);
  $('#when').textContent = jobOf(k);
  document.body.classList.add('guest');
  document.body.classList.remove('open');
  Snd.pour();
  if (b && b.song) {
    return song(say);
  }
  speak(say, { top: 1 });
  $('#talk').scrollTop = 0;
  if (S.night === 1 && S.i === 0) {
    const t = document.createElement('p');
    t.id = 'tip';
    t.textContent = TIPS.first;
    $('#talk').append(t);
  }
  tray();
  acts();
}
function askMore() {
  if (!sips || !asks.length) {
    return;
  }
  sips--;
  speak([asks.shift()]);
  tray();
  acts();
}
function tell(id) {
  if (!sips || !who) {
    return;
  }
  const t = T_(id);
  const k = who;
  sel = null;
  document.body.classList.remove('open');
  if (t.f === k) {
    speak([PP[k] && PP[k].cat ? 's|貓看看你。你剛剛在說牠。' : 'n|「……這是我跟你說的吧。」'], {});
    tray();
    return;
  }
  sips--;
  const me = document.createElement('p');
  me.className = 'me';
  me.textContent = '你說起：' + t.t;
  $('#talk').append(me);
  let r = null;
  if (PP[k]) {
    const h = PP[k].hear[id];
    r = h && h();
    if (!r && k === 'huan' && !t.sec && S.heard.o_story && !S.huanhurt) {
      if (S.walled.includes(id)) {
        r = { m: 'n', p: ['「這件講過了。」他說。「牆記性很好。」'] };
      } else {
        r = {
          m: 's',
          p: ['「這個好。」他嘴唇動了動，在背。「明天講給牆聽。」'],
          do: () => {
            S.wall++;
            S.walled.push(id);
            if (WALL[id]) {
              S.lastwall = id;
            }
            if (S.wall === 3) {
              tieNow(['huan', 'you', '講給牆聽', '老環每天在宮牆外面，講一件城裡的事。']);
            }
          },
        };
      }
    }
    if (!r && PP[k].cat) {
      r = { m: 'd', p: [pick(GEN.cat)] };
    }
  } else {
    const f = FO(k);
    if (t.q && t.q === f.k) {
      r = {
        m: 's',
        p: [
          `「${TR[t.q].s}？」${fem(k) ? '她' : '他'}點點頭。「叫${fem(t.f) ? '她' : '他'}明天來找我。」`,
        ],
        fx: t.f,
      };
    } else if (t.tr && f.q === t.tr) {
      r = { m: 's', p: [she(k, TR[f.q].ok)], fx: k, by: t.f };
    }
  }
  if (r && r.fx) {
    const a = FO(r.fx);
    const q = a.q;
    const by = r.by || k;
    a.fix = q;
    a.q = null;
    const nn = nm(r.fx);
    r.tie = [r.fx, by, TR[q].l, `${nn}家的事，是${TR[q].n}${nm(by)}幫的忙。`];
  }
  if (!r) {
    r = {
      m: t.sec ? 'w' : 'n',
      p: [
        ((x) => ((PP[k] && fem(k)) || fem(k) ? x.replace(/他/g, '她') : x))(
          pick(GEN[t.sec ? 'sec' : t.need ? 'need' : 'fact']),
        ),
      ],
    };
  }
  const n0 = S.ties.length;
  r.do && r.do();
  r.tie && tieNow(r.tie);
  addCard(r.card);
  const d = speak(r.p.map((x, i) => (i ? x : (r.m || 'n') + '|' + x)));
  requestAnimationFrame(() => me.scrollIntoView({ block: 'start', behavior: 'smooth' }));
  if (S.ties.length > n0) {
    S.ties.slice(n0).forEach((t, i) => tms.push(setTimeout(() => tieCard(t), d + i * 500)));
  }
  tidy();
  lit();
  tray();
  acts();
}
const head = (k, s = 64) =>
  k === 'you'
    ? `<svg viewBox="-60 -60 120 120" width="${s}" height="${s}"><circle r="56" fill="#f3e6c8"/><path d="M-26 -14H26Q24 22 8 22H-8Q-24 22 -26 -14Z" fill="#8c5a34"/><path d="M-12 -26q-6 -8 0 -16M6 -26q-6 -8 0 -16" stroke="#8c5a34" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`
    : `<svg viewBox="${PP[k] && PP[k].cat ? '-88 -246 176 176' : '-104 -398 208 208'}" width="${s}" height="${s}"><circle cx="0" cy="${PP[k] && PP[k].cat ? -158 : -294}" r="${PP[k] && PP[k].cat ? 86 : 102}" fill="#e9dcc0"/><g clip-path="url(#${PP[k] && PP[k].cat ? 'hc' : 'hp'})">${draw(k, 'n')}</g></svg>`;
function tieCard(t) {
  Snd.pluck(293.7);
  Snd.pluck(440, 0.22);
  const e = document.createElement('div');
  e.className = 'tie';
  e.innerHTML = `<div><span>${head(t[0], 72)}<i>${esc(nm(t[0]))}</i></span><svg class="th" viewBox="0 0 160 60" preserveAspectRatio="none"><path d="M0 26Q40 52 80 30T160 26" pathLength="1"/></svg><b>${esc(t[2])}</b><span>${head(t[1], 72)}<i>${esc(nm(t[1]))}</i></span></div>`;
  $('#talk').append(e);
  e.scrollIntoView({ block: 'end', behavior: 'smooth' });
}
function song(say) {
  sips = 0;
  asks = [];
  let d = speak(say, { top: 1 });
  const best = shuf(S.ties.filter((t) => t[3]))
    .sort((a, b) => (PP[b[0]] && PP[b[1]] ? 1 : 0) - (PP[a[0]] && PP[a[1]] ? 1 : 0))
    .slice(0, 6);
  const box = document.createElement('div');
  box.className = 'song';
  $('#talk').append(box);
  best.forEach((t, i) => {
    tms.push(
      setTimeout(
        () => {
          const p = document.createElement('p');
          p.textContent = t[3].replace(/。$/, '');
          box.append(p);
          p.scrollIntoView({ block: 'end', behavior: 'smooth' });
          Snd.pluck([220, 246.9, 293.7, 329.6, 293.7, 220][i]);
          Snd.pluck([110, 146.8, 146.8, 164.8, 146.8, 110][i], 0.05);
        },
        d + 600 + i * 1500,
      ),
    );
  });
  d += 1200 + best.length * 1500;
  tray();
  $('#acts').innerHTML = '';
  bowl();
  tms.push(
    setTimeout(() => {
      const t = tms;
      speak([
        'n|「這些人，都以為是自己遇到的。」',
        '「最後一句要唱主角的名字。唱到那裡我才發現……」她看著你。「你叫什麼？」',
      ]);
      const a = $('#acts');
      a.innerHTML = `<input id="nm" maxlength="6" aria-label="你的名字" placeholder="你叫什麼"><button class="main">告訴她</button>`;
      const go = () => {
        const v = $('#nm')
          .value.replace(/[\s<>"&]/g, '')
          .slice(0, 6);
        if (!v) {
          $('#nm').focus();
          return;
        }
        S.name = v;
        tieNow(['qiu', 'you', '一首歌', `秋娘唱了一首歌，主角叫${v}。`]);
        const d = speak([`s|「${esc(v)}。」她念了一次，輕輕撥了一下弦。「好唱。」`]);
        setTimeout(() => tieCard(S.ties[S.ties.length - 1]), d);
        acts();
      };
      a.querySelector('button').onclick = go;
      $('#nm').onkeydown = (e) => e.key === 'Enter' && go();
    }, d),
  );
}
function leave() {
  tms.forEach(clearTimeout);
  const k = who;
  who = null;
  document.body.classList.remove('open');
  $('#guest').setAttribute('class', 'out');
  $('#acts').innerHTML = '';
  sel = null;
  const l =
    k === 'cat'
      ? '貓跳下櫃臺，尾巴豎得很直。'
      : fem(k)
        ? pick(LEAVE).replace(/他/g, '她')
        : pick(LEAVE);
  $('#talk').innerHTML = `<p class="off">${l}</p>`;
  $('#place').textContent = '';
  $('#when').textContent = '';
  bowl();
  setTimeout(() => {
    document.body.classList.remove('guest');
    S.i++;
    S.i < S.q.length ? visit() : close_();
  }, 1150);
}

// ---------- 開攤、收攤 ----------
function open_() {
  S.night++;
  S.i = 0;
  S.tonight = [];
  S.newc = [];
  const d = day();
  let ex = '';
  if (S.luN && !S.posted && S.night >= S.luN + 2) {
    S.posted = 1;
    S.zfate = S.toldz ? 'ok' : S.panic ? 'half' : 'bad';
    S.lfate = S.toldl || S.lsold ? 'ok' : S.panic ? 'half' : 'bad';
    ex = S.panic
      ? '聽說昨天瓦子裡，那個說笑話的沒有說笑話。他說完，全場站起來就往外跑。今天榷貨務門口果然貼了告示。'
      : '今天下午，榷貨務門口貼了一張告示。今晚從橋上走過的人，比平常少說話。';
  }
  S.q = plan();
  tidy();
  addCard(d[4]);
  save();
  dawn(d, ex);
}
function dawn(d, ex) {
  who = null;
  scene();
  $('#guest').setAttribute('class', '');
  $('#guest').innerHTML = '';
  document.body.classList.remove('guest', 'open');
  $('#place').textContent = d[0];
  $('#when').textContent =
    year() > 1 ? `第${'零一二三四五六七八九十'[year()] || year()}年` : '三更';
  $('#talk').innerHTML = '';
  speak(
    [
      d[3],
      ...(ex ? [ex] : []),
      ...(S.night === 1
        ? [
            '你提著一把瓶子、一疊碗，在橋頭站定。這座城裡，每個走夜路的人都認得你。不過沒有人知道你叫什麼。',
          ]
        : []),
    ],
    { top: 1 },
  );
  $('#talk').scrollTop = 0;
  sips = 0;
  tray();
  bowl();
  $('#acts').innerHTML = '<button class="main">把水燒上</button>';
  $('#acts button').onclick = () => {
    Snd.init();
    visit();
  };
}
function close_() {
  who = null;
  sips = 0;
  const g = GIFT.find((g) => S.ties.length >= g.at && !S.gifts.includes(g.k));
  const t = S.tonight;
  if (g) {
    S.gifts.push(g.k);
  }
  S.i = S.q.length;
  save();
  scene();
  $('#place').textContent = '收攤';
  $('#when').textContent = day()[0];
  $('#talk').innerHTML = '';
  const L = [
    t.length
      ? `今晚你牽了${t.length === 1 ? '一條線' : t.length + ' 條線'}。`
      : pick([
          '今晚沒有牽上什麼。茶倒是賣完了。',
          '今晚大家都只是坐一坐。這樣也好。',
          '你把今晚聽到的又想了一遍。有些事要等對的人來。',
        ]),
  ];
  speak([...L, ...t.map((x) => x[3]), ...(g ? [g.p, `<strong>${g.t}</strong>　${g.e}`] : [])], {
    top: 1,
  });
  if (S.newc.length) {
    const e = document.createElement('div');
    e.className = 'cards';
    e.innerHTML = '<h3>今晚的見聞</h3>' + S.newc.map(cardHtml).join('');
    $('#talk').append(e);
  }
  $('#talk').scrollTop = 0;
  tray();
  bowl();
  $('#acts').innerHTML =
    '<button class="main">睡一覺，下一晚再來</button><button class="q">看街坊圖</button>';
  const b = $$('#acts button');
  b[0].onclick = () => {
    Snd.bell();
    open_();
  };
  b[1].onclick = web;
}
const cardHtml = (k) => {
  const c = CARD[k];
  return `<details><summary>${c[0]}</summary><blockquote>${c[1]}</blockquote><p>${c[2]}</p><cite>${c[3]}</cite></details>`;
};
