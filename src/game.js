// ---------- 遊戲 ----------
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pick=a=>a[Math.random()*a.length|0],shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const TS=new Map([...ZH[0]].map((c,i)=>[c,[...ZH[1]][i]]));let sc=/^zh-(cn|sg|hans)/i.test(navigator.language||'');try{const v=localStorage.getItem('sangeng-sc');if(v)sc=v==='1'}catch(e){}
const fresh=()=>({v:1,night:0,slips:[],heard:{},seen:{},last:{},ties:[],cards:[],folk:[],q:[],i:0,quilts:0,quiltby:[],wall:0,walled:[],gifts:[],tonight:[],newc:[],name:''});
let S=fresh();
const seen=id=>S.seen[id]!==undefined&&S.seen[id]<S.night;
const save=()=>{try{localStorage.setItem('sangeng',JSON.stringify(S))}catch(e){}};
const load=()=>{try{const s=JSON.parse(localStorage.getItem('sangeng'));if(!s||s.v!==1||!(s.night>0)||!Array.isArray(s.ties)||!Array.isArray(s.folk)||!Array.isArray(s.q)||!Array.isArray(s.slips))return null;
 s.folk=s.folk.filter(f=>f&&Number.isInteger(f.id)&&TR[f.k]&&(!f.q||TR[f.q])&&SUR[f.s]&&Number.isInteger(f.r));const ok=x=>PP[x]||(typeof x==='string'&&/^f\d+$/.test(x)&&s.folk.some(f=>'f'+f.id===x));
 s.ties=s.ties.filter(t=>Array.isArray(t)&&ok(t[0])&&ok(t[1])).map(t=>[t[0],t[1],String(t[2]).slice(0,20),String(t[3]).slice(0,60)]);s.q=s.q.filter(ok);s.cards=s.cards.filter(c=>CARD[c]);s.newc=(s.newc||[]).filter(c=>CARD[c]);s.name=String(s.name||'').slice(0,6);
 s.slips=s.slips.filter(x=>TALK[x]||/^[fg]\d+$/.test(x)&&s.folk.some(f=>f.id===+x.slice(1)));return{...fresh(),...s}}catch(e){return null}};
// 路人
const FO=k=>S.folk.find(f=>f.id===+k.slice(1));
const nm=k=>PP[k]?PP[k].n:k==='you'?S.name||'你':(f=>SUR[f.s]+(TR[f.k].fem?RF[f.r%6]:RK[f.r%8]))(FO(k));
const jobOf=k=>PP[k]?PP[k].w:TR[FO(k).k].n;
const look=k=>{if(PP[k])return PP[k].k;const f=FO(k),r=n=>(f.id*7919+n*104729)%997,fem=TR[f.k].fem;return{hat0:fem?'v':['k','f','k','s','k'][r(1)%5],hat:FHAT[r(2)%5],robe:FROBE[r(3)%10],edge:dk(FROBE[r(3)%10],.4),skin:[SK.a,SK.b,SK.c,SK.b][r(4)%4],w:.93+(r(5)%5)*.04,wide:.96+(r(6)%4)*.05,beard:fem?0:[0,'m','s','f','g',0,'l'][r(7)%7],age:fem?2:r(8)%3===0?1:0,fem,hc:fem?'#a9a6a5':r(7)%7===6?'#b5afa8':INK,brow:(r(9)%3)-.5}};
const draw=(k,m)=>PP[k]&&PP[k].cat?catBust({},m):bust(look(k),m);
// 一件事：TALK 裡的，或路人的（f 是他會的，g 是他缺的）
const T_=id=>TALK[id]||(f=>id[0]==='f'?{t:`${nm('f'+f.id)}，${TR[f.k].n}`,f:'f'+f.id,tr:f.k}:{t:`${nm('f'+f.id)}：${TR[f.q]?TR[f.q].s:''}`,f:'f'+f.id,need:1,q:f.q})(FO('f'+id.slice(1)));
const OVER={h_letter:()=>S.letter,s_job:()=>S.letter,s_paper:()=>S.paper,a_paper:()=>S.paper,i_brush:()=>S.brush,a_brush:()=>S.brush,x_wake:()=>S.woke&&S.joke,c_early:()=>S.woke,c_coal:()=>S.coal,j_joke:()=>S.joke,j_home:()=>S.coat&&S.fan,q_end:()=>S.ending,i_fail:()=>S.tutor||S.leakli,e_tutor:()=>S.tutor,li_ok:()=>S.letter&&S.tutor,a_who:()=>S.coat&&S.ending,f_quilt:()=>S.quilts>=10,o_queen:()=>S.leakq,o_story:()=>S.wall>=3,m_cat:()=>S.cathome,z_wind:()=>S.posted,l_notice:()=>S.posted,n_notes:()=>S.posted||S.lsold,n_home:()=>S.gift||S.lingone,n_bed:()=>S.bed,z_job:()=>S.zjob,l_job:()=>S.ljob,s_su:()=>S.leaksu};
const tidy=()=>S.slips=S.slips.filter(x=>TALK[x]?!(OVER[x]&&OVER[x]()):x[0]==='f'?FO(x):FO('f'+x.slice(1))&&FO('f'+x.slice(1)).q);
const slots=()=>5+(S.gifts.includes('book')?2:0),sipsMax=()=>3+(S.gifts.includes('bench')?1:0);
function tieNow(t){if(S.ties.some(x=>x[0]===t[0]&&x[1]===t[1]&&x[2]===t[2]))return;S.ties.push(t);S.tonight.push(t)}
const addCard=c=>{if(c&&CARD[c]&&!S.cards.includes(c)){S.cards.push(c);S.newc.push(c)}};

