// ---------- 橋頭的背景 ----------
const PAL = {
  w: { cap: '#eef4f5', gr: '#dfe9ec', sh: '#b9ccd2' },
  s: { cap: '#6d828a', gr: '#a9ad98', sh: '#8f9683' },
  u: { cap: '#64798a', gr: '#8fa08c', sh: '#74866f' },
  a: { cap: '#7a7f80', gr: '#b3a68d', sh: '#988a70' },
};
const mul = (a, b) =>
  '#' +
  [1, 3, 5]
    .map((i) =>
      Math.round((parseInt(a.slice(i, i + 2), 16) * parseInt(b.slice(i, i + 2), 16)) / 255)
        .toString(16)
        .padStart(2, '0'),
    )
    .join('');
let sea = '';
function scene() {
  const d = day();
  const z = d[1];
  const fest = ['正月十五', '除夕', '八月十五'].includes(d[0]);
  const key = d[0] + S.gifts.join();
  if (sea === key) {
    return;
  }
  sea = key;
  const p = PAL[z];
  C.snow = p.cap;
  C.shade = p.sh;
  L = [];
  W = [];
  F = [];
  seed = 7;
  split = 0;
  const leaf = (x, y, c, n = 26) => {
    seed = x;
    let t = '';
    for (let i = 0; i < n; i++) {
      t += E(x + rr(-52, 52), y - rr(58, 128), rr(5, 10), rr(4, 8), pickc(c, i), 'opacity=".9"');
    }
    return t;
  };
  const pickc = (c, i) => c[i % c.length];
  let s = skyline({ pag: 690, seed: 19 });
  s +=
    P('M0 366H1200V480H0Z', mul(z === 'w' ? '#cfe0e6' : '#7f9ea6', '#e6eef0')) +
    Ln('M260 396q60 -6 120 0M420 384q50 -5 110 0M760 392q60 -6 130 0', C.shade, 2.5);
  s +=
    P('M250 404Q500 250 750 404L722 404Q500 288 278 404Z', C.wood) +
    P('M250 404Q500 242 750 404L750 397Q500 234 250 397Z', z === 'w' ? C.snow : C.wood2);
  for (let i = 0; i <= 10; i++) {
    const t = i / 10;
    const x = 250 + 500 * t;
    const y = (1 - t) * (1 - t) * 398 + 2 * t * (1 - t) * 238 + t * t * 398;
    s += R(x - 2, y - 20, 4, 22, C.wood2);
  }
  s += Ln('M250 378Q500 216 750 378', C.plum, 3.4);
  s += ground(408, p.gr);
  s +=
    house(706, 416, 330, 136, { n: 4, door: 1, open: 2, rf: { t: 0.18 } }) +
    board(850, 262, '酒', 40) +
    lantern(735, 316, 9) +
    lantern(830, 316, 9) +
    lantern(925, 316, 9);
  s +=
    house(140, 416, 220, 112, { n: 3, door: 0, lit: z === 'u' ? 0 : 1 }) +
    lantern(352, 322, 8) +
    sign(372, 300, '茶', C.plum);
  s +=
    tree(398, 418, 1.15) +
    (z === 's'
      ? leaf(398, 418, ['#f0c6cf', '#e9aebb', '#f7e1e4'], 34)
      : z === 'u'
        ? leaf(398, 418, ['#5d7f5c', '#6f9468', '#4d6f55'], 40)
        : z === 'a'
          ? leaf(398, 418, ['#c9783a', '#b8562f', '#d59a47'], 24)
          : '');
  if (fest) {
    for (let i = 0; i < 9; i++) {
      const x = 330 + i * 68;
      lantern(x, 196 + Math.sin(i * 0.9) * 12, 8, [C.plum, '#c9702f', '#b5483f'][i % 3]);
    }
  }
  if (S.gifts.includes('light')) {
    s += Ln('M452 416V250H476', C.wood2, 5) + lantern(476, 276, 11, '#c9702f');
  }
  if (!d[2] || d[2] === 'fire' || d[2] === 'leaf') {
    const x = d[0] === '八月十五' ? 1 : 0;
    L.push(
      x
        ? `<circle cx="620" cy="70" r="110" fill="url(#gl2)"/><circle cx="620" cy="70" r="38" fill="#f4f1df"/>`
        : `<g transform="translate(-20 0)">${moon(640, 64) || ''}</g>`,
    );
  }
  const tint = fest ? '#6a7288' : '#4d6a84';
  const tn = (id, c) =>
    `<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="${parseInt(c.slice(1, 3), 16) / 255} 0 0 0 0 0 ${parseInt(c.slice(3, 5), 16) / 255} 0 0 0 0 0 ${parseInt(c.slice(5, 7), 16) / 255} 0 0 0 0 0 1 0"/></filter>`;
  $('#art').innerHTML =
    `<defs>${tn('ta', tint)}${tn('tg', '#e4d6cf')}<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#0b1726"/><stop offset=".8" stop-color="${fest ? '#4a3f52' : '#25465c'}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffc270" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa652" stop-opacity=".38"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient><radialGradient id="gl2"><stop offset="0" stop-color="#eef4e6" stop-opacity=".55"/><stop offset="1" stop-color="#eef4e6" stop-opacity="0"/></radialGradient></defs><rect x="-300" y="-100" width="1240" height="640" fill="url(#sk)"/><g transform="translate(-290 -16)"><g filter="url(#ta)">${s}</g>${W.join('')}${L.join('')}</g>`;
  // 櫃臺：爐子、湯瓶、碗
  const st = ol(2);
  $('#fore').innerHTML =
    `<circle cx="120" cy="470" r="190" fill="url(#gl)" opacity=".55"/>` +
    P('M-300 500H940V640H-300Z', '#5a3a2c') +
    P('M-300 500H940V512H-300Z', '#8a5b40') +
    Ln('M-300 545Q200 540 940 548M-300 584Q300 578 940 586', '#4a2e23', 2) +
    P('M64 432H150L142 502H72Z', '#4d5358', st) +
    E(107, 432, 43, 9, '#23262a', ol(1.6)) +
    E(98, 431, 10, 4, '#ff8a4d') +
    E(116, 433, 12, 4, '#ffb35c') +
    E(107, 429, 7, 3, '#ffd38a') +
    P('M84 424Q72 392 92 366L94 342H120L122 366Q142 392 130 424Z', '#6c8f8b', st) +
    P('M94 342H120L117 332H97Z', '#547672', st) +
    P('M78 400Q54 392 44 356L52 353Q62 380 82 384Z', '#6c8f8b', st) +
    Ln('M126 372Q156 366 152 396Q148 412 132 408', '#6c8f8b', 7) +
    Ln('M126 372Q156 366 152 396Q148 412 132 408', INK, 1.4) +
    Ln('M88 376Q106 384 126 376', '#89aba6', 2.4) +
    [0, 1, 2, 3]
      .map((i) =>
        P(
          `M${520} ${492 - i * 9}h52q-3 10 -14 13h-24q-11 -3 -14 -13Z`,
          ['#dfe7e2', '#cfdad6'][i % 2],
          ol(1.4),
        ),
      )
      .join('') +
    `<g id="cupg">` +
    P('M300 484h64q-4 22 -20 26h-24q-16 -4 -20 -26Z', '#e3e9e3', st) +
    E(332, 484, 32, 7, '#a86a34', ol(1.6)) +
    '</g>' +
    (S.gifts.includes('book')
      ? P('M206 486L262 480L268 500L210 506Z', '#3f6673', st) +
        P('M214 490L234 488L236 495L216 497Z', '#f1eadd')
      : '');
  let e = '';
  [0, 1, 2].forEach(
    (i) =>
      (e += `<path class="stm" style="animation-delay:${-i * 1.3}s" d="M${98 + i * 9} 326q-8 -12 0 -24t0 -24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path class="stm" style="animation-delay:${-i * 1.1 - 0.5}s" d="M${322 + i * 10} 476q-7 -9 0 -18t0 -18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`),
  );
  $('#fore').innerHTML += e;
  Sky.set(d[2]);
}
const Sky = (() => {
  const cv = $('#sky');
  const x = cv.getContext('2d');
  let k = '';
  let w = 0;
  let h = 0;
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const f = Array.from({ length: 110 }, () => ({
    x: Math.random(),
    y: Math.random(),
    r: Math.random(),
    p: Math.random() * 6,
  }));
  const size = () => {
    const r = cv.getBoundingClientRect();
    const d = Math.min(2, devicePixelRatio || 1);
    w = r.width;
    h = r.height;
    cv.width = w * d;
    cv.height = h * d;
    x.setTransform(d, 0, 0, d, 0, 0);
    if (still) {
      paint(0);
    }
  };
  const N = { snow: 110, rain: 90, petal: 26, leaf: 14, fire: 16 };
  const V = { snow: 0.06, rain: 1.15, petal: 0.055, leaf: 0.07, fire: 0 };
  const paint = (t) => {
    x.clearRect(0, 0, w, h);
    const n = N[k] || 0;
    for (let i = 0; i < n; i++) {
      const a = f[i];
      const X = a.x * w;
      const Y = a.y * h;
      x.globalAlpha = 0.4 + a.r * 0.5;
      if (k === 'snow') {
        x.fillStyle = '#fff';
        x.beginPath();
        x.arc(X, Y, 0.8 + a.r * 2.2, 0, 7);
        x.fill();
      }
      if (k === 'rain') {
        x.globalAlpha = 0.16 + a.r * 0.2;
        x.strokeStyle = '#cfe3ee';
        x.lineWidth = 1.2;
        x.beginPath();
        x.moveTo(X, Y);
        x.lineTo(X - 3, Y + 15 + a.r * 10);
        x.stroke();
      }
      if (k === 'petal' || k === 'leaf') {
        x.save();
        x.translate(X, Y);
        x.rotate(a.p + (t / 900) * (a.r > 0.5 ? 1 : -1));
        x.fillStyle =
          k === 'petal' ? ['#f3c9d2', '#eab0be'][i % 2] : ['#c9783a', '#d59a47', '#a8482c'][i % 3];
        x.beginPath();
        x.ellipse(0, 0, k === 'petal' ? 4 : 7, k === 'petal' ? 2.4 : 3.4, 0, 0, 7);
        x.fill();
        x.restore();
      }
      if (k === 'fire') {
        x.globalAlpha = Math.max(0, Math.sin(t / 700 + a.p * 3)) * 0.9;
        x.fillStyle = '#e6f29a';
        x.beginPath();
        x.arc(X, h * 0.35 + a.y * h * 0.5, 2.2, 0, 7);
        x.fill();
      }
    }
    x.globalAlpha = 1;
  };
  let last = 0;
  const tick = (t) => {
    const d = Math.min(0.05, (t - last) / 1000);
    last = t;
    f.forEach((a) => {
      a.y += (V[k] || 0) * d * (0.7 + a.r * 0.6);
      a.x +=
        k === 'rain'
          ? -0.02 * d
          : Math.sin(t / 1700 + a.p) *
            0.0004 *
            (k === 'leaf' || k === 'petal' ? 2.4 : k === 'fire' ? 1.6 : 0.7);
      if (a.y > 1.03) {
        a.y = -0.03;
        a.x = Math.random();
      }
    });
    if (!document.hidden) {
      paint(t);
    }
    requestAnimationFrame(tick);
  };
  new ResizeObserver(size).observe(cv);
  if (!still) {
    requestAnimationFrame(tick);
  }
  return {
    set: (v) => {
      k = v;
      if (still) {
        paint(0);
      }
    },
  };
})();

new ResizeObserver(() => {
  const r = $('#stage').getBoundingClientRect();
  const w = Math.max(500, Math.min(1160, (600 * r.width) / Math.max(1, r.height)));
  $$('#stage>svg').forEach((e) => e.setAttribute('viewBox', `${320 - w / 2} 0 ${w} 600`));
}).observe($('#stage'));
