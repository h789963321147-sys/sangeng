// ---------- 街坊圖 ----------
function web() {
  const ids = [
    ...new Set([
      ...S.ties.flatMap((t) => [t[0], t[1]]),
      ...Object.keys(S.last).filter((k) => PP[k]),
    ]),
  ];
  const n = ids.length;
  const W = 900;
  const H = Math.max(560, Math.min(900, 300 + n * 22));
  const tied = new Set(S.ties.flatMap((t) => [t[0], t[1]]));
  const P0 = ids.map((k, i) => {
    const a = i * 2.399;
    const r = 36 * Math.sqrt(i + 0.5);
    return { k, x: W / 2 + Math.cos(a) * r * 1.3, y: H / 2 + Math.sin(a) * r };
  });
  const ix = Object.fromEntries(ids.map((k, i) => [k, i]));
  const ed = S.ties.map((t) => [ix[t[0]], ix[t[1]]]);
  for (let s = 0; s < 260; s++) {
    const c = 1 - s / 260;
    for (let i = 0; i < n; i++) {
      for (let j = i + 1; j < n; j++) {
        let dx = P0[i].x - P0[j].x;
        let dy = P0[i].y - P0[j].y;
        const d = Math.hypot(dx, dy) || 1;
        const f = Math.min(16, (9000 / (d * d)) * 4) * c + (d < 104 ? (104 - d) * 0.3 : 0);
        dx = (dx / d) * f;
        dy = (dy / d) * f;
        P0[i].x += dx;
        P0[i].y += dy;
        P0[j].x -= dx;
        P0[j].y -= dy;
      }
    }
    ed.forEach(([a, b]) => {
      const dx = P0[b].x - P0[a].x;
      const dy = P0[b].y - P0[a].y;
      const d = Math.hypot(dx, dy) || 1;
      const f = (d - 135) * 0.05;
      P0[a].x += (dx / d) * f;
      P0[a].y += (dy / d) * f;
      P0[b].x -= (dx / d) * f;
      P0[b].y -= (dy / d) * f;
    });
    P0.forEach((p) => {
      p.x += (W / 2 - p.x) * 0.012;
      p.y += (H / 2 - p.y) * 0.018;
      p.x = Math.max(48, Math.min(W - 48, p.x));
      p.y = Math.max(48, Math.min(H - 66, p.y));
    });
  }
  const cap = (k) => {
    const L = S.ties.filter((t) => !k || t[0] === k || t[1] === k);
    $('#cap').innerHTML = k
      ? `<h3>${esc(nm(k))}${k === 'you' ? '' : `<small>${esc(jobOf(k))}</small>`}</h3>` +
        (L.map((t) => `<p>${esc(t[3])}</p>`).join('') || '<p>還沒有跟誰牽上線。</p>')
      : `<p>${S.ties.length ? `${S.ties.length} 條線。每一條都從你的櫃臺上經過。點一個人看看。` : '還沒有線。把一個人的事，說給另一個人聽。'}</p>`;
  };
  const xs = P0.map((p) => p.x);
  const ys = P0.map((p) => p.y);
  const x0 = Math.min(...xs) - 60;
  const y0 = Math.min(...ys) - 46;
  const vw = Math.max(420, Math.max(...xs) + 60 - x0);
  const vh = Math.max(300, Math.max(...ys) + 66 - y0);
  $('#map').innerHTML = n
    ? `<svg viewBox="${x0 - (vw - (Math.max(...xs) + 60 - x0)) / 2} ${y0} ${vw} ${vh}">${ed
        .map(([a, b], i) => {
          const p = P0[a];
          const q = P0[b];
          const mx = (p.x + q.x) / 2 + (q.y - p.y) * 0.12;
          const my = (p.y + q.y) / 2 + (p.x - q.x) * 0.12 + 10;
          return `<path data-e="${i}" d="M${p.x} ${p.y}Q${mx} ${my} ${q.x} ${q.y}"/>`;
        })
        .join(
          '',
        )}${P0.map((p) => `<g class="nd ${tied.has(p.k) ? '' : 'lone'}" data-k="${p.k}" tabindex="0" role="button" aria-label="${esc(nm(p.k))}" transform="translate(${p.x - 32} ${p.y - 32})">${head(p.k, 64)}<text x="32" y="82" text-anchor="middle">${esc(nm(p.k))}</text></g>`).join('')}</svg>`
    : '';
  const on = (k) => {
    $$('#map .nd').forEach((e) =>
      e.classList.toggle(
        'dim',
        !!k &&
          e.dataset.k !== k &&
          !S.ties.some(
            (t) => (t[0] === k && t[1] === e.dataset.k) || (t[1] === k && t[0] === e.dataset.k),
          ),
      ),
    );
    $$('#map path[data-e]').forEach((e, i) =>
      e.classList.toggle('dim', !!k && S.ties[i][0] !== k && S.ties[i][1] !== k),
    );
    cap(k);
  };
  $$('#map .nd').forEach((e) => {
    e.onclick = (ev) => {
      ev.stopPropagation();
      on(e.dataset.k);
    };
    e.onkeydown = (ev) => ev.key === 'Enter' && on(e.dataset.k);
  });
  $('#map').onclick = () => on(null);
  cap(null);
  $('#webd').showModal();
}
function book() {
  $('#cards').innerHTML =
    S.cards.map(cardHtml).join('') +
    (S.cards.length < NC ? `<p class="more">還有 ${NC - S.cards.length} 件沒遇到。</p>` : '');
  $('#bookd').showModal();
}
