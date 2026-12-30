// ---------- 畫圖的零件 ----------
// 白天的顏色畫在 base，燈光畫在 L（疊在夜色上面）
let L = [];
let W = [];
let F = [];
let split = 0; // L 燈光、W 窗光、F 前景人物
const front = (s) => (split ? (F.push(s), '') : s);
const C = {
  snow: '#eef4f5',
  shade: '#c3d5d9',
  roof: '#3b5058',
  roof2: '#52676e',
  wall: '#e6dccd',
  wall2: '#cfc3b1',
  wood: '#7c4a38',
  wood2: '#5b3429',
  ink: '#22313a',
  far: '#a9c0c4',
  far2: '#8faab0',
  skin: '#e6bf9f',
  plum: '#bb2f55',
  cel: '#7fa9a8',
  cel2: '#5b8788',
  gold: '#d3a54c',
  lamp: '#ffd596',
  stone: '#a7b3b3',
  ice: '#cfe3e8',
};
const ROBE = [
  '#5f8f93',
  '#a8684f',
  '#44606b',
  '#d9cfbd',
  '#7d6a8a',
  '#87966f',
  '#b98a4e',
  '#8c9aa0',
];
const R = (x, y, w, h, f, o = '') =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const P = (d, f, o = '') => `<path d="${d}" fill="${f}" ${o}/>`;
const E = (x, y, a, b, f, o = '') =>
  `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const Ln = (d, c, w = 2, o = '') =>
  `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${o}/>`;
const G = (x, y, s, c, o = '') => `<g transform="translate(${x} ${y}) scale(${s})" ${o}>${c}</g>`;
let seed = 7;
const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const rr = (a, b) => a + rnd() * (b - a);
const glow = (x, y, r, o = 0.55) =>
  L.push(`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#gl)" opacity="${o}"/>`);