// ---------- 今晚誰會來 ----------
const newFolk=k=>{const id=(S.folk.reduce((a,f)=>Math.max(a,f.id),0))+1,ks=TK.filter(x=>!S.folk.some(f=>f.k===x)),kk=k||pick(ks.length?ks:TK);const f={id,k:kk,s:Math.random()*SUR.length|0,r:Math.random()*8|0,flip:Math.random()<.5?1:0};f.q=needFor(f);S.folk.push(f);return 'f'+id};
const needFor=f=>pick((TR[f.k].fem?['guo','xie','chai','ma','wan','yin']:TK).filter(x=>x!==f.k&&x!==f.od&&!S.folk.some(g=>g.q===x)))||null;
const beat=k=>{const p=PP[k];if(!p||(p.away&&p.away()))return null;const g=S.last[k]===undefined?99:S.night-S.last[k];return p.v.find(b=>S.seen[b.id]===undefined&&(!b.if||b.if())&&g>=(b.gap||2))};
function plan(){
 const n=4+(S.gifts.includes('light')?1:0),fix={1:['han','shen','cui','xing'],2:['li','*','he','man'],3:['lu','zhou','lin','cat'],4:['hui','zhang'],5:['qiu','huan']}[S.night]||[];
 const q=fix.map(x=>x==='*'?newFolk():x),room=()=>n-q.length;if(S.night<=3)return q;
 const av=Object.keys(PP).filter(k=>!q.includes(k)&&S.last[k]!==undefined),bs=shuf(av.map(k=>[k,beat(k)]).filter(x=>x[1])).sort((a,b)=>(b[1].pri||0)-(a[1].pri||0)||S.last[a[0]]-S.last[b[0]]);
 const song=bs.find(x=>x[1].song);
 for(const [k,b] of bs){if(b.song)continue;if(room()>((b.pri||0)>=6?0:1)+(song?1:0))q.push(k)}
 // 有人在等的手藝，讓會的人出現
 const open=S.folk.filter(f=>f.q&&S.heard['g'+f.id]);
 const back=S.folk.filter(f=>f.fix&&S.night-(S.last['f'+f.id]||0)>=2).map(f=>'f'+f.id);if(back.length&&room()>(song?1:0))q.push(pick(back));
 if(open.length&&room()>(song?1:0)&&Math.random()<.75){const o=pick(open),h=S.folk.find(f=>f.k===o.q);const k=h?'f'+h.id:newFolk(o.q);if(!q.includes(k)&&S.night-(S.last[k]||-9)>=2)q.push(k)}
 const ag=shuf(av.filter(k=>!q.includes(k)&&!(PP[k].away&&PP[k].away())&&S.night-S.last[k]>=3&&PP[k].again&&PP[k].again()));if(ag.length&&room()>(song?1:0))q.push(ag[0]);
 while(room()>(song?1:0)){const id=av.filter(k=>!q.includes(k)&&!(PP[k].away&&PP[k].away())&&S.night-S.last[k]>=3),old=S.folk.filter(f=>!q.includes('f'+f.id)&&S.night-(S.last['f'+f.id]||0)>=4),r=Math.random();
  if(id.length&&r<.4)q.push(pick(id));else if(S.folk.length>=26||old.length&&r<.6){const f=pick(old.length?old:S.folk.filter(f=>!q.includes('f'+f.id)));if(!f.q&&!f.fix)f.q=needFor(f);q.push('f'+f.id)}else q.push(newFolk())}
 const out=shuf(q);if(song)out.push('qiu');return out}

