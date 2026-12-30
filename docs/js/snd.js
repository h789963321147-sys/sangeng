// ---------- 聲音 ----------
const Snd = (() => {
  let a;
  let out;
  let on = true;
  let tm;
  const ok = () => a && on;
  const init = () => {
    if (a) {
      return;
    }
    try {
      a = new (window.AudioContext || webkitAudioContext)();
      out = a.createGain();
      out.gain.value = 0.5;
      out.connect(a.destination);
      song();
    } catch (e) {
      a = null;
    }
  };
  const pluck = (f, t = 0, g = 0.16, len = 2.6) => {
    const n = Math.round(a.sampleRate / f);
    const N = Math.round(a.sampleRate * len);
    const b = a.createBuffer(1, N, a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < n; i++) {
      d[i] = (Math.random() * 2 - 1) * (0.6 + 0.4 * Math.sin((i / n) * 3.14));
    }
    for (let i = 1; i < n; i++) {
      d[i] = (d[i] + d[i - 1]) / 2;
    }
    for (let i = n; i < N; i++) {
      d[i] = (d[i - n] + d[i - n + 1]) * 0.49825;
    }
    const s = a.createBufferSource();
    const v = a.createGain();
    s.buffer = b;
    v.gain.value = g;
    s.connect(v).connect(out);
    s.start(a.currentTime + t);
  };
  const tone = (f, len, g, type = 'sine', t = 0) => {
    const o = a.createOscillator();
    const v = a.createGain();
    const n = a.currentTime + t;
    o.type = type;
    o.frequency.value = f;
    v.gain.setValueAtTime(g, n);
    v.gain.exponentialRampToValueAtTime(0.0001, n + len);
    o.connect(v).connect(out);
    o.start(n);
    o.stop(n + len);
  };
  const sc = [146.8, 164.8, 196, 220, 246.9, 293.7, 329.6, 392];
  let p = 3;
  const song = () => {
    if (ok() && !document.hidden) {
      p = Math.max(0, Math.min(7, p + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)]));
      pluck(sc[p]);
      if (Math.random() < 0.28) {
        pluck(sc[p] / 2, 0.02, 0.12, 3.4);
      }
      if (Math.random() < 0.22) {
        pluck(sc[Math.min(7, p + 1)], 0.28, 0.1);
      }
    }
    tm = setTimeout(song, [700, 1100, 1100, 1700, 2600][Math.floor(Math.random() * 5)]);
  };
  const pour = () => {
    if (!ok()) {
      return;
    }
    const N = (a.sampleRate * 1.1) | 0;
    const b = a.createBuffer(1, N, a.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < N; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.sin((i / N) * 3.14);
    }
    const s = a.createBufferSource();
    const q = a.createBiquadFilter();
    const v = a.createGain();
    s.buffer = b;
    q.type = 'bandpass';
    q.Q.value = 3;
    q.frequency.setValueAtTime(700, a.currentTime);
    q.frequency.linearRampToValueAtTime(1500, a.currentTime + 1);
    v.gain.value = 0.12;
    s.connect(q).connect(v).connect(out);
    s.start();
  };
  return {
    init,
    pour,
    pluck: (f, t) => ok() && pluck(f, t),
    toggle() {
      init();
      on = !on;
      if (out) {
        out.gain.value = on ? 0.5 : 0;
      }
      return on;
    },
    wood() {
      ok() && (tone(620, 0.09, 0.13, 'triangle'), tone(310, 0.12, 0.1));
    },
    bell() {
      ok() &&
        [0, 0.42].forEach((t) => {
          tone(1180, 0.9, 0.05, 'triangle', t);
          tone(1763, 0.6, 0.03, 'sine', t);
        });
    },
    coin(n) {
      if (ok()) {
        for (let i = 0; i < Math.min(5, 1 + Math.abs(n) / 12); i++) {
          tone(2300 + Math.random() * 900, 0.12, 0.035, 'triangle', i * 0.055);
        }
      }
    },
  };
})();
