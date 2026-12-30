#!/usr/bin/env python3
"""讓瀏覽器自動擺攤，抓錯。需要 playwright 和 Chrome：python3 tests/test.py [Chrome 的路徑]"""
import json, os, shutil, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); sys.path.insert(0, ROOT); sys.dont_write_bytecode = True
import build
SIM = """(seed)=>{const o={err:[],nights:0,seen:{},ties:0,kinds:{},song:0,posted:0,z:{},folk:0,stuckVisits:0,q:{}};const text=()=>document.querySelector('#talk').textContent;
 T_.S=T_.fresh();const smart=seed%3;for(let n=0;n<70;n++){T_.open_();const S=T_.S;o.nights++;if(new Set(S.q).size!==S.q.length)o.err.push('重複客人 '+S.q);if(S.q.length<4)o.err.push('人太少 '+S.night+' '+S.q);
  for(S.i=0;S.i<S.q.length;S.i++){T_.visit();const k=T_.who;if(/undefined|NaN|\\{\\w+\\||null/.test(text()))o.err.push(k+' '+text().slice(0,160));let g=0;
   while(g++<9&&document.querySelector('#acts button')){
    [...document.querySelectorAll('#talk .say')].forEach(b=>{if(S.slips.length>=T_.slots()&&Math.random()<.5)S.slips.shift();b.click()});if(!T_.sips)break;
    const f=x=>T_.T_(x).f,can=S.slips.filter(x=>f(x)!==k);let t=null;if(smart&&T_.PP[k])t=can.find(x=>{const h=T_.PP[k].hear[x];if(!h)return 0;const r=h();return r&&r.tie});if(smart&&!T_.PP[k]){const F=S.folk.find(f=>'f'+f.id===k);t=can.find(x=>T_.T_(x).q===F.k||T_.T_(x).tr&&T_.T_(x).tr===F.q)}
    if(!t&&T_.asks.length){T_.askMore();continue}if(!t&&Math.random()<(smart===2?.15:.6))t=can[Math.random()*can.length|0];if(!t)break;T_.tell(t);if(/undefined|NaN|\\{\\w+\\|/.test(text()))o.err.push(k+'<-'+t+' '+text().slice(-160))}
   if(document.querySelector('#nm'))o.song++}
  T_.who=null;T_.close_()}
 const S=T_.S;o.ties=S.ties.length;o.z=S.zfate+'/'+S.lfate;o.seen=Object.keys(S.seen);o.folk=S.folk.length;o.gifts=S.gifts.length;o.cards=S.cards.length;return o}"""
bad = []
def ok(n, g, note=''): print('通過' if g else '失敗', n, note); g or bad.append(n)
tmp = tempfile.mkdtemp()
h = build.page(False, "window.T_={get S(){return S},set S(v){S=v},PP,TALK,TR,open_,visit,web,scene,tell,askMore,T_,note,leave,close_,get who(){return who},set who(v){who=v},get sips(){return sips},get asks(){return asks},CARD,fresh,plan,OVER,slots};\n").replace("const lit=", "setTimeout=(f=>(typeof f==='function'&&0,0));const lit=", 1)
open(tmp + '/t.html', 'w', encoding='utf8').write(h); url = 'file://' + ROOT + '/docs/index.html'
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=(sys.argv[1:] or [shutil.which('google-chrome') or shutil.which('chromium')])[0], args=['--no-sandbox']); E = []
    def tab(u, save=None, **k):
        c = b.new_context(**k); q = c.new_page(); q.on('pageerror', lambda e: E.append(str(e))); q.on('console', lambda m: m.type == 'error' and E.append(m.text))
        if save is not None: c.add_init_script('if(!sessionStorage.x){sessionStorage.x=1;localStorage.setItem("sangeng",' + json.dumps(save) + ')}')
        q.goto(u); q.wait_for_timeout(500); return q
    q = tab('file://' + tmp + '/t.html', locale='zh-TW'); R = [q.evaluate(SIM, i) for i in range(12)]
    ok('自動擺攤 840 晚沒有錯', not E and not any(r['err'] for r in R), str((E + [e for r in R for e in r['err']])[:3])); ok('牽得到線', max(r['ties'] for r in R) > 40)
    # 真的用點的玩第一晚，中途重新整理
    q = tab(url, locale='zh-TW', viewport={'width': 390, 'height': 844}); q.click('#go'); q.wait_for_timeout(400); q.click('#acts button'); q.wait_for_timeout(2500); q.click('.say'); q.click('#acts .q'); q.wait_for_timeout(3600)
    ok('第二位客人是沈書工', q.inner_text('#place') == '沈書工'); q.click('.tellb'); q.click('#slips .st'); q.click('[data-tell]'); q.wait_for_timeout(3000); ok('線牽起來了', q.query_selector('.tie') is not None)
    q.reload(); q.wait_for_timeout(500); q.click('#cont'); q.wait_for_timeout(900); ok('重新整理可以接著玩', q.inner_text('#place') == '沈書工'); q.click('#webb'); q.wait_for_timeout(200); q.click('#webd .x'); q.click('#bookb'); q.click('#bookd .x'); ok('手機不會左右捲', q.evaluate('document.documentElement.scrollWidth') <= 390)
    q = tab(url, locale='zh-CN'); ok('簡體自動切換', '摆摊' in q.inner_text('#go'))
    X = '<img src=x onerror="window.HACK=1">'
    for s in ('{', 'null', '[]', '{"v":1,"night":3}', json.dumps(dict(v=1, night=5, name=X, ties=[['han', 'shen', X, X], [X, X, X, X], 5], folk=[dict(id=X, k=X), dict(id=1, k='tong', s=0, r=1, q=X)], q=['han', X, 'f9'], slips=[X, 's_su'], cards=[X, 'huo'], i=0, last={}, seen={}, heard={}, gifts=[], quiltby=[]))):
        q = tab(url, s, locale='zh-TW'); c = q.query_selector('#cont'); c.is_visible() and (c.click(), q.wait_for_timeout(700), q.click('#webb'), q.wait_for_timeout(300)); ok('壞存檔不會出事', q.evaluate('window.HACK') is None and q.query_selector('img') is None, s[:24])
    n = len(E); q.evaluate("()=>{const s=document.createElement('script');s.textContent='window.HACK=2';document.body.append(s)}"); ok('硬插的程式被擋下', q.evaluate('window.HACK') is None); del E[n:]
    ok('不准往外連線', q.evaluate("()=>fetch('https://example.com/').then(()=>1,()=>0)") == 0); del E[n:]
    ok('沒有錯誤訊息', not E, str(E[:3])); b.close()
shutil.rmtree(tmp); print('全部通過' if not bad else '有問題：' + '、'.join(bad)); sys.exit(bool(bad))