// ---------- 畫面 ----------
let who=null,mood='n',sips=0,asks=[],sel=null,vis={};
const mark=(s,plain)=>s.replace(/\{(\w+)\|([^}]+)\}/g,(_,id,t)=>plain?t:`<button class="say" data-id="${id}">${t}</button>`);
const parts=s=>{const m=/^([nslwtod])\|/.exec(s);return m?[m[1],s.slice(2)]:[null,s]};
let tms=[];
function face(m){if(!who||!m||m===mood)return;mood=m;$('#guest').innerHTML=draw(who,m)}
function speak(lines,o={}){const box=$('#talk');tms.forEach(clearTimeout);tms=[];let d=o.now?0:120;const els=[];
 lines.forEach(l=>{const [m,t]=parts(l),p=document.createElement('p');p.innerHTML=mark(t);if(o.cls)p.className=o.cls;p.style.animationDelay=d+'ms';box.append(p);els.push(p);if(m)tms.push(setTimeout(()=>face(m),d));t.replace(/\{(\w+)\|/g,(_,id)=>S.heard[id]=1);d+=Math.min(1500,380+t.length*14)});
 lit();requestAnimationFrame(()=>{if(els[0]&&!o.top)els[0].scrollIntoView({block:'start',behavior:o.now?'auto':'smooth'})});return d}
const lit=()=>$$('#talk .say').forEach(b=>{b.classList.toggle('on',S.slips.includes(b.dataset.id));b.onclick=()=>note(b.dataset.id)});
function note(id){if(S.slips.includes(id))return;if(OVER[id]&&OVER[id]())return hint('這件事已經過去了');if(!TALK[id]&&!FO('f'+id.slice(1)))return;if(S.slips.length>=slots()){tray(1);return hint(`你只記得住 ${slots()} 件事，先忘掉一件`)}S.slips.push(id);Snd.wood();lit();tray(null,id);$('#tip')&&$('#tip').remove()}
let ht;function hint(t){const h=$('#hint');h.textContent=t;h.classList.add('on');clearTimeout(ht);ht=setTimeout(()=>h.classList.remove('on'),2600)}
function tray(open,nw){if(open!=null)document.body.classList.toggle('open',!!open);$('#cnt').textContent=`${S.slips.length}／${slots()}`;
 const can=who&&sips>0;$('#slips').innerHTML=S.slips.map(id=>{const t=T_(id);return `<li class="${t.sec?'sec':''} ${sel===id?'sel':''} ${nw===id?'new':''}"><button class="st" data-id="${id}">${esc(t.t)}${t.sec?'<em>別說出去</em>':''}</button>${sel===id?`<div>${can?`<button data-tell="${id}">說給${esc(PP[who]&&PP[who].cat?'貓':nm(who))}聽</button>`:''}<button data-drop="${id}" class="q">忘掉</button></div>`:''}</li>`}).join('')||`<li class="none">還沒有記下什麼。</li>`;
 $$('#slips .st').forEach(b=>b.onclick=()=>{sel=sel===b.dataset.id?null:b.dataset.id;tray()});$$('[data-tell]').forEach(b=>b.onclick=()=>tell(b.dataset.tell));$$('[data-drop]').forEach(b=>b.onclick=()=>{S.slips=S.slips.filter(x=>x!==b.dataset.drop);sel=null;lit();tray()})}
const bowl=()=>{$('#cup').innerHTML=who?`<svg viewBox="0 0 44 26" aria-hidden="true"><path d="M3 4H41Q39 22 28 22H16Q5 22 3 4Z" fill="none" stroke="currentColor" stroke-width="2"/><clipPath id="cp"><path d="M4 5H40Q38 21 28 21H16Q6 21 4 5Z"/></clipPath><rect x="0" y="${21-17*sips/sipsMax()}" width="44" height="22" fill="#d9a25a" clip-path="url(#cp)"/></svg><span>${sips?`還有${'零一兩三四'[sips]}口`:'碗空了'}</span>`:''};
function acts(){const a=$('#acts');a.innerHTML='';const b=(t,f,c='',off)=>{const x=document.createElement('button');x.textContent=t;x.className=c;x.disabled=!!off;x.onclick=()=>{Snd.wood();f()};a.append(x);return x};
 if(who){if(asks.length)b(PP[who]&&PP[who].cat?'摸摸牠':'再聽他說',askMore,'',!sips);b('說一件事給'+(PP[who]&&PP[who].cat?'牠':fem(who)?'她':'他'),()=>tray(!document.body.classList.contains('open')),'tellb',!sips||!S.slips.length);b(sips?'送客':'收碗',leave,sips?'q':'main')}
 bowl();$('#acts .q')&&0;if(fem(who)){const x=a.firstChild;if(x&&x.textContent==='再聽他說')x.textContent='再聽她說'}}
const fem=k=>k&&(PP[k]?PP[k].k.fem:FO(k)&&TR[FO(k).k].fem);
const she=(k,t)=>fem(k)&&!PP[k]?t.replace(/他/g,'她'):t;

// ---------- 一個客人 ----------
const firstQ=(t,id)=>t.replace(/「([^。，？]+)/,`「{${id}|$1}`);
function visit(){
 save();who=S.q[S.i];const k=who;sips=sipsMax();sel=null;vis={};let m='n',say=[],b=null;asks=[];
 if(PP[k]){const p=PP[k];b=beat(k);if(b){m=b.m;say=typeof b.say==='function'?b.say():b.say;asks=[...(typeof b.ask==='function'?b.ask():b.ask||[])];b.do&&b.do();S.seen[b.id]=S.night;addCard(b.card)}
  else{const a=S.last[k]!==undefined&&p.again&&p.again();if(a){m=a.m;say=typeof a.say==='function'?a.say():a.say;asks=[pick(p.idle)]}else{const i=shuf(p.idle);say=[i[0]];asks=i[1]?[i[1]]:[]}}
  if(S.name&&!p.cat&&!(b&&b.song)&&Math.random()<.45)say=[`「${esc(S.name)}，老樣子。」`,...say]}
 else{const f=FO(k),t=TR[f.k];if(f.fix){m='s';say=[she(k,TR[f.fix].af)];asks=[firstQ(t.has,'f'+f.id)];f.od=f.fix;f.fix=null;f.nx=S.night+3}
  else{if(!f.q&&(!f.nx||S.night>=f.nx))f.q=needFor(f);const A=firstQ(t.has,'f'+f.id),B=f.q?firstQ(TR[f.q].need,'g'+f.id):null;const op=S.last[k]===undefined?`${t.fem?'一個婆婆':'一個沒見過的人'}在你面前停下來。`:'「又是我。」';say=B?(f.flip?[op,B]:[op,A]):[op,A];if(B)asks=[f.flip?A:B];m=f.q?'w':'n';addCard('zase')}}
 S.last[k]=S.night;tidy();
 $('#talk').innerHTML='';mood='';$('#guest').setAttribute('class','');void $('#guest').getBoundingClientRect();$('#guest').setAttribute('class','in');face(m);$('#place').textContent=nm(k);$('#when').textContent=jobOf(k);
 document.body.classList.add('guest');document.body.classList.remove('open');Snd.pour();
 if(b&&b.song)return song(say);
 speak(say,{top:1});$('#talk').scrollTop=0;
 if(S.night===1&&S.i===0){const t=document.createElement('p');t.id='tip';t.textContent=TIPS.first;$('#talk').append(t)}
 tray();acts()}
function askMore(){if(!sips||!asks.length)return;sips--;speak([asks.shift()]);tray();acts()}
function tell(id){if(!sips||!who)return;const t=T_(id),k=who;sel=null;document.body.classList.remove('open');
 if(t.f===k){speak([PP[k]&&PP[k].cat?'s|貓看看你。你剛剛在說牠。':'n|「……這是我跟你說的吧。」'],{});tray();return}
 sips--;const me=document.createElement('p');me.className='me';me.textContent='你說起：'+t.t;$('#talk').append(me);let r=null;
 if(PP[k]){const h=PP[k].hear[id];r=h&&h();
  if(!r&&k==='huan'&&!t.sec&&S.heard.o_story&&!S.huanhurt){if(S.walled.includes(id))r={m:'n',p:['「這件講過了。」他說。「牆記性很好。」']};else{r={m:'s',p:['「這個好。」他嘴唇動了動，在背。「明天講給牆聽。」'],do:()=>{S.wall++;S.walled.push(id);if(WALL[id])S.lastwall=id;if(S.wall===3)tieNow(['huan','you','講給牆聽','老環每天在宮牆外面，講一件城裡的事。'])}}}}
  if(!r&&PP[k].cat)r={m:'d',p:[pick(GEN.cat)]}}
 else{const f=FO(k);if(t.q&&t.q===f.k)r={m:'s',p:[`「${TR[t.q].s}？」${fem(k)?'她':'他'}點點頭。「叫${fem(t.f)?'她':'他'}明天來找我。」`],fx:t.f};
  else if(t.tr&&f.q===t.tr)r={m:'s',p:[she(k,TR[f.q].ok)],fx:k,by:t.f}}
 if(r&&r.fx){const a=FO(r.fx),q=a.q,by=r.by||k;a.fix=q;a.q=null;const nn=nm(r.fx);r.tie=[r.fx,by,TR[q].l,`${nn}家的事，是${TR[q].n}${nm(by)}幫的忙。`]}
 if(!r)r={m:t.sec?'w':'n',p:[(x=>PP[k]&&fem(k)||fem(k)?x.replace(/他/g,'她'):x)(pick(GEN[t.sec?'sec':t.need?'need':'fact']))]};
 const n0=S.ties.length;r.do&&r.do();r.tie&&tieNow(r.tie);addCard(r.card);const d=speak(r.p.map((x,i)=>i?x:(r.m||'n')+'|'+x));requestAnimationFrame(()=>me.scrollIntoView({block:'start',behavior:'smooth'}));
 if(S.ties.length>n0)S.ties.slice(n0).forEach((t,i)=>tms.push(setTimeout(()=>tieCard(t),d+i*500)));tidy();lit();tray();acts()}
const head=(k,s=64)=>k==='you'?`<svg viewBox="-60 -60 120 120" width="${s}" height="${s}"><circle r="56" fill="#f3e6c8"/><path d="M-26 -14H26Q24 22 8 22H-8Q-24 22 -26 -14Z" fill="#8c5a34"/><path d="M-12 -26q-6 -8 0 -16M6 -26q-6 -8 0 -16" stroke="#8c5a34" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`:`<svg viewBox="${PP[k]&&PP[k].cat?'-88 -246 176 176':'-104 -398 208 208'}" width="${s}" height="${s}"><circle cx="0" cy="${PP[k]&&PP[k].cat?-158:-294}" r="${PP[k]&&PP[k].cat?86:102}" fill="#e9dcc0"/><g clip-path="url(#${PP[k]&&PP[k].cat?'hc':'hp'})">${draw(k,'n')}</g></svg>`;
function tieCard(t){Snd.pluck(293.7);Snd.pluck(440,.22);const e=document.createElement('div');e.className='tie';e.innerHTML=`<div><span>${head(t[0],72)}<i>${esc(nm(t[0]))}</i></span><svg class="th" viewBox="0 0 160 60" preserveAspectRatio="none"><path d="M0 26Q40 52 80 30T160 26" pathLength="1"/></svg><b>${esc(t[2])}</b><span>${head(t[1],72)}<i>${esc(nm(t[1]))}</i></span></div>`;$('#talk').append(e);e.scrollIntoView({block:'end',behavior:'smooth'})}
function song(say){sips=0;asks=[];let d=speak(say,{top:1});const best=shuf(S.ties.filter(t=>t[3])).sort((a,b)=>(PP[b[0]]&&PP[b[1]]?1:0)-(PP[a[0]]&&PP[a[1]]?1:0)).slice(0,6);
 const box=document.createElement('div');box.className='song';$('#talk').append(box);best.forEach((t,i)=>{tms.push(setTimeout(()=>{const p=document.createElement('p');p.textContent=t[3].replace(/。$/,'');box.append(p);p.scrollIntoView({block:'end',behavior:'smooth'});Snd.pluck([220,246.9,293.7,329.6,293.7,220][i]);Snd.pluck([110,146.8,146.8,164.8,146.8,110][i],.05)},d+600+i*1500))});d+=1200+best.length*1500;
 tray();$('#acts').innerHTML='';bowl();tms.push(setTimeout(()=>{const t=tms;speak(['n|「這些人，都以為是自己遇到的。」','「最後一句要唱主角的名字。唱到那裡我才發現……」她看著你。「你叫什麼？」']);
  const a=$('#acts');a.innerHTML=`<input id="nm" maxlength="6" aria-label="你的名字" placeholder="你叫什麼"><button class="main">告訴她</button>`;const go=()=>{const v=$('#nm').value.replace(/[\s<>"&]/g,'').slice(0,6);if(!v){$('#nm').focus();return}S.name=v;tieNow(['qiu','you','一首歌',`秋娘唱了一首歌，主角叫${v}。`]);const d=speak([`s|「${esc(v)}。」她念了一次，輕輕撥了一下弦。「好唱。」`]);setTimeout(()=>tieCard(S.ties[S.ties.length-1]),d);acts()};a.querySelector('button').onclick=go;$('#nm').onkeydown=e=>e.key==='Enter'&&go()},d))}
function leave(){tms.forEach(clearTimeout);const k=who;who=null;document.body.classList.remove('open');$('#guest').setAttribute('class','out');$('#acts').innerHTML='';sel=null;const l=k==='cat'?'貓跳下櫃臺，尾巴豎得很直。':fem(k)?pick(LEAVE).replace(/他/g,'她'):pick(LEAVE);
 $('#talk').innerHTML=`<p class="off">${l}</p>`;$('#place').textContent='';$('#when').textContent='';bowl();setTimeout(()=>{document.body.classList.remove('guest');S.i++;S.i<S.q.length?visit():close_()},1150)}

// ---------- 開攤、收攤 ----------
function open_(){S.night++;S.i=0;S.tonight=[];S.newc=[];const d=day();let ex='';
 if(S.luN&&!S.posted&&S.night>=S.luN+2){S.posted=1;S.zfate=S.toldz?'ok':S.panic?'half':'bad';S.lfate=S.toldl||S.lsold?'ok':S.panic?'half':'bad';ex=S.panic?'聽說昨天瓦子裡，那個說笑話的沒有說笑話。他說完，全場站起來就往外跑。今天榷貨務門口果然貼了告示。':'今天下午，榷貨務門口貼了一張告示。今晚從橋上走過的人，比平常少說話。'}
 S.q=plan();tidy();addCard(d[4]);save();dawn(d,ex)}
function dawn(d,ex){who=null;scene();$('#guest').setAttribute('class','');$('#guest').innerHTML='';document.body.classList.remove('guest','open');$('#place').textContent=d[0];$('#when').textContent=year()>1?`第${'零一二三四五六七八九十'[year()]||year()}年`:'三更';
 $('#talk').innerHTML='';speak([d[3],...(ex?[ex]:[]),...(S.night===1?['你提著一把瓶子、一疊碗，在橋頭站定。這座城裡，每個走夜路的人都認得你。不過沒有人知道你叫什麼。']:[])],{top:1});$('#talk').scrollTop=0;sips=0;tray();bowl();
 $('#acts').innerHTML='<button class="main">把水燒上</button>';$('#acts button').onclick=()=>{Snd.init();visit()}}
function close_(){who=null;sips=0;const g=GIFT.find(g=>S.ties.length>=g.at&&!S.gifts.includes(g.k)),t=S.tonight;if(g)S.gifts.push(g.k);S.i=S.q.length;save();scene();
 $('#place').textContent='收攤';$('#when').textContent=day()[0];$('#talk').innerHTML='';
 const L=[t.length?`今晚你牽了${t.length===1?'一條線':t.length+' 條線'}。`:pick(['今晚沒有牽上什麼。茶倒是賣完了。','今晚大家都只是坐一坐。這樣也好。','你把今晚聽到的又想了一遍。有些事要等對的人來。'])];
 speak([...L,...t.map(x=>x[3]),...(g?[g.p,`<strong>${g.t}</strong>　${g.e}`]:[])],{top:1});
 if(S.newc.length){const e=document.createElement('div');e.className='cards';e.innerHTML='<h3>今晚的見聞</h3>'+S.newc.map(cardHtml).join('');$('#talk').append(e)}$('#talk').scrollTop=0;
 tray();bowl();$('#acts').innerHTML='<button class="main">睡一覺，下一晚再來</button><button class="q">看街坊圖</button>';const b=$$('#acts button');b[0].onclick=()=>{Snd.bell();open_()};b[1].onclick=web}
const cardHtml=k=>{const c=CARD[k];return `<details><summary>${c[0]}</summary><blockquote>${c[1]}</blockquote><p>${c[2]}</p><cite>${c[3]}</cite></details>`};

// ---------- 街坊圖 ----------
function web(){const ids=[...new Set([...S.ties.flatMap(t=>[t[0],t[1]]),...Object.keys(S.last).filter(k=>PP[k])])],n=ids.length,W=900,H=Math.max(560,Math.min(900,300+n*22)),tied=new Set(S.ties.flatMap(t=>[t[0],t[1]]));
 const P0=ids.map((k,i)=>{const a=i*2.399,r=36*Math.sqrt(i+.5);return{k,x:W/2+Math.cos(a)*r*1.3,y:H/2+Math.sin(a)*r}}),ix=Object.fromEntries(ids.map((k,i)=>[k,i])),ed=S.ties.map(t=>[ix[t[0]],ix[t[1]]]);
 for(let s=0;s<260;s++){const c=1-s/260;for(let i=0;i<n;i++)for(let j=i+1;j<n;j++){let dx=P0[i].x-P0[j].x,dy=P0[i].y-P0[j].y,d=Math.hypot(dx,dy)||1;const f=Math.min(16,9000/(d*d)*4)*c+(d<104?(104-d)*.3:0);dx=dx/d*f;dy=dy/d*f;P0[i].x+=dx;P0[i].y+=dy;P0[j].x-=dx;P0[j].y-=dy}
  ed.forEach(([a,b])=>{const dx=P0[b].x-P0[a].x,dy=P0[b].y-P0[a].y,d=Math.hypot(dx,dy)||1,f=(d-135)*.05;P0[a].x+=dx/d*f;P0[a].y+=dy/d*f;P0[b].x-=dx/d*f;P0[b].y-=dy/d*f});
  P0.forEach(p=>{p.x+=(W/2-p.x)*.012;p.y+=(H/2-p.y)*.018;p.x=Math.max(48,Math.min(W-48,p.x));p.y=Math.max(48,Math.min(H-66,p.y))})}
 const cap=k=>{const L=S.ties.filter(t=>!k||t[0]===k||t[1]===k);$('#cap').innerHTML=k?`<h3>${esc(nm(k))}${k==='you'?'':`<small>${esc(jobOf(k))}</small>`}</h3>`+(L.map(t=>`<p>${esc(t[3])}</p>`).join('')||'<p>還沒有跟誰牽上線。</p>'):`<p>${S.ties.length?`${S.ties.length} 條線。每一條都從你的櫃臺上經過，圖上沒有你。點一個人看看。`:'還沒有線。把一個人的事，說給另一個人聽。'}</p>`};
 const xs=P0.map(p=>p.x),ys=P0.map(p=>p.y),x0=Math.min(...xs)-60,y0=Math.min(...ys)-46,vw=Math.max(420,Math.max(...xs)+60-x0),vh=Math.max(300,Math.max(...ys)+66-y0);
 $('#map').innerHTML=n?`<svg viewBox="${x0-(vw-(Math.max(...xs)+60-x0))/2} ${y0} ${vw} ${vh}">${ed.map(([a,b],i)=>{const p=P0[a],q=P0[b],mx=(p.x+q.x)/2+(q.y-p.y)*.12,my=(p.y+q.y)/2+(p.x-q.x)*.12+10;return `<path data-e="${i}" d="M${p.x} ${p.y}Q${mx} ${my} ${q.x} ${q.y}"/>`}).join('')}${P0.map(p=>`<g class="nd ${tied.has(p.k)?'':'lone'}" data-k="${p.k}" tabindex="0" role="button" aria-label="${esc(nm(p.k))}" transform="translate(${p.x-32} ${p.y-32})">${head(p.k,64)}<text x="32" y="82" text-anchor="middle">${esc(nm(p.k))}</text></g>`).join('')}</svg>`:'';
 const on=k=>{$$('#map .nd').forEach(e=>e.classList.toggle('dim',!!k&&e.dataset.k!==k&&!S.ties.some(t=>(t[0]===k&&t[1]===e.dataset.k)||(t[1]===k&&t[0]===e.dataset.k))));$$('#map path[data-e]').forEach((e,i)=>e.classList.toggle('dim',!!k&&S.ties[i][0]!==k&&S.ties[i][1]!==k));cap(k)};
 $$('#map .nd').forEach(e=>{e.onclick=ev=>{ev.stopPropagation();on(e.dataset.k)};e.onkeydown=ev=>ev.key==='Enter'&&on(e.dataset.k)});$('#map').onclick=()=>on(null);cap(null);$('#webd').showModal()}
function book(){$('#cards').innerHTML=S.cards.map(cardHtml).join('')+(S.cards.length<NC?`<p class="more">還有 ${NC-S.cards.length} 件沒遇到。</p>`:'');$('#bookd').showModal()}

// ---------- 橋頭的背景 ----------
const PAL={w:{cap:'#eef4f5',gr:'#dfe9ec',sh:'#b9ccd2'},s:{cap:'#6d828a',gr:'#a9ad98',sh:'#8f9683'},u:{cap:'#64798a',gr:'#8fa08c',sh:'#74866f'},a:{cap:'#7a7f80',gr:'#b3a68d',sh:'#988a70'}};
const mul=(a,b)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*parseInt(b.slice(i,i+2),16)/255).toString(16).padStart(2,'0')).join('');
let sea='';
function scene(){const d=day(),z=d[1],fest=['正月十五','除夕','八月十五'].includes(d[0]);const key=d[0]+S.gifts.join();if(sea===key)return;sea=key;const p=PAL[z];C.snow=p.cap;C.shade=p.sh;L=[];W=[];F=[];seed=7;split=0;
 const leaf=(x,y,c,n=26)=>{seed=x;let t='';for(let i=0;i<n;i++)t+=E(x+rr(-52,52),y-rr(58,128),rr(5,10),rr(4,8),pickc(c,i),'opacity=".9"');return t},pickc=(c,i)=>c[i%c.length];
 let s=skyline({pag:690,seed:19});
 s+=P('M0 366H1200V480H0Z',mul(z==='w'?'#cfe0e6':'#7f9ea6','#e6eef0'))+Ln('M260 396q60 -6 120 0M420 384q50 -5 110 0M760 392q60 -6 130 0',C.shade,2.5);
 s+=P('M250 404Q500 250 750 404L722 404Q500 288 278 404Z',C.wood)+P('M250 404Q500 242 750 404L750 397Q500 234 250 397Z',z==='w'?C.snow:C.wood2);for(let i=0;i<=10;i++){const t=i/10,x=250+500*t,y=(1-t)*(1-t)*398+2*t*(1-t)*238+t*t*398;s+=R(x-2,y-20,4,22,C.wood2)}s+=Ln('M250 378Q500 216 750 378',C.plum,3.4);
 s+=ground(408,p.gr);s+=house(706,416,330,136,{n:4,door:1,open:2,rf:{t:.18}})+board(850,262,'酒',40)+lantern(735,316,9)+lantern(830,316,9)+lantern(925,316,9);
 s+=house(140,416,220,112,{n:3,door:0,lit:z==='u'?0:1})+lantern(352,322,8)+sign(372,300,'茶',C.plum);
 s+=tree(398,418,1.15)+(z==='s'?leaf(398,418,['#f0c6cf','#e9aebb','#f7e1e4'],34):z==='u'?leaf(398,418,['#5d7f5c','#6f9468','#4d6f55'],40):z==='a'?leaf(398,418,['#c9783a','#b8562f','#d59a47'],24):'');
 if(fest)for(let i=0;i<9;i++){const x=330+i*68;lantern(x,196+Math.sin(i*.9)*12,8,[C.plum,'#c9702f','#b5483f'][i%3])}
 if(S.gifts.includes('light'))s+=Ln('M452 416V250H476',C.wood2,5)+lantern(476,276,11,'#c9702f');
 if(!d[2]||d[2]==='fire'||d[2]==='leaf'){const x=d[0]==='八月十五'?1:0;L.push(x?`<circle cx="620" cy="70" r="110" fill="url(#gl2)"/><circle cx="620" cy="70" r="38" fill="#f4f1df"/>`:`<g transform="translate(-20 0)">${moon(640,64)||''}</g>`)}
 const tint=fest?'#6a7288':'#4d6a84',tn=(id,c)=>`<filter id="${id}" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB"><feColorMatrix values="${parseInt(c.slice(1,3),16)/255} 0 0 0 0 0 ${parseInt(c.slice(3,5),16)/255} 0 0 0 0 0 ${parseInt(c.slice(5,7),16)/255} 0 0 0 0 0 1 0"/></filter>`;
 $('#art').innerHTML=`<defs>${tn('ta',tint)}${tn('tg','#e4d6cf')}<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset=".1" stop-color="#0b1726"/><stop offset=".8" stop-color="${fest?'#4a3f52':'#25465c'}"/></linearGradient><radialGradient id="gl"><stop offset="0" stop-color="#ffc270" stop-opacity=".95"/><stop offset=".35" stop-color="#ffa652" stop-opacity=".38"/><stop offset="1" stop-color="#ff9a4a" stop-opacity="0"/></radialGradient><radialGradient id="gl2"><stop offset="0" stop-color="#eef4e6" stop-opacity=".55"/><stop offset="1" stop-color="#eef4e6" stop-opacity="0"/></radialGradient></defs><rect x="-300" y="-100" width="1240" height="640" fill="url(#sk)"/><g transform="translate(-290 -16)"><g filter="url(#ta)">${s}</g>${W.join('')}${L.join('')}</g>`;
 // 櫃臺：爐子、湯瓶、碗
 const st=ol(2);$('#fore').innerHTML=`<circle cx="120" cy="470" r="190" fill="url(#gl)" opacity=".55"/>`+P('M-300 500H940V640H-300Z','#5a3a2c')+P('M-300 500H940V512H-300Z','#8a5b40')+Ln('M-300 545Q200 540 940 548M-300 584Q300 578 940 586','#4a2e23',2)
 +P('M64 432H150L142 502H72Z','#4d5358',st)+E(107,432,43,9,'#23262a',ol(1.6))+E(98,431,10,4,'#ff8a4d')+E(116,433,12,4,'#ffb35c')+E(107,429,7,3,'#ffd38a')
 +P('M84 424Q72 392 92 366L94 342H120L122 366Q142 392 130 424Z','#6c8f8b',st)+P('M94 342H120L117 332H97Z','#547672',st)+P('M78 400Q54 392 44 356L52 353Q62 380 82 384Z','#6c8f8b',st)+Ln('M126 372Q156 366 152 396Q148 412 132 408','#6c8f8b',7)+Ln('M126 372Q156 366 152 396Q148 412 132 408',INK,1.4)+Ln('M88 376Q106 384 126 376','#89aba6',2.4)
 +[0,1,2,3].map(i=>P(`M${520} ${492-i*9}h52q-3 10 -14 13h-24q-11 -3 -14 -13Z`,['#dfe7e2','#cfdad6'][i%2],ol(1.4))).join('')+`<g id="cupg">`+P('M300 484h64q-4 22 -20 26h-24q-16 -4 -20 -26Z','#e3e9e3',st)+E(332,484,32,7,'#a86a34',ol(1.6))+'</g>'+(S.gifts.includes('book')?P('M206 486L262 480L268 500L210 506Z','#3f6673',st)+P('M214 490L234 488L236 495L216 497Z','#f1eadd'):'');
 let e='';[0,1,2].forEach(i=>e+=`<path class="stm" style="animation-delay:${-i*1.3}s" d="M${98+i*9} 326q-8 -12 0 -24t0 -24" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path class="stm" style="animation-delay:${-i*1.1-.5}s" d="M${322+i*10} 476q-7 -9 0 -18t0 -18" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"/>`);$('#fore').innerHTML+=e;Sky.set(d[2])}
const Sky=(()=>{const cv=$('#sky'),x=cv.getContext('2d');let k='',w=0,h=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches,f=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),r:Math.random(),p:Math.random()*6}));
 const size=()=>{const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);w=r.width;h=r.height;cv.width=w*d;cv.height=h*d;x.setTransform(d,0,0,d,0,0);if(still)paint(0)};
 const N={snow:110,rain:90,petal:26,leaf:14,fire:16},V={snow:.06,rain:1.15,petal:.055,leaf:.07,fire:0};
 const paint=t=>{x.clearRect(0,0,w,h);const n=N[k]||0;for(let i=0;i<n;i++){const a=f[i],X=a.x*w,Y=a.y*h;x.globalAlpha=.4+a.r*.5;
  if(k==='snow'){x.fillStyle='#fff';x.beginPath();x.arc(X,Y,.8+a.r*2.2,0,7);x.fill()}
  if(k==='rain'){x.globalAlpha=.16+a.r*.2;x.strokeStyle='#cfe3ee';x.lineWidth=1.2;x.beginPath();x.moveTo(X,Y);x.lineTo(X-3,Y+15+a.r*10);x.stroke()}
  if(k==='petal'||k==='leaf'){x.save();x.translate(X,Y);x.rotate(a.p+t/900*(a.r>.5?1:-1));x.fillStyle=k==='petal'?['#f3c9d2','#eab0be'][i%2]:['#c9783a','#d59a47','#a8482c'][i%3];x.beginPath();x.ellipse(0,0,k==='petal'?4:7,k==='petal'?2.4:3.4,0,0,7);x.fill();x.restore()}
  if(k==='fire'){x.globalAlpha=Math.max(0,Math.sin(t/700+a.p*3))*.9;x.fillStyle='#e6f29a';x.beginPath();x.arc(X,h*.35+a.y*h*.5,2.2,0,7);x.fill()}}x.globalAlpha=1};
 let last=0;const tick=t=>{const d=Math.min(.05,(t-last)/1000);last=t;f.forEach(a=>{a.y+=(V[k]||0)*d*(.7+a.r*.6);a.x+=k==='rain'?-.02*d:Math.sin(t/1700+a.p)*.0004*(k==='leaf'||k==='petal'?2.4:k==='fire'?1.6:.7);if(a.y>1.03){a.y=-.03;a.x=Math.random()}});if(!document.hidden)paint(t);requestAnimationFrame(tick)};
 new ResizeObserver(size).observe(cv);if(!still)requestAnimationFrame(tick);return{set:v=>{k=v;if(still)paint(0)}}})();

new ResizeObserver(()=>{const r=$('#stage').getBoundingClientRect(),w=Math.max(500,Math.min(1160,600*r.width/Math.max(1,r.height)));$$('#stage>svg').forEach(e=>e.setAttribute('viewBox',`${320-w/2} 0 ${w} 600`))}).observe($('#stage'));
// ---------- 開始 ----------
function begin(cont){document.body.classList.remove('front');Snd.init();Snd.bell();if(cont){sea='';if(S.i>=S.q.length)open_();else if(S.i===0&&S.last[S.q[0]]!==S.night)dawn(day(),'');else{scene();visit()}}else{S=fresh();open_()}}
const L0=load();if(L0){S=L0;$('#cont').hidden=false;$('#cont').textContent=`接著擺攤（第 ${S.night} 晚）`;$('#go').textContent='從頭開始';$('#go').className='q'}
$('#cont').onclick=()=>begin(1);$('#go').onclick=()=>{if(L0&&$('#go').dataset.sure!=='1'){$('#go').dataset.sure='1';$('#go').textContent='真的要從頭？再按一次';return}begin(0)};
$('#webb').onclick=web;$('#bookb').onclick=book;$('#aboutb').onclick=()=>$('#aboutd').showModal();$$('dialog').forEach(d=>{d.onclick=e=>{if(e.target===d)d.close()};d.querySelector('.x').onclick=()=>d.close()});
$('#snd').onclick=()=>{$('#snd').textContent=zh(Snd.toggle()?'聲音：開':'聲音：關')};$('#shut').onclick=()=>tray(0);
function zh(s){return sc?[...s].map(c=>TS.get(c)||c).join(''):s}
if(sc){const at=['placeholder','aria-label'],go=n=>{if(n.nodeType===3){const v=zh(n.data);if(v!==n.data)n.data=v}else if(n.nodeType===1&&!/^(SCRIPT|STYLE)$/.test(n.nodeName)){for(const a of at){const v=n.getAttribute(a);if(v&&zh(v)!==v)n.setAttribute(a,zh(v))}n.childNodes.forEach(go)}};document.documentElement.lang='zh-Hans';document.title=zh(document.title);go(document.body);new MutationObserver(l=>l.forEach(m=>m.type==='characterData'?go(m.target):m.addedNodes.forEach(go))).observe(document.body,{childList:true,subtree:true,characterData:true})}
$('#hans').textContent=sc?'改用繁體':'简体';$('#hans').onclick=()=>{try{localStorage.setItem('sangeng-sc',sc?'0':'1')}catch(e){}location.reload()};
{const n=S.night;if(!n)S.night=1;scene();S.night=n;who='qiu';mood='';$('#guest').innerHTML=draw('qiu','d');who=null}