function roof(x, y, w, h, o = {}) {
  const k = o.k ?? Math.min(26, w * 0.12);
  const t = o.t ?? 0.2;
  const c = o.c || C.roof;
  const a = x - k;
  const b = x + w + k;
  const l = x + w * t;
  const r = x + w * (1 - t);
  const d = `M${a} ${y - 5}Q${x + w * 0.1} ${y - h * 0.18} ${l} ${y - h}L${r} ${y - h}Q${x + w * 0.9} ${y - h * 0.18} ${b} ${y - 5}L${b - 5} ${y + 3}Q${x + w / 2} ${y - 1} ${a + 5} ${y + 3}Z`;
  let s = P(d, c);
  // 雪
  const n = Math.max(4, Math.round(w / 34));
  let e = `M${a + 2} ${y - 6}Q${x + w * 0.1} ${y - h * 0.2} ${l} ${y - h - 3}L${r} ${y - h - 3}Q${x + w * 0.9} ${y - h * 0.2} ${b - 2} ${y - 6}`;
  for (let i = n; i > 0; i--) {
    const x1 = a + ((b - a) * (i - 1)) / n;
    const xm = a + ((b - a) * (i - 0.5)) / n;
    e += `Q${xm} ${y - h * (0.2 + 0.16 * ((i * 7) % 3))} ${x1 + 2} ${y - 6}`;
  }
  s += P(e + 'Z', C.snow);
  s +=
    P(`M${l - 7} ${y - h - 9}q5 1 7 6L${r} ${y - h - 3}q2-5 7-6l-2 9H${l - 5}Z`, C.roof2) +
    R(l, y - h - 6, r - l, 4, C.snow);
  return s;
}
function win(x, y, w, h, lit = 1) {
  const s = R(x, y, w, h, C.wood2) + R(x + 2, y + 2, w - 4, h - 4, '#f3ead8');
  const n = Math.max(2, Math.round(w / 11));
  if (lit) {
    W.push(
      `<rect x="${x + 2}" y="${y + 2}" width="${w - 4}" height="${h - 4}" fill="${C.lamp}" class="lit"/>`,
    );
  }
  let g = '';
  for (let i = 1; i < n; i++) {
    g += `M${x + (w * i) / n} ${y}v${h}`;
  }
  g += `M${x} ${y + h * 0.38}h${w}`;
  const line = Ln(g, C.wood2, 1.6);
  if (lit) {
    W.push(`<g opacity=".8">${line}</g>`);
  }
  return s + line;
}
function house(x, y, w, h, o = {}) {
  // y = 地面
  let s = R(x, y - h, w, h, o.wall || C.wall) + R(x, y - 9, w, 9, C.stone);
  const n = o.n || Math.max(2, Math.round(w / 70));
  const cw = w / n;
  for (let i = 0; i < n; i++) {
    const cx = x + cw * i;
    if (o.door === i) {
      s +=
        R(cx + cw * 0.2, y - h * 0.72, cw * 0.6, h * 0.72, o.open ? '#2c2320' : C.wood) +
        Ln(`M${cx + cw * 0.5} ${y - h * 0.7}V${y}`, C.wood2, 1.5);
    } else if (o.open === 2) {
      s += R(cx + 5, y - h * 0.78, cw - 10, h * 0.78 - 9, '#33272a');
      W.push(
        `<rect x="${cx + 5}" y="${y - h * 0.78}" width="${cw - 10}" height="${h * 0.78 - 9}" fill="#ffc477" class="lit" style="--k:.55"/>`,
      );
    } else {
      s += win(cx + cw * 0.14, y - h * 0.74, cw * 0.72, h * 0.42, o.lit ?? 1);
    }
  }
  for (let i = 0; i <= n; i++) {
    s += R(x + cw * i - 3, y - h, 6, h, o.col || C.wood);
  }
  s += R(x - 6, y - h - 5, w + 12, 8, o.col || C.wood);
  return s + roof(x, y - h - 3, w, o.r || h * 0.5, o.rf || {});
}
function lantern(x, y, r = 8, c = C.plum) {
  glow(x, y, r * 5.2);
  L.push(
    `<g class="sw" style="transform-origin:${x}px ${y - r * 2}px">${Ln(`M${x} ${y - r * 2}V${y - r}`, '#4a2c26', 1.4)}${E(x, y, r, r * 1.12, c)}${E(x, y, r * 0.55, r * 0.95, '#ff9d7c', 'opacity=".75"')}${R(x - r * 0.45, y - r * 1.32, r * 0.9, r * 0.3, C.gold)}${R(x - r * 0.45, y + r * 1.02, r * 0.9, r * 0.3, C.gold)}</g>`,
  );
  return '';
}
function sign(x, y, t, c = C.cel2, f = '#fff') {
  const h = t.length * 17 + 14;
  return (
    Ln(`M${x} ${y - 6}h26`, C.wood2, 3) +
    R(x + 2, y, 22, h, c) +
    P(`M${x + 2} ${y + h}h22l-5 9-6-6-6 6Z`, c) +
    [...t]
      .map(
        (z, i) =>
          `<text x="${x + 13}" y="${y + 19 + i * 17}" text-anchor="middle" font-size="15" fill="${f}" class="k">${z}</text>`,
      )
      .join('')
  );
}
function board(x, y, t, w = t.length * 20 + 18) {
  return front(
    R(x - w / 2, y, w, 26, C.wood2) +
      R(x - w / 2 + 3, y + 3, w - 6, 20, C.gold) +
      `<text x="${x}" y="${y + 19}" text-anchor="middle" font-size="16" letter-spacing="2" fill="#3a1f18" class="k">${t}</text>`,
  );
}
// 人：x 中心，y 腳底
function man(x, y, o = {}) {
  const r = o.r || ROBE[0];
  const s = o.s || 1;
  const f = o.f ? -1 : 1;
  let b = '';
  const long = o.long ?? 1;
  const hem = long ? -4 : -18;
  b += E(0, 0, 15, 3.4, '#22313a', 'opacity=".18"');
  b += R(-7, hem - 2, 5, -hem + 1, C.ink) + R(2, hem - 2, 5, -hem + 1, C.ink);
  b += P(`M-8 -47Q-15 -24 -13 ${hem}Q0 ${hem + 4} 13 ${hem}Q15 -24 8 -47Q0 -52 -8 -47Z`, r);
  b += P(`M-3 -49L2 -36L6 -48Z`, '#f3efe6') + R(-12, -29, 24, 4, o.belt || C.ink, 'opacity=".75"');
  const arm = o.arm || 'd';
  if (arm === 'd') {
    b +=
      P('M-8 -46Q-17 -38 -14 -22L-8 -23Q-9 -35 -5 -42Z', r, 'stroke="#0002"') +
      P('M8 -46Q17 -38 14 -22L8 -23Q9 -35 5 -42Z', r, 'stroke="#0002"');
  }
  if (arm === 'f') {
    b +=
      P('M-6 -46Q-8 -34 4 -30L16 -31L17 -25L2 -24Q-12 -28 -10 -44Z', r, 'stroke="#0002"') +
      E(18, -28, 3, 3, C.skin);
  }
  if (arm === 'u') {
    b +=
      P('M6 -46Q16 -50 18 -62L23 -60Q23 -44 9 -37Z', r, 'stroke="#0002"') +
      E(21, -63, 3, 3, C.skin) +
      P('M-8 -46Q-17 -38 -14 -22L-8 -23Q-9 -35 -5 -42Z', r, 'stroke="#0002"');
  }
  b += E(0, -58, 7.6, 8.6, C.skin);
  const h = o.h || 'f';
  const hc = o.hc || C.ink;
  if (h === 'f') {
    b +=
      P('M-8.5 -60Q-8 -68 -3 -69L-3 -74Q3 -77 6 -72L7 -67Q9 -64 8.5 -60Q0 -64 -8.5 -60Z', hc) +
      Ln('M-8 -62Q-15 -60 -16 -54', hc, 1.6);
  }
  if (h === 'g') {
    b +=
      P('M-8.5 -60Q-9 -72 0 -72Q9 -72 8.5 -60Q0 -64 -8.5 -60Z', hc) +
      R(-25, -65, 17, 2.6, hc) +
      R(8, -65, 17, 2.6, hc);
  } // 官帽
  if (h === 's') {
    b +=
      P('M-19 -61Q0 -82 19 -61Q0 -66 -19 -61Z', '#c8a86a') +
      P('M-16 -64Q0 -82 16 -64Q0 -72 -16 -64Z', C.snow);
  } // 斗笠積雪
  if (h === 'w') {
    b +=
      P('M-8.5 -57Q-11 -70 0 -69Q11 -70 8.5 -57Q6 -65 0 -65Q-6 -65 -8.5 -57Z', hc) +
      E(0, -74, 6, 6, hc) +
      E(6, -73, 2.4, 2.4, C.plum);
  }
  if (h === 'c') {
    b +=
      P('M-8 -60Q-8 -68 0 -68Q8 -68 8 -60Q0 -64 -8 -60Z', hc) +
      E(-7, -69, 3, 3, hc) +
      E(7, -69, 3, 3, hc);
  }
  if (h === 'b') {
    b += P('M-7.4 -60Q-7 -67 0 -67Q7 -67 7.4 -60Q0 -65 -7.4 -60Z', '#d4ab8b');
  }
  if (h === 'm') {
    b +=
      P('M-7 -68Q-15 -74 -13 -84Q-9 -76 -2 -72ZM7 -68Q15 -74 13 -84Q9 -76 2 -72Z', '#f1e6c8') +
      P('M-10 -68Q0 -74 10 -68L10 -54Q0 -42 -10 -54Z', o.hm || '#cf3b34') +
      E(-4.4, -60, 3.1, 2.7, '#fff') +
      E(4.4, -60, 3.1, 2.7, '#fff') +
      E(-4, -60, 1.3, 1.6, C.ink) +
      E(4, -60, 1.3, 1.6, C.ink) +
      Ln('M-8.5 -65l6 2.4M8.5 -65l-6 2.4', C.ink, 1.8) +
      P('M-6 -53H6Q0 -47 -6 -53Z', '#2a1a1a') +
      P('M-5 -53l1.3 4 1.3 -4ZM2.4 -53l1.3 4 1.3 -4Z', '#fff');
  }
  b += o.x || '';
  const z = `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${b}</g>`;
  return o.raw ? z : front(z);
}
const kid = (x, y, o = {}) => man(x, y, { h: 'c', s: 0.62, ...o });
const pole = (a, b) =>
  Ln('M-34 -47Q0 -54 34 -47', C.wood, 3) + G(-34, -47, 1, a) + G(34, -47, 1, b);
