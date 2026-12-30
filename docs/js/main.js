// ---------- 開始 ----------
function begin(cont) {
  document.body.classList.remove('front');
  Snd.init();
  Snd.bell();
  if (cont) {
    sea = '';
    if (S.i >= S.q.length) {
      open_();
    } else if (S.i === 0 && S.last[S.q[0]] !== S.night) {
      dawn(day(), '');
    } else {
      scene();
      visit();
    }
  } else {
    S = fresh();
    open_();
  }
}
const L0 = load();
if (L0) {
  S = L0;
  $('#cont').hidden = false;
  $('#cont').textContent = `接著擺攤（第 ${S.night} 晚）`;
  $('#go').textContent = '從頭開始';
  $('#go').className = 'q';
}
$('#cont').onclick = () => begin(1);
$('#go').onclick = () => {
  if (L0 && $('#go').dataset.sure !== '1') {
    $('#go').dataset.sure = '1';
    $('#go').textContent = '真的要從頭？再按一次';
    return;
  }
  begin(0);
};
$('#webb').onclick = web;
$('#bookb').onclick = book;
$('#aboutb').onclick = () => $('#aboutd').showModal();
$$('dialog').forEach((d) => {
  d.onclick = (e) => {
    if (e.target === d) {
      d.close();
    }
  };
  d.querySelector('.x').onclick = () => d.close();
});
$('#snd').onclick = () => {
  $('#snd').textContent = zh(Snd.toggle() ? '聲音：開' : '聲音：關');
};
$('#shut').onclick = () => tray(0);
function zh(s) {
  return sc ? [...s].map((c) => TS.get(c) || c).join('') : s;
}
if (sc) {
  const at = ['placeholder', 'aria-label'];
  const go = (n) => {
    if (n.nodeType === 3) {
      const v = zh(n.data);
      if (v !== n.data) {
        n.data = v;
      }
    } else if (n.nodeType === 1 && !/^(SCRIPT|STYLE)$/.test(n.nodeName)) {
      for (const a of at) {
        const v = n.getAttribute(a);
        if (v && zh(v) !== v) {
          n.setAttribute(a, zh(v));
        }
      }
      n.childNodes.forEach(go);
    }
  };
  document.documentElement.lang = 'zh-Hans';
  document.title = zh(document.title);
  go(document.body);
  new MutationObserver((l) =>
    l.forEach((m) => (m.type === 'characterData' ? go(m.target) : m.addedNodes.forEach(go))),
  ).observe(document.body, { childList: true, subtree: true, characterData: true });
}
$('#hans').textContent = sc ? '改用繁體' : '简体';
$('#hans').onclick = () => {
  try {
    localStorage.setItem('sangeng-sc', sc ? '0' : '1');
  } catch (e) {}
  location.reload();
};
{
  const n = S.night;
  if (!n) {
    S.night = 1;
  }
  scene();
  S.night = n;
  who = 'qiu';
  mood = '';
  $('#guest').innerHTML = draw('qiu', 'd');
  who = null;
}