const basket = (c = '#c79a5b', top = '') =>
  Ln('M0 0L-10 26M0 0L10 26', C.wood2, 1.2) +
  top +
  P('M-13 26H13L10 42H-10Z', c) +
  Ln('M-12 31H12M-11 36H11', C.wood2, 1);
const fishTop = P('M-9 26q2-9 5-3q3-9 5-2q4-7 6 5z', '#8fa9b3');
function cat(x, y, s = 1, o = {}) {
  return front(
    G(
      x,
      y,
      s,
      E(0, 0, 13, 2.6, '#22313a', 'opacity=".18"') +
        P('M-9 0Q-13 -14 -3 -17Q6 -17 8 0Z', o.c || '#e8e2d8') +
        P('M-8 -10Q-11 -14 -4 -17L0 -14Z', '#c9803f') +
        Ln('M-9 -2Q-19 -3 -17 -13', o.c2 || '#c9803f', 3.2) +
        E(4, -20, 6.4, 5.8, o.c || '#e8e2d8') +
        P('M-1 -24l0 -6 5 3zM5 -26l5 -3 0 6z', '#c9803f') +
        E(2.4, -20, 0.9, 1.2, C.ink) +
        E(7, -20, 0.9, 1.2, C.ink) +
        Ln('M4 -18h1.4', C.plum, 1.2),
    ),
  );
}
function horse(x, y, s = 1, c = '#8a5a44', o = '') {
  return front(
    `<g transform="translate(${x} ${y}) scale(${s})">` +
      E(0, 0, 46, 5, '#22313a', 'opacity=".18"') +
      Ln('M-26 -34L-30 -2M-16 -32L-14 -2M22 -34L18 -2M31 -36L37 -4', c, 6.5) +
      P('M-36 -52Q-38 -32 -20 -30Q4 -26 28 -32Q40 -40 36 -54Q10 -48 -10 -56Q-30 -60 -36 -52Z', c) +
      P('M26 -48Q38 -62 42 -82L50 -90L52 -82L66 -68Q68 -61 60 -61L50 -66Q46 -46 34 -38Z', c) +
      P('M27 -50Q36 -64 41 -84L46 -88Q44 -66 34 -46Z', '#2b2422') +
      Ln('M-36 -52Q-48 -44 -44 -20', '#2b2422', 6) +
      E(56, -74, 1.6, 1.8, '#111') +
      P('M-14 -57H12L10 -44Q0 -40 -12 -44Z', C.plum) +
      o +
      '</g>',
  );
}
function stall(x, y, w, o = {}) {
  let s =
    R(x + 3, y - 92, 4, 92, C.wood2) +
    R(x + w - 7, y - 92, 4, 92, C.wood2) +
    R(x, y - 34, w, 30, o.c || C.wood) +
    R(x - 4, y - 38, w + 8, 6, C.wood2);
  s += P(
    `M${x - 14} ${y - 84}L${x + 6} ${y - 106}H${x + w - 6}L${x + w + 14} ${y - 84}Z`,
    o.top || C.cel2,
  );
  const n = Math.round(w / 16);
  for (let i = 0; i < n; i++) {
    s += P(
      `M${x - 14 + ((w + 28) * i) / n} ${y - 84}h${(w + 28) / n}q${-(w + 28) / n / 2} 9 ${-(w + 28) / n} 0Z`,
      i % 2 ? C.snow : o.top || C.cel2,
    );
  }
  s += P(
    `M${x + 4} ${y - 104}Q${x + w / 2} ${y - 116} ${x + w - 4} ${y - 104}Q${x + w / 2} ${y - 100} ${x + 4} ${y - 104}Z`,
    C.snow,
  );
  const g = o.g || 'bun';
  for (let i = 0; i < Math.floor((w - 14) / 17); i++) {
    const cx = x + 16 + i * 17;
    s +=
      g === 'bun'
        ? E(cx, y - 43, 7, 6, '#f6efe0') + Ln(`M${cx - 2} ${y - 47}l2 2 2-2`, C.stone, 1)
        : g === 'bowl'
          ? P(`M${cx - 7} ${y - 46}h14q-1 8 -7 8t-7 -8Z`, C.ice)
          : g === 'fruit'
            ? E(cx, y - 43, 5.6, 5.4, [C.gold, C.plum, '#8fa35c'][i % 3])
            : g === 'meat'
              ? R(cx - 6, y - 46, 12, 8, ['#a5523f', '#d8a08a'][i % 2], 'rx="3"')
              : R(cx - 6, y - 48, 12, 10, [C.plum, C.cel, C.gold][i % 3]);
  }
  if (o.l !== 0) {
    lantern(x + 4, y - 74, o.lr || 7);
    lantern(x + w - 4, y - 74, o.lr || 7);
  }
  glow(x + w / 2, y - 52, w * 0.6, 0.35);
  return front(s);
}
const steam = (x, y, n = 3) => {
  for (let i = 0; i < n; i++) {
    L.push(
      `<path class="stm" style="animation-delay:${-i * 1.3}s" d="M${x + i * 9 - 9} ${y}q-7 -10 0 -20t0 -20" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".0"/>`,
    );
  }
  return '';
};
function tree(x, y, s = 1) {
  return G(
    x,
    y,
    s,
    Ln(
      'M0 0Q-4 -40 2 -78M0 -40Q-20 -58 -30 -84M1 -52Q22 -66 30 -98M-14 -60Q-26 -62 -38 -60M2 -78Q-6 -96 -4 -116M16 -72Q30 -74 42 -72M2 -78Q12 -92 14 -110',
      C.wood2,
      5,
    ) +
      Ln(
        'M1 -80Q-8 -97 -6 -117M-1 -43Q-21 -61 -31 -86M2 -56Q21 -69 28 -98M-15 -63Q-27 -65 -38 -63M17 -75Q30 -77 41 -75',
        C.snow,
        2.4,
      ),
  );
}
const willow = (x, y, s = 1) => {
  let d = '';
  for (let i = 0; i < 11; i++) {
    const a = -46 + i * 9;
    d += `M${a * 0.35} ${-104 - 8 * Math.cos(a / 22)}Q${a * 0.9} ${-108} ${a} ${-60 + ((i * 13) % 19)}`;
  }
  return G(
    x,
    y,
    s,
    Ln('M0 0Q6 -50 -2 -104', C.wood2, 8) +
      Ln(d, '#7a8a7b', 1.6) +
      Ln('M-3 -100Q-4 -60 2 -10', C.snow, 2),
  );
};
function skyline(o = {}) {
  seed = o.seed || 11;
  let s = ''; // 遠處的城
  for (let i = 0; i < 17; i++) {
    const x = -20 + i * 76 + rr(-10, 10);
    const w = rr(60, 96);
    const h = rr(18, 36);
    s +=
      R(x, 330 - h, w, 140, C.far) +
      P(
        `M${x - 10} ${330 - h}Q${x + w * 0.15} ${326 - h - 6} ${x + w * 0.25} ${318 - h - 8}H${x + w * 0.75}Q${x + w * 0.85} ${326 - h - 6} ${x + w + 10} ${330 - h}Z`,
        C.far2,
      ) +
      R(x + w * 0.25, 315 - h - 8, w * 0.5, 4, C.snow);
  }
  // 開寶寺塔
  if (o.pag !== 0) {
    const px = o.pag || 250;
    for (let i = 0; i < 9; i++) {
      const w = 54 - i * 4;
      const y = 330 - i * 21;
      s +=
        R(px - w / 2, y - 20, w, 20, C.far) +
        P(
          `M${px - w / 2 - 7} ${y - 18}L${px - w / 2 + 4} ${y - 25}H${px + w / 2 - 4}L${px + w / 2 + 7} ${y - 18}Z`,
          C.far2,
        ) +
        R(px - w / 2 + 4, y - 26, w - 8, 2.5, C.snow);
    }
    s += P(`M${px - 5} 142L${px} 118L${px + 5} 142Z`, C.far2);
  }
  return s + R(0, 340, 1200, 140, C.shade);
}
const ground = (y = 404, c = C.snow) =>
  P(`M0 ${y}Q200 ${y - 9} 420 ${y}T800 ${y - 2}T1200 ${y}V480H0Z`, c) +
  Ln(
    `M60 ${y + 26}q60 -6 120 0M330 ${y + 42}q70 -7 150 0M700 ${y + 24}q60 -6 130 0M960 ${y + 44}q60 -6 120 0`,
    C.shade,
    3,
  );
const moon = (x, y) => {
  L.push(
    `<g class="moon"><circle cx="${x}" cy="${y}" r="60" fill="url(#gl2)"/><path d="M${x - 14} ${y - 16}A22 22 0 1 0 ${x + 18} ${y + 12}A18 18 0 1 1 ${x - 14} ${y - 16}Z" fill="#f4f1df"/></g>`,
  );
  return '';
};
