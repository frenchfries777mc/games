/* Frenchfries777 허브: 커뮤니티(게시판 · 채팅 · 피드백/버그 신고)와 아래쪽 뉴스(세 게임의 패치노트)
   글자는 한국어로 쓰고, 허브의 번역 스크립트(<script id="i18n">)가 다른 언어로 바꿔요. 사람들이 쓴 글은 data-notr 로 번역하지 않아요.
   필요한 SQL: supabase-ff-hub.sql, supabase-ff-images.sql, supabase-ff-social.sql, supabase-ff-extra.sql, supabase-ff-more.sql, supabase-ff-react.sql, supabase-ff-coin.sql, supabase-ff-wiki.sql, supabase-ff-follow.sql (+ crownenvoy/supabase-ff-rank.sql) */
(function(){
'use strict';
/* 목록(드롭다운) 항목 글자가 흰 배경에서 안 보이던 것: 항목 배경을 어둡게 */
try{ if(!document.getElementById('ffOptCss')){ var oc=document.createElement('style'); oc.id='ffOptCss'; oc.textContent='.cm-w select option,.cm-w select optgroup,.cm-p select option{background:#0d0d0d;color:#ffffff}'; (document.head||document.documentElement).appendChild(oc); } }catch(e){}
/* 사이트(허브·첫 화면)는 이모지를 그림으로 바꾸지 않고 원래 이모티콘 그대로 보여요 (오너 11-02). 되돌리려면 ff-logo.js 를 다시 불러요: try{ var em=document.createElement('script'); em.src='https://frenchfries777.com/games/ff-logo.js?v=20261102d'; (document.head||document.documentElement).appendChild(em); }catch(e){}    이모지를 그림으로 (사람이 쓴 글과 반응 이모트는 그대로)  */
var SI=window.SI18N||{lang:'ko',F:function(t){ var a=arguments; return String(t).replace(/\{(\d)\}/g,function(_,n){ return a[+n+1]; }); }};
var LANG=SI.lang||'ko', F=SI.F;
var GAMES={}, GLIST=[], NSRC={};
(window.FF_REG||[]).forEach(function(e){ NSRC[e.id]=e; if(!e.hub){ GAMES[e.id]=e; GLIST.push(e.id); } });
/* 새 게임이 생기면 ff-lang.js 의 FF_REG에 한 줄만 넣으면 글쓰기·필터·피드백·같이 하기·접속 인원·소식·소식 받기 목록에 한꺼번에 나와요 */
window.FF_GAMES={list:GLIST,games:GAMES};
function gOpts(first){ return (first||'')+GLIST.map(function(g){ return '<option value="'+g+'">'+GAMES[g].name+'</option>'; }).join(''); }
function gBtns(){ return GLIST.map(function(g){ return '<button data-f="'+g+'">'+GAMES[g].name+'</button>'; }).join(''); }
if(!document.getElementById('ffwVars')){ var wv=document.createElement('style'); wv.id='ffwVars'; wv.textContent=':root{--ffw-bg:var(--bg,#000000);--ffw-in:var(--bg,#000000);--ffw-tx:var(--text,#ffffff);--ffw-dim:var(--dim,#9a9a9a);--ffw-ln:color-mix(in srgb,var(--fry,#ffd54a) 50%,transparent);--ffw-hv:color-mix(in srgb,var(--fry,#ffd54a) 16%,transparent);--ffw-ov:color-mix(in srgb,var(--bg,#000000) 55%,transparent);--ffw-err:#ff9b7a;--ffw-ok:#7ddc8a;--ffw-gold:var(--fry,#ffd54a);--ffw-gold2:var(--fry2,#b8923a);--ffw-gt:var(--bg,#000000);--ffw-sh:rgba(0,0,0,.5)}html[data-ff-theme=light]{--ffw-err:#b3261e;--ffw-ok:#1b6e2e;--ffw-sh:rgba(0,0,0,.18)}'; (document.head||document.documentElement).appendChild(wv); }
/* 허브 창(투표·코인·달력·검색)이 창 모양 스타일이 없는 페이지에서도 화면 가운데 뜨도록 기본 모양을 넣어요. :where 라서 페이지 자체 스타일이 있으면 그쪽이 이겨요 */
/* 목록 불러오는 동안 보이는 뼈대 화면 */
if(!document.getElementById('ffSkCss')){ var sk=document.createElement('style'); sk.id='ffSkCss'; sk.textContent='.ffsk{display:flex;flex-direction:column;gap:12px;padding:6px 0}.ffsk i{display:flex;align-items:center;gap:12px}.ffsk i:before{content:"";flex:none;width:38px;height:38px;border-radius:50%;background:#1a1a1a}.ffsk i:after{content:"";flex:1;height:34px;border-radius:8px;background:#1a1a1a;max-width:var(--w,80%)}.ffsk i:before,.ffsk i:after{background-image:linear-gradient(90deg,transparent,rgba(255,255,255,.07),transparent);background-size:220px 100%;background-repeat:no-repeat;background-position:-220px 0;animation:ffskm 1.2s linear infinite}@keyframes ffskm{to{background-position:calc(100% + 220px) 0}}.ffsk b{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}html[data-ff-theme=light] .ffsk i:before,html[data-ff-theme=light] .ffsk i:after{background-color:#e4e4e4}'; document.head.appendChild(sk); }
function SKL(n){ var h='<div class="ffsk" role="status" aria-busy="true"><b>불러오는 중</b>'; for(var i=0;i<(n||4);i++) h+='<i style="--w:'+(92-i*9)+'%"></i>'; return h+'</div>'; }
if(!document.getElementById('ffHubModal')){ var hm=document.createElement('style'); hm.id='ffHubModal'; hm.textContent=[':where(.hn-bg){position:fixed;inset:0;z-index:2147482300;background:rgba(5,6,10,.72);display:none;align-items:center;justify-content:center;padding:16px}',':where(.hn-b){width:100%;max-width:560px;max-height:calc(100vh - 32px);overflow-y:auto;background:var(--bg,#000000);color:var(--text,#ffffff);border:1px solid var(--fry,#ffd54a);border-radius:16px;padding:18px 20px;box-sizing:border-box;overscroll-behavior:contain}',':where(.hn-h){display:flex;justify-content:space-between;align-items:center;font-size:19px;margin-bottom:6px}',':where(.hn-x){background:none;border:0;color:var(--fry,#ffd54a);font-size:24px;cursor:pointer;line-height:1}',':where(.pol-b){max-width:540px;max-height:88vh;overflow:auto}',':where(.pl){background:rgba(127,127,127,.12);border-radius:12px;padding:14px;margin-top:10px}',':where(.pl h4){margin:0 0 4px;font-size:16.5px}',':where(.pl .cm-meta,.cm-e){margin:0 0 8px;font-size:13px;opacity:.8}',':where(.po){position:relative;display:block;width:100%;text-align:left;background:transparent;border:1px solid var(--ffw-ln,rgba(217,180,95,.5));border-radius:10px;padding:10px 12px;margin-top:6px;color:inherit;font:inherit;font-size:14.5px;cursor:pointer;overflow:hidden}',':where(.po:disabled){cursor:default}',':where(.po .fill){position:absolute;inset:0 auto 0 0;background:rgba(217,180,95,.2)}',':where(.po.mine){border-color:var(--fry,#ffd54a)}',':where(.po span){position:relative}',':where(.po .pv){float:right;font-weight:800}',':where(.cm-btn,.cm-btn2){background:transparent;color:inherit;border:1px solid var(--fry,#ffd54a);border-radius:99px;padding:8px 14px;font:inherit;font-size:14px;font-weight:700;cursor:pointer;margin-top:10px}',':where(.cm-w){display:flex;flex-direction:column;gap:8px;margin:0 0 12px}',':where(.cm-w input,.cm-w textarea,.cm-w select){width:100%;box-sizing:border-box;background:transparent;color:inherit;border:1px solid var(--fry,#ffd54a);border-radius:9px;padding:10px 12px;font:inherit;font-size:16px}',':where(.cm-acts){display:flex;justify-content:flex-end;gap:8px}'].join('\n'); document.head.appendChild(hm); }
if(!document.getElementById('ffRichHub')){ var rh=document.createElement('style'); rh.id='ffRichHub'; var H='html[data-ff-theme] ';
  rh.textContent=H+'.hn-bg{background:color-mix(in srgb,var(--bg,#000000) 55%,transparent);-webkit-backdrop-filter:none;backdrop-filter:none}'+
  H+'.hn-b,'+H+'.cc-dd,'+H+'.mn-box{background:linear-gradient(var(--fry,#ffd54a),var(--fry,#ffd54a)) 18px 100%/70px 3px no-repeat,var(--bg,#000000);border:1px solid var(--fry,#ffd54a);border-left:8px solid var(--fry,#ffd54a);border-radius:16px;box-shadow:none;color:var(--text,#ffffff);font-family:"Oswald","Noto Sans KR",sans-serif}'+
    H+'.hn-h{color:var(--fry,#ffd54a);font-weight:600;text-transform:uppercase;letter-spacing:.05em;padding-bottom:8px;border-bottom:0;position:relative}'+
  H+'.hn-h:after{display:none!important}'+
  H+'.hn-h b{color:var(--fry,#ffd54a)}'+H+'.hn-x{color:var(--fry,#ffd54a);background:transparent}'+
  H+'.hn-n{border-top:1px solid var(--ffw-ln)}'+H+'.hn-n ul,'+H+'.hn-n li{color:var(--text,#ffffff)}'+
  H+'.hn-b :is(.cm-btn,.cx-go .cm-btn){background:var(--fry,#ffd54a);color:var(--bg,#000000);border-radius:99px;font-family:"Oswald","Noto Sans KR",sans-serif;font-weight:600}'+
  H+'.hn-b .cm-btn2,'+H+'.cc-dd .cm-btn2{background:transparent;color:var(--text,#ffffff);border:1px solid var(--fry,#ffd54a);border-radius:99px}'+
  H+'.hn-b :is(input,textarea,select),'+H+'.cc-dd input{background:transparent;color:var(--text,#ffffff);border:1px solid var(--fry,#ffd54a);border-radius:12px}'+
  H+'.hn-b :is(.cx-r,.cx-pend,.coinbar),'+H+'.cc-dd .coinbar{background:transparent;border-color:var(--ffw-ln)}'+
  H+':is(.cx-games,.cx-tabs) button{background:transparent;color:var(--text,#ffffff);border:1px solid var(--fry,#ffd54a);border-radius:99px}'+
  H+':is(.cx-games,.cx-tabs) button.on{background:var(--fry,#ffd54a);color:var(--bg,#000000)}'+
  H+'.cx-tabs{border-bottom:0}'+
  H+'.mn-box button:hover,'+H+'.mn-box button.on{background:var(--fry,#ffd54a);color:var(--bg,#000000)}'+
  H+'.cx-ok{background:transparent;border:1px solid var(--fry,#ffd54a);color:var(--text,#ffffff)}';
  (document.head||document.documentElement).appendChild(rh); }
function $(s,r){ return (r||document).querySelector(s); }
/* 허브 첫 페이지와 커뮤니티 페이지(community/)가 같은 파일을 써요. ROOT = 허브 맨 위 경로 */
var CMP=!!document.getElementById('community'), ROOT=document.body.getAttribute('data-root')||'', HR=document.body.hasAttribute('data-hub')?document.body.getAttribute('data-hub'):'https://frenchfries777.com/', CMURL=CMP?'':HR+'community/';
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function ago(iso){ var t=Date.parse(iso); if(!t) return ''; var m=Math.round((Date.now()-t)/60000);
  if(m<1) return '방금'; if(m<60) return F('{0}분 전',m); if(m<1440) return F('{0}시간 전',Math.round(m/60)); if(m<1440*7) return F('{0}일 전',Math.round(m/1440));
  return new Date(t).toISOString().slice(0,10); }

/* ===================== 뉴스: 세 게임과 허브의 패치노트 중 가장 최근 6개 ===================== */
var NEWS_N=6, news=[], hubNotes=[], notesBy={};
var NEWL=['zh','pt','ru','tr','it','pl','ar','nw'].indexOf(LANG)>=0;   /* the newer languages fall back to English, not Korean */
function trNote(n, N){
  if(LANG==='ko') return {title:n.title, items:n.items||[]};
  if(NEWL&&n.tr&&!n.tr[LANG]&&n.tr.en) return {title:n.tr.en.title||n.title, items:n.tr.en.items||n.items||[]};
  if(n.tr&&n.tr[LANG]) return {title:n.tr[LANG].title||n.title, items:n.tr[LANG].items||n.items||[]};
  if(N){ var b=String(n.build||''), k=[b, b.replace(/^v/,''), 'v'+b.replace(/^v/,'')], e=null; for(var i=0;i<k.length&&!e;i++) e=N[k[i]];
    if(e) return {title:(e.title&&(e.title[LANG]||NEWL&&e.title.en))||n.title, items:(n.items||[]).map(function(x,j){ var it=e.items&&e.items[j]; return (it&&(it[LANG]||NEWL&&it.en))||x; })}; }
  return {title:n.title, items:n.items||[]};
}
function siteDict(g){ return fetch(GAMES[g].site+'i18n.js',{cache:'no-cache'}).then(function(r){ return r.ok?r.text():''; }).then(function(t){
  if(!t) return null; try{ var w={}; new Function('window',t)(w); return (w.I18N&&w.I18N.N)||null; }catch(e){ return null; } },function(){ return null; }); }
function loadNews(){
  var box=$('#newsList'); if(!box) return Promise.resolve();
  return Promise.all(Object.keys(NSRC).map(function(g){
    return Promise.all([window.FF_REG_NOTES(NSRC[g]).then(function(l){ return l?{notes:l}:null; }), LANG==='ko'||!GAMES[g]||g==='stickseum'||g==='dummyparty'||g==='gatecrash'||g==='tumblecrown'?null:siteDict(g)])
      .then(function(x){ var d=x[0]; return ((d&&d.notes)||[]).map(function(n,i){ var t=trNote(n,x[1]); return {g:g, i:i, date:n.date||'', build:n.build||'', title:t.title, items:t.items, key:(n.date||'')+'|'+(n.build||'')+'|'+(n.title||'')}; }); });
  })).then(function(all){ hubNotes=all[0]; all.forEach(function(l){ if(l[0]) notesBy[l[0].g]=l.map(function(n){ return n.key; }); }); news=[].concat.apply([],all).sort(function(a,b){ return (b.date>a.date?1:b.date<a.date?-1:0)||(a.i-b.i); }); paintNews(); paintFollow(); });
}
var NEWS_COL={isleport:'#4aa8ff',vowkeep:'#b48cf0',dummyparty:'#ff7ab8',gatecrash:'#ff8a4a',tumblecrown:'#ef5b66'};
var NEWS_BAR={stickseum:'#3fe0c5',crownenvoy:'#f2dc94',beaconfall:'#f3e4b0',hub:'#ffd54a'};   /* 이름 색이 CSS에 있는 게임도 위쪽 색 줄을 똑같이 */
function paintNews(){
  var box=$('#newsList'); if(!box) return;
  if(!news.length){ box.innerHTML='<div class="cm-e">아직 소식이 없어요.</div>'; return; }
  box.innerHTML=news.slice(0,NEWS_N).map(function(n){ var G=NSRC[n.g], it=n.items.slice(0,4), nc=NEWS_COL[n.g], bc=nc||NEWS_BAR[n.g];      /* 모든 게임 카드가 이름 색과 위쪽 색 줄을 갖게 (Isleport는 Beaconfall과 색이 겹쳐 따로 정함) */
    return '<article class="nw '+G.cls+'"'+(bc?' style="border-top:3px solid '+bc+'"':'')+'><div class="nh" style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;font-size:13px"><span class="ng"'+(nc?' style="color:'+nc+'"':'')+'>'+esc(G.name)+'</span>'+(isNew(n)?'<span class="nnew">'+esc(F('새 패치노트'))+'</span>':'')+'<span class="nd" data-notr>'+esc(n.date)+(n.build?' · '+esc(String(n.build).replace(/\s*build\s*(\d+)/i,' b$1')):'')+'</span></div>'+
      '<h3 data-notr>'+esc(n.title)+'</h3><ul data-notr>'+it.map(function(x){ return '<li>'+esc(x)+'</li>'; }).join('')+'</ul>'+
      (n.items.length>4?'<div class="nmore">'+esc(F('외 {0}개',n.items.length-4))+'</div>':'')+
      (n.g==='hub'?'<a class="nl" href="https://frenchfries777.com/patchnotes/#hub">패치노트 전체 보기 →</a>':'<a class="nl" href="'+G.site+'#notes">패치노트 전체 보기 →</a>')+'</article>'; }).join('');
}

/* ---- 게임별 소식 받기: 구독한 게임에 새 패치노트가 올라오면 뉴스에 표시 (supabase-ff-follow.sql) ---- */
var FOLLOW_G=GLIST, follows={}, followOK=true;
function unseenN(g){ if(follows[g]===undefined||!follows[g]) return 0; var l=notesBy[g]||[]; for(var i=0;i<l.length;i++) if(l[i]===follows[g]) return i; return 0; }
function isNew(n){ return follows[n.g]!==undefined&&n.i<unseenN(n.g); }
async function loadFollows(){
  follows={}; followOK=true;
  if(me&&sb){ try{ var r=await sb.from('ff_follow').select('game,seen'); if(r.error) followOK=false; else (r.data||[]).forEach(function(x){ follows[x.game]=x.seen||''; }); }catch(e){ followOK=false; } }
  paintFollow(); paintNews();
}
function paintFollow(){
  var box=$('#followBar'); if(!box) return;
  if(!followOK){ box.innerHTML=''; return; }
  if(!me){ box.innerHTML='<span>'+esc(F('로그인하면 게임별로 새 패치노트를 알려 줘요.'))+'</span>'; return; }
  var total=0;
  box.innerHTML=FOLLOW_G.map(function(g){ var G=GAMES[g], on=follows[g]!==undefined, n=on?unseenN(g):0; total+=n;
    return '<button type="button" class="fchip'+(on?' on':'')+'" data-g="'+g+'">'+esc(G.name)+' 🔔 '+esc(F(on?'받는 중':'소식 받기'))+(n?'<i class="fnb">'+n+'</i>':'')+'</button>'; }).join('')+
    (total?'<div class="fmsg">'+esc(F('구독한 게임에 새 소식 {0}개가 있어요.',total))+'<a data-a="seen">'+esc(F('읽음으로 표시'))+'</a></div>':'');
  [].forEach.call(box.querySelectorAll('.fchip'),function(b){ b.onclick=function(){ toggleFollow(b.getAttribute('data-g')); }; });
  var s=box.querySelector('[data-a=seen]'); if(s) s.onclick=markSeen;
}
async function toggleFollow(g){
  if(!me) return login();
  try{
    if(follows[g]!==undefined){ var d=await sb.from('ff_follow').delete().eq('game',g); if(d.error) return; delete follows[g]; }
    else { var k=(notesBy[g]||[])[0]||'', u=await sb.from('ff_follow').upsert({user_id:me.id,game:g,seen:k},{onConflict:'user_id,game'}); if(u.error) return; follows[g]=k; }
  }catch(e){ return; }
  paintFollow(); paintNews();
}
async function markSeen(){
  var rows=[]; Object.keys(follows).forEach(function(g){ var k=(notesBy[g]||[])[0]; if(k&&unseenN(g)){ rows.push({user_id:me.id,game:g,seen:k}); } });
  if(!rows.length) return;
  try{ var r=await sb.from('ff_follow').upsert(rows,{onConflict:'user_id,game'}); if(r.error) return; }catch(e){ return; }
  rows.forEach(function(x){ follows[x.game]=x.seen; }); paintFollow(); paintNews();
}
/* 허브 패치노트는 패치노트 사이트에서 봐요 (옛 주소 #hubnotes 는 그쪽으로 보내요) */
function toPN(){ if(location.hash==='#hubnotes') location.replace('https://frenchfries777.com/patchnotes/#hub'); }

/* ===================== 공지 · 이벤트 배너 (관리자만 올리고, 닫으면 그 공지는 다시 안 보여요) ===================== */
var ANN_KEY='ff.annHide', anns=[];
function annKey(){ return window.FFAuth&&FFAuth.userKey?FFAuth.userKey(ANN_KEY):ANN_KEY; }
function annHidden(){ try{ return JSON.parse(localStorage.getItem(annKey())||'[]'); }catch(e){ return []; } }
async function loadAnn(){
  if(!sb) return; var r=await sb.from('ff_announce').select('*').order('created_at',{ascending:false}).limit(50); if(r.error){ anns=[]; paintAnn(); return; }
  anns=r.data||[]; paintAnn(); if(admin) annAdmin();
}
function annLive(a){ return a.active&&(!a.ends_at||Date.parse(a.ends_at)>Date.now()); }
function paintAnn(){
  var box=$('#annBar'); if(!box) return; var hid=annHidden();
  var live=anns.filter(function(a){ return annLive(a)&&hid.indexOf(a.id)<0; }).slice(0,3);
  box.innerHTML=live.map(function(a){ return '<div class="ann '+(a.kind==='event'?'ev':'nt')+'"><span class="ak">'+(a.kind==='event'?'🎉 이벤트':'📢 공지')+'</span><span class="ab" data-notr>'+esc(a.body)+'</span>'+
    (a.link&&/^https?:\/\//i.test(a.link)?'<a class="al" href="'+esc(a.link)+'" target="_blank" rel="noopener">자세히 →</a>':'')+(a.ends_at?'<span class="ae">'+esc(F('{0}까지',String(a.ends_at).slice(5,10).replace('-','/')))+'</span>':'')+
    '<button type="button" class="ax" data-id="'+a.id+'" aria-label="닫기">×</button></div>'; }).join('');
  [].forEach.call(box.querySelectorAll('.ax'),function(b){ b.onclick=function(){ var h=annHidden(); h.push(+b.getAttribute('data-id')); try{ localStorage.setItem(annKey(),JSON.stringify(h.slice(-50))); }catch(e){} paintAnn(); }; });
}

/* ===================== 커뮤니티 ===================== */
var sb=null, me=null, admin=false, names={}, tab='board';
function client(){ return window.FFAuth&&FFAuth.client&&FFAuth.client(); }
function login(){ if(window.FFAuth) FFAuth.openLogin(); }
function errText(e){ var m=String((e&&(e.message||e.details))||e||'');
  if(/too many|slow down/i.test(m)) return '너무 빨리 쓰고 있어요. 잠시 뒤에 다시 해 주세요.';
  if(/does not exist|schema cache|PGRST20|42P01/i.test(m+' '+(e&&e.code))) return '아직 준비 중이에요. (관리자가 Supabase에 SQL을 실행하면 열려요)';
  return '처리하지 못했어요. 잠시 뒤 다시 해 주세요.'; }
async function loadNames(ids){
  if(window.FFAuth&&FFAuth.loadDevs) await FFAuth.loadDevs();
  ids=ids.filter(function(id,i){ return id&&!names[id]&&ids.indexOf(id)===i; }); if(!ids.length||!sb) return;
  try{ var r=await sb.from('profiles').select('id,username,display_name').in('id',ids); ((r&&r.data)||[]).forEach(function(p){ names[p.id]=(p.display_name&&String(p.display_name).trim())||p.username||'???'; }); }catch(e){}
  try{ var ct=await sb.from('ff_custom_title').select('user_id,title').in('user_id',ids); ((ct&&!ct.error&&ct.data)||[]).forEach(function(x){ if(x.title) CT[x.user_id]=x.title; }); }catch(e){}
  if(CARDS) try{ var c=await sb.from('ff_card').select('user_id,title').in('user_id',ids); if(c.error) CARDS=false; ((c&&c.data)||[]).forEach(function(x){ if(TNAME[x.title]) titles[x.user_id]=x.title; }); }catch(e){}
}
/* 칭호 (ff-profile.js 의 TITLES 와 같은 id, supabase-ff-more.sql) */
var titles={}, CT={}, CARDS=true, TNAME={newbie:'새내기',traveler:'여행자',explorer:'탐험가',friendly:'다정한 친구',popular:'인기쟁이',writer:'글쟁이',commenter:'댓글러',chatter:'수다쟁이',helper:'도우미',allround:'만능',collector:'수집가',master:'달인',legend:'전설'};
function who(id){ var t=titles[id], ct=CT[id]; return '<a class="who" data-uid="'+esc(id)+'" data-notr>'+esc(names[id]||'???')+'</a>'+(window.FFAuth&&FFAuth.devBadge?FFAuth.devBadge(id):'')+(ct?' <span class="ttl">🏷️ <span data-notr>'+esc(ct)+'</span></span>':(t?' <span class="ttl">🏷️ <span>'+esc(TNAME[t])+'</span></span>':'')); }
document.addEventListener('click',function(e){ var a=e.target.closest&&e.target.closest('a.who[data-uid]'); if(a&&window.FFAuth){ e.preventDefault(); FFAuth.openProfile(a.getAttribute('data-uid')); } });
function blocked(id){ try{ return !!(window.FFAuth&&FFAuth.isBlocked&&FFAuth.isBlocked(id)); }catch(e){ return false; } }
function report(o){ if(!me) return login(); if(window.FFAuth&&FFAuth.openReport) FFAuth.openReport(o); }
window.addEventListener('ffblocks',function(){ if(tab==='board') listPosts(); else if(tab==='chat') paintChat(); });
function hubSync(){ try{ if(window.FFAuth&&FFAuth.syncHub) FFAuth.syncHub(); }catch(e){} }
function setTab(t){ tab=t; var bs=document.querySelectorAll('.cm-tabs button'); for(var i=0;i<bs.length;i++) bs[i].classList.toggle('on',bs[i].getAttribute('data-t')===t);
  var ps=document.querySelectorAll('.cm-p'); for(var j=0;j<ps.length;j++) ps[j].style.display=ps[j].getAttribute('data-p')===t?'':'none';
  if(t==='board') board(); else if(t==='chat') chat(); else if(t==='lfg') lfg(); else if(t==='gal') gallery(); else if(t==='poll'){ tab='board'; openPolls(); return board(); } else if(t==='feed') feed(); else feedback(); }
function scrollToCm(){ var c=$('#community'); if(c) c.scrollIntoView({behavior:'smooth',block:'start'}); }

/* ---- 사진: 줄여서(긴 쪽 1600px) Supabase 저장소 'ff-images/<내 id>/' 에 올리고, 글 · 채팅에는 주소만 저장 (supabase-ff-images.sql) ---- */
var PUB='https://kebsbuvuutilitwlvxzv.supabase.co/storage/v1/object/public/ff-images/', IMG=true;     // IMG=false: the images column is not there yet
function okImg(u){ return typeof u==='string'&&u.indexOf(PUB)===0&&/^[0-9a-f-]{36}\/[A-Za-z0-9._-]{1,80}$/.test(u.slice(PUB.length)); }
function thumbs(a){ a=(a||[]).filter(okImg); if(!a.length) return ''; var show=a.slice(0,2); return '<div class="cm-ths">'+show.map(function(u,i){ return '<span class="cm-thw"><img class="cm-th" alt="" loading="lazy" src="'+esc(u)+'">'+'</span>'; }).join('')+(a.length>2?'<span class="cm-thm">+'+(a.length-2)+'</span>':'')+'</div>'; }
function imgsHtml(a, cls){ a=(a||[]).filter(okImg); if(!a.length) return ''; return '<div class="'+cls+' n'+Math.min(a.length,4)+'">'+a.map(function(u){ return '<a href="'+esc(u)+'" target="_blank" rel="noopener"><img src="'+esc(u)+'" alt="" loading="lazy"></a>'; }).join('')+'</div>'; }
function shrink(file){ return new Promise(function(res,rej){
  if(!file||!/^image\//.test(file.type)) return rej('type');
  if(file.type==='image/gif'){ return file.size<=3145728?res(file):rej('big'); }                     // keep GIFs moving
  var u=URL.createObjectURL(file), im=new Image();
  im.onload=function(){ var k=Math.min(1,1600/Math.max(im.naturalWidth,im.naturalHeight)), c=document.createElement('canvas'); c.width=Math.max(1,Math.round(im.naturalWidth*k)); c.height=Math.max(1,Math.round(im.naturalHeight*k));
    c.getContext('2d').drawImage(im,0,0,c.width,c.height); URL.revokeObjectURL(u);
    c.toBlob(function(b){ if(b&&b.type==='image/webp'&&b.size<=3145728) return res(b); c.toBlob(function(j){ j&&j.size<=3145728?res(j):rej('big'); },'image/jpeg',0.85); },'image/webp',0.85); };
  im.onerror=function(){ URL.revokeObjectURL(u); rej('type'); }; im.src=u; }); }
async function upload(file){
  var b=await shrink(file), ext={'image/webp':'webp','image/jpeg':'jpg','image/png':'png','image/gif':'gif'}[b.type]||'jpg';
  var name=me.id+'/'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8)+'.'+ext;
  var r=await sb.storage.from('ff-images').upload(name, b, {contentType:b.type, cacheControl:'31536000', upsert:false});
  if(r.error) throw r.error; return PUB+name;
}
function imgErr(e){ return e==='big'?'사진이 너무 커요. (3MB까지)':(e==='type'?'사진 파일만 올릴 수 있어요.':(/bucket|not found|row-level|policy/i.test(String((e&&e.message)||e))?'아직 준비 중이에요. (관리자가 Supabase에 SQL을 실행하면 열려요)':errText(e))); }
function filesOf(ev){ var out=[], it=(ev.clipboardData&&ev.clipboardData.files)||[]; for(var i=0;i<it.length;i++) if(/^image\//.test(it[i].type)) out.push(it[i]); return out; }
/* select with the images column, or without it before supabase-ff-images.sql is run */
async function sel(table, cols, build, cnt){ var ex=(table==='ff_posts'&&ADV)?',topic,pinned,views':''; var r=await build(sb.from(table).select((IMG?cols+',images':cols)+ex, cnt));
  if(r.error){ var m=String(r.error.message||''); if(ex&&/topic|pinned|views/.test(m)){ ADV=false; return sel(table,cols,build,cnt); } if(IMG&&/images/.test(m)){ IMG=false; return sel(table,cols,build,cnt); } } return r; }

/* ---- 게시판 ---- */
var bFilter='all', bTopic='all', bPage=1, PER=15, ADV=true, bQuery='', bLimit=20, bOpen=null, bWriting=false, bScroll=false, likes={}, myLikes={}, LIKES=true;
var GOPT=gOpts('<option value="free">자유</option>');
function gameTag(g){ if(g==='devlog') return '<span class="tag">🛠️ 개발자 일지</span>'; return g==='free'?'<span class="tag">자유</span>':(GAMES[g]?'<span class="tag '+GAMES[g].cls+'">'+esc(GAMES[g].name)+'</span>':''); }
async function devOpt(){
  try{ if(!me||!window.FFAuth||!FFAuth.loadDevs) return; await FFAuth.loadDevs(); var s=document.querySelector('.cm-p[data-p=board] form.cm-w select[name=g]'); if(s&&FFAuth.devRole(me.id)&&!s.querySelector('option[value=devlog]')){ var o=document.createElement('option'); o.value='devlog'; o.textContent='🛠️ 개발자 일지'; s.appendChild(o); } }catch(e){}
}
/* ---- 말머리 · 공지 · 조회 · 레벨 · 아바타 (표 목록용, supabase-ff-board2.sql 이 없으면 이 칸들만 빠지고 그대로 동작) ---- */
var TOPICS=[['guide','공략'],['question','질문'],['brag','자랑'],['bug','버그'],['chat','잡담']], TN={guide:'공략',question:'질문',brag:'자랑',bug:'버그',chat:'잡담',notice:'공지'};
var AVB={}, LV={};
function avUrl(pick){ pick=/^[a-z0-9_-]{2,30}$/.test(pick||'')?pick:'account'; return 'https://frenchfries777.com/games/avatars/'+encodeURIComponent(pick)+(/^(stk|ce|bf|ip|dp|vk)_/.test(pick)?'.png':'.svg'); }
async function loadAvB(ids){ ids=ids.filter(function(id,i){ return id&&!(id in AVB)&&ids.indexOf(id)===i; }); if(!ids.length||!sb) return; ids.forEach(function(id){ AVB[id]=''; });
  try{ var r=await sb.from('ff_avatar').select('user_id,pick').in('user_id',ids); ((r&&!r.error&&r.data)||[]).forEach(function(x){ AVB[x.user_id]=x.pick||''; }); }catch(e){} }
async function loadLv(ids){ ids=ids.filter(function(id,i){ return id&&!(id in LV)&&ids.indexOf(id)===i; }); if(!ids.length||!sb) return; ids.forEach(function(id){ LV[id]=0; });
  try{ var r=await sb.from('ff_ach').select('user_id').in('user_id',ids).limit(5000); ((r&&!r.error&&r.data)||[]).forEach(function(x){ LV[x.user_id]=(LV[x.user_id]||0)+1; }); }catch(e){} }
function whoRow(id, short){ var nm=esc(names[id]||'???'); return '<span class="cm-av"><img src="'+esc(avUrl(AVB[id]))+'" alt="" width="22" height="22" loading="lazy" onerror="this.style.visibility=\'hidden\'"></span><a class="who" data-uid="'+esc(id)+'" data-notr>'+nm+'</a><i class="cm-lv" title="업적 5개마다 레벨이 올라요">Lv.'+(1+Math.floor((LV[id]||0)/5))+'</i>'+(!short&&window.FFAuth&&FFAuth.devBadge?FFAuth.devBadge(id):''); }
function fmtDate(iso){ var t=new Date(iso); if(isNaN(t)) return ''; var n=new Date(), p=function(v){ return (v<10?'0':'')+v; };
  if(t.toDateString()===n.toDateString()) return p(t.getHours())+':'+p(t.getMinutes());
  var y=t.getFullYear()===n.getFullYear()?'':String(t.getFullYear()).slice(2)+'.'; return y+p(t.getMonth()+1)+'.'+p(t.getDate()); }
function kfmt(n){ n=+n||0; return n>=1000?(Math.round(n/100)/10)+'k':String(n); }
function topicOpts(){ return '<option value="">말머리 없음</option>'+TOPICS.map(function(t){ return '<option value="'+t[0]+'">'+t[1]+'</option>'; }).join('')+(admin?'<option value="notice">공지</option>':''); }
function topicBtns(){ return '<button data-tp="all" class="on">전체</button>'+TOPICS.map(function(t){ return '<button data-tp="'+t[0]+'">'+t[1]+'</button>'; }).join(''); }

async function board(){
  var p=$('.cm-p[data-p=board]'); if(!p) return;
  devOpt();
  if(!p.dataset.ready){ p.dataset.ready='1';
    p.innerHTML='<div class="cm-bar"><div class="cm-f"><button data-f="all" class="on">전체</button><button data-f="hot">인기</button><button data-f="free">자유</button><button data-f="mine">내 글</button>'+gBtns()+'<button data-f="devlog">개발자 일지</button></div><div class="cm-tp"><span>말머리</span>'+topicBtns()+'</div></div>'+
      '<div class="cm-tool"><form class="cm-q" role="search"><input type="search" maxlength="40" placeholder="제목 · 내용으로 글 찾기" autocomplete="off"></form><button class="cm-btn cm-new">+ 글쓰기</button></div>'+
      '<form class="cm-w" style="display:none"><div class="cm-sels"><select name="g">'+GOPT+'</select><select name="tp">'+topicOpts()+'</select></div><input name="t" maxlength="80" placeholder="제목" required><textarea name="b" maxlength="4000" rows="6" placeholder="내용"></textarea><div class="cm-pv"></div><div class="cm-m"></div><div class="cm-acts"><label class="cm-btn2 cm-pick">사진<input type="file" accept="image/*" multiple hidden></label><span class="cm-sp"></span><button type="button" class="cm-btn2 cm-cancel">취소</button><button class="cm-btn">올리기</button></div></form>'+
      '<div class="cm-tbl"><div class="cm-hd"><span class="c-no">번호</span><span class="c-tp">말머리</span><span class="c-ti">제목</span><span class="c-au">글쓴이</span><span class="c-dt">날짜</span><span class="c-vw">조회</span><span class="c-rc">추천</span></div><div class="cm-list"></div></div><div class="cm-pg"></div>';
    p.querySelector('.cm-f').onclick=function(e){ var b=e.target.closest('button'); if(!b) return; bFilter=b.getAttribute('data-f'); bPage=1; bOpen=null; [].forEach.call(this.children,function(x){ x.classList.toggle('on',x===b); }); listPosts(); };
    p.querySelector('.cm-tp').onclick=function(e){ var b=e.target.closest('button'); if(!b) return; bTopic=b.getAttribute('data-tp'); bPage=1; bOpen=null; [].forEach.call(this.querySelectorAll('button'),function(x){ x.classList.toggle('on',x===b); }); listPosts(); };
    p.querySelector('.cm-pg').onclick=function(e){ var b=e.target.closest('button[data-pg]'); if(!b||b.disabled) return; bPage=+b.getAttribute('data-pg'); listPosts(); var t=p.querySelector('.cm-tbl'); if(t&&t.scrollIntoView) t.scrollIntoView({block:'start',behavior:'smooth'}); };
    p.querySelector('.cm-new').onclick=function(){ if(!me) return login(); bOpen=null; var w=p.querySelector('.cm-w'); w.style.display=w.style.display==='none'?'':'none'; if(w.style.display==='') w.t.focus(); if(p.classList.contains('cm-dtl')) listPosts(); };
    p.querySelector('.cm-cancel').onclick=function(){ p.querySelector('.cm-w').style.display='none'; pend=[]; paintPend(); };
    var pick=p.querySelector('.cm-pick input'); pick.onchange=function(){ addPend([].slice.call(this.files||[])); this.value=''; };
    p.querySelector('.cm-w textarea').addEventListener('paste',function(e){ var fs=filesOf(e); if(fs.length){ e.preventDefault(); addPend(fs); } });
    /* 사진 파일(PNG 등)을 글쓰기 칸 위로 끌어다 놓아도 추가돼요 */
    (function(){ var w=p.querySelector('.cm-w'); function hasFiles(e){ var t=(e.dataTransfer&&e.dataTransfer.types)||[]; return [].indexOf.call(t,'Files')>=0; }
      ['dragenter','dragover'].forEach(function(n){ w.addEventListener(n,function(e){ if(!hasFiles(e)) return; e.preventDefault(); w.classList.add('dz'); }); });
      w.addEventListener('dragleave',function(e){ if(!w.contains(e.relatedTarget)) w.classList.remove('dz'); });
      w.addEventListener('drop',function(e){ if(!hasFiles(e)) return; e.preventDefault(); w.classList.remove('dz'); var fs=[].slice.call(e.dataTransfer.files||[]).filter(function(f){ return /^image\//.test(f.type); }); if(fs.length) addPend(fs); }); })();
    /* 글 임시저장: 쓰던 글 제목·내용·게임을 이 기기에 남겨 두고, 닫았다가 다시 열면 이어 써요 (사진은 남지 않아요) */
    (function(){ var w=p.querySelector('.cm-w'), K='ff.board.draft';
      try{ var dr=JSON.parse(localStorage.getItem(K)||'null'); if(dr&&(dr.t||dr.b)){ w.t.value=dr.t||''; w.b.value=dr.b||''; if(dr.g&&w.g.querySelector('option[value="'+dr.g+'"]')) w.g.value=dr.g; w.style.display=''; w.querySelector('.cm-m').textContent='쓰던 글을 불러왔어요.'; } }catch(e){}
      function save(){ try{ if(w.t.value||w.b.value) localStorage.setItem(K,JSON.stringify({g:w.g.value,t:w.t.value,b:w.b.value})); else localStorage.removeItem(K); }catch(e){} }
      w.addEventListener('input',save); w.addEventListener('change',save); })();
    var qi=p.querySelector('.cm-q input'), qt=null; p.querySelector('.cm-q').onsubmit=function(e){ e.preventDefault(); clearTimeout(qt); bQuery=qi.value.trim(); bPage=1; bOpen=null; listPosts(); };
    qi.oninput=function(){ clearTimeout(qt); qt=setTimeout(function(){ var v=qi.value.trim(); if(v===bQuery) return; bQuery=v; bPage=1; bOpen=null; listPosts(); },350); };
    p.querySelector('.cm-w').onsubmit=async function(e){ e.preventDefault(); var f=this, m=f.querySelector('.cm-m'); if(!me) return login(); if(bWriting) return;
      var t=f.t.value.trim(), b=f.b.value.trim(); if(!t){ f.t.focus(); return; } if(!b&&!pend.length){ f.b.focus(); return; } bWriting=true; m.textContent='';
      var urls=[]; if(pend.length){ m.textContent='사진 올리는 중...'; try{ for(var i=0;i<pend.length;i++) urls.push(await upload(pend[i].f)); }catch(x){ bWriting=false; m.textContent=imgErr(x); return; } }
      var row={title:t, body:b, game:f.g.value}; if(urls.length) row.images=urls;
      if(ADV&&f.tp&&f.tp.value){ row.topic=f.tp.value; if(f.tp.value==='notice'&&admin) row.pinned=true; }
      var r=await sb.from('ff_posts').insert(row); bWriting=false;
      if(r.error){ m.textContent=errText(r.error); return; } m.textContent=''; f.reset(); try{ localStorage.removeItem('ff.board.draft'); }catch(e){} pend=[]; paintPend(); f.style.display='none'; hubSync(); bPage=1; bOpen=null; listPosts(); };
  }
  var tpSel=p.querySelector('.cm-w select[name=tp]'); if(tpSel&&admin&&!tpSel.querySelector('option[value=notice]')){ var no=document.createElement('option'); no.value='notice'; no.textContent='공지'; tpSel.appendChild(no); }
  listPosts();
}
var pend=[];
function addPend(fs){ var m=$('.cm-p[data-p=board] .cm-w .cm-m'); fs.forEach(function(f){ if(pend.length>=4){ if(m) m.textContent='사진은 4장까지 넣을 수 있어요.'; return; } if(!/^image\//.test(f.type)) return; pend.push({f:f, u:URL.createObjectURL(f)}); }); paintPend(); }
function paintPend(){ var v=$('.cm-p[data-p=board] .cm-pv'); if(!v) return; v.innerHTML='';
  pend.forEach(function(x,i){ var d=document.createElement('div'); d.className='cm-pi'; d.innerHTML='<img alt=""><button type="button" title="빼기">×</button>'; d.querySelector('img').src=x.u;
    d.querySelector('button').onclick=function(){ URL.revokeObjectURL(x.u); pend.splice(i,1); paintPend(); }; v.appendChild(d); }); }
var PCOLS='id,user_id,game,title,body,created_at,edited_at';
var bSeen=0; try{ bSeen=+localStorage.getItem('ff.board.seen')||0; }catch(e){}
/* search word for a PostgREST or=(...) filter: characters that would break the filter are dropped */
function qWord(v){ return String(v||'').replace(/[,()*%\\"'.:]/g,' ').replace(/\s+/g,' ').trim().slice(0,40); }
function mark(t){ var w=qWord(bQuery); if(!w) return esc(t); var re=new RegExp('('+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+')','gi'); return String(t).split(re).map(function(x,k){ return k%2?'<mark>'+esc(x)+'</mark>':esc(x); }).join(''); }
async function listPosts(){
  var p=$('.cm-p[data-p=board]'), L=p&&p.querySelector('.cm-list'), PG=p&&p.querySelector('.cm-pg'); if(!L||!sb) return;
  var r, rows, notes=[], total=0, paged=false; PG.innerHTML='';
  if(bFilter==='hot'){
    /* 인기 = 좋아요 + 댓글 수 (최근 글 120개 중에서 계산) */
    r=await sel('ff_posts',PCOLS,function(q){ return q.order('created_at',{ascending:false}).limit(120); });
    if(r.error){ L.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
    var all=(r.data||[]), ids=all.map(function(x){ return x.id; }), sc={};
    if(ids.length){
      var lr=await sb.from('ff_likes').select('post_id').in('post_id',ids).limit(5000), cr=await sb.from('ff_comments').select('post_id').in('post_id',ids).limit(5000);
      ((lr&&lr.data)||[]).concat((cr&&cr.data)||[]).forEach(function(x){ sc[x.post_id]=(sc[x.post_id]||0)+1; });
    }
    rows=all.filter(function(x){ return sc[x.id]; }).sort(function(a,b){ return sc[b.id]-sc[a.id]||Date.parse(b.created_at)-Date.parse(a.created_at); }).slice(0,20);
    if(bQuery){ var lq=bQuery.toLowerCase(); rows=rows.filter(function(x){ return (x.title+' '+(x.body||'')).toLowerCase().indexOf(lq)>=0; }); }
  } else if(bFilter==='mine'){
    if(!me){ L.innerHTML='<div class="cm-e">로그인하면 내가 쓴 글과 댓글 단 글을 모아 볼 수 있어요.</div>'; return; }
    var mc=await sb.from('ff_comments').select('post_id').eq('user_id',me.id).order('created_at',{ascending:false}).limit(200), mids=[]; ((mc&&mc.data)||[]).forEach(function(x){ if(mids.indexOf(x.post_id)<0) mids.push(x.post_id); });
    r=await sel('ff_posts',PCOLS,function(q){ q=q.order('created_at',{ascending:false}).limit(60); q=mids.length?q.or('user_id.eq.'+me.id+',id.in.('+mids.join(',')+')'):q.eq('user_id',me.id); var w=qWord(bQuery); return w?q.or('title.ilike.*'+w+'*,body.ilike.*'+w+'*'):q; });
    if(r.error){ L.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
    rows=r.data||[];
  } else {
    var from=(bPage-1)*PER; paged=true;
    r=await sel('ff_posts',PCOLS,function(q){ q=q.order('created_at',{ascending:false}).range(from,from+PER-1); if(bFilter!=='all') q=q.eq('game',bFilter); if(ADV){ q=q.eq('pinned',false); if(bTopic!=='all') q=q.eq('topic',bTopic); } var w=qWord(bQuery); return w?q.or('title.ilike.*'+w+'*,body.ilike.*'+w+'*'):q; },{count:'exact'});
    if(r.error){ L.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
    rows=r.data||[]; total=r.count||rows.length;
    if(ADV&&!bQuery&&(bTopic==='all'||bTopic==='notice')){ var nr=await sel('ff_posts',PCOLS,function(q){ return q.eq('pinned',true).order('created_at',{ascending:false}).limit(5); }); if(!nr.error) notes=nr.data||[]; }
  }
  p.classList.toggle('cm-noadv',!ADV);
  if(bOpen&&!bQuery&&!rows.concat(notes).some(function(x){ return x.id===bOpen; })){ var one=await sel('ff_posts',PCOLS,function(q){ return q.eq('id',bOpen).limit(1); }); if(one.data&&one.data[0]) rows.unshift(one.data[0]); }
  rows=rows.filter(function(x){ return !blocked(x.user_id); }); notes=notes.filter(function(x){ return !blocked(x.user_id); });
  var every=notes.concat(rows), eids=every.map(function(x){ return x.id; }), uids=every.map(function(x){ return x.user_id; });
  await loadLikes(eids);
  var cnt={}; if(every.length){ var c=await sb.from('ff_comments').select('post_id').in('post_id',eids).limit(3000); ((c&&c.data)||[]).forEach(function(x){ cnt[x.post_id]=(cnt[x.post_id]||0)+1; }); }
  await Promise.all([loadNames(uids), loadAvB(uids), loadLv(uids)]);
  var open=bOpen&&every.filter(function(x){ return x.id===bOpen; })[0];
  p.classList.toggle('cm-dtl',!!open);
  pbSync(!!open);
  if(open){ detail(L,p,open,cnt[open.id]||0); return; }
  if(bOpen) bOpen=null;
  L.innerHTML=every.length?'':'<div class="cm-e">'+(bQuery?'검색 결과가 없어요.':(bFilter==='hot'?'아직 좋아요를 받은 글이 없어요.':bFilter==='mine'?'아직 내가 쓰거나 댓글 단 글이 없어요.':'아직 글이 없어요. 첫 글을 써 보세요!'))+'</div>';
  notes.forEach(function(x){ L.appendChild(rowEl(x,cnt,true)); });
  rows.forEach(function(x){ L.appendChild(rowEl(x,cnt,false)); });
  if(paged) pager(PG,total);
  try{ localStorage.setItem('ff.board.seen',String(Date.now())); }catch(e){}
}
function rowEl(x, cnt, pin){
  var d=document.createElement('div'); d.className='cm-row'+(pin?' pin':''); d.dataset.id=x.id; d.dataset.g=x.game||''; d.tabIndex=0; d.setAttribute('role','link');
  var nw=bSeen&&Date.parse(x.created_at)>bSeen&&!(me&&me.id===x.user_id), tp=x.topic||'', ex=String(x.body||'').replace(/\s+/g,' ').trim().slice(0,120);
  d.innerHTML='<span class="c-no">'+(pin?'공지':x.id)+'</span><span class="c-tp">'+(tp?esc(TN[tp]||''):'')+'</span>'+
    '<span class="c-ti">'+gameTag(x.game)+'<b class="cm-t" data-notr>'+mark(x.title)+'</b>'+((x.images||[]).length?'<span class="cm-pic">'+F('사진 {0}장',x.images.length)+'</span>':'')+(cnt[x.id]?'<em class="cm-cn">['+cnt[x.id]+']</em>':'')+(nw?'<i class="cm-nn" title="새 글">N</i>':'')+'</span>'+
    '<span class="c-au">'+whoRow(x.user_id,true)+'</span><span class="c-dt" title="'+esc(ago(x.created_at))+'">'+esc(fmtDate(x.created_at))+'</span><span class="c-vw">'+(ADV?kfmt(x.views):'')+'</span><span class="c-rc">'+(likes[x.id]||0)+'</span>'+
    (ex?'<span class="cm-prev" data-notr><small>미리보기</small>'+esc(ex)+(String(x.body||'').trim().length>120?'…':'')+'</span>':'');
  function go(){ bOpen=x.id; bScroll=true; listPosts(); }
  d.onclick=function(e){ if(e.target.closest('a.who')) return; go(); };
  d.onkeydown=function(e){ if(e.key==='Enter'&&!e.target.closest('a.who')) go(); };
  return d;
}
function pager(PG,total){
  var pages=Math.max(1,Math.ceil(total/PER)); if(pages<2) return; if(bPage>pages) bPage=pages;
  var a=Math.max(1,Math.min(bPage-2,pages-4)), b=Math.min(pages,a+4), h='<button data-pg="'+(bPage-1)+'" aria-label="이전" '+(bPage<=1?'disabled':'')+'>‹</button>';
  for(var i=a;i<=b;i++) h+='<button data-pg="'+i+'"'+(i===bPage?' class="on" aria-current="page"':'')+'>'+i+'</button>';
  PG.innerHTML=h+'<button data-pg="'+(bPage+1)+'" aria-label="다음" '+(bPage>=pages?'disabled':'')+'>›</button>';
}
/* 글 화면: 목록을 닫고 글 하나를 크게 보여줘요 (추천 · 답글 · 이전/다음 글) */
function detail(L,p,x,ccount){
  var viewed=false, k='ff.pv.'+x.id; if(ADV){ try{ viewed=!!sessionStorage.getItem(k); sessionStorage.setItem(k,'1'); }catch(e){} if(!viewed){ x.views=(x.views||0)+1; sb.rpc('ff_post_view',{p_id:x.id}).then(function(){},function(){}); } }
  var d=document.createElement('div'); d.className='cm-post cm-dt open'; d.dataset.id=x.id; d.dataset.g=x.game||'';
  var tp=x.topic||'';
  d.innerHTML='<div class="cm-dbar"><button type="button" class="cm-btn2 cm-bk">← 게시판</button><span class="cm-crumb">커뮤니티 / 게시판'+(tp?' / '+esc(TN[tp]||''):'')+'</span></div>'+
    '<div class="cm-dh"><div class="cm-dtags">'+(x.pinned?'<span class="tag cm-pn">공지</span>':'')+(tp?'<span class="tag cm-tpg">'+esc(TN[tp]||'')+'</span>':'')+gameTag(x.game)+'</div><h2 class="cm-dtitle" data-notr>'+esc(x.title)+'</h2>'+
    '<div class="cm-dm">'+whoRow(x.user_id)+'<span>'+esc(fmtDate(x.created_at))+(x.edited_at?' (수정됨)':'')+'</span>'+(ADV?'<span>조회 '+kfmt(x.views)+'</span>':'')+'<span class="cm-dl">추천 '+(likes[x.id]||0)+'</span><span>댓글 '+ccount+'</span></div></div>'+
    '<div class="cm-body"></div><div class="cm-dnav"><button type="button" class="cm-btn2 cm-bk">목록으로</button></div>';
  [].forEach.call(d.querySelectorAll('.cm-bk'),function(b){ b.onclick=function(){ bOpen=null; listPosts(); try{ window.scrollTo({top:Math.max(0,(document.getElementById('community')||document.body).getBoundingClientRect().top+window.pageYOffset-80)}); }catch(e){} }; });
  L.innerHTML=''; L.appendChild(d); openPost(d,x);
  if(bScroll){ bScroll=false; setTimeout(function(){ d.scrollIntoView({behavior:'smooth',block:'start'}); },60); }
}
/* ---- 좋아요 (supabase-ff-social.sql) ---- */
async function loadLikes(ids){
  likes={}; myLikes={}; if(!LIKES||!ids.length) return;
  var r=await sb.from('ff_likes').select('post_id,user_id').in('post_id',ids).limit(5000);
  if(r.error){ if(/does not exist|schema cache|PGRST20|42P01/i.test(String(r.error.message||'')+' '+r.error.code)) LIKES=false; return; }
  (r.data||[]).forEach(function(x){ likes[x.post_id]=(likes[x.post_id]||0)+1; if(me&&x.user_id===me.id) myLikes[x.post_id]=1; });
}
function likeBtn(d, x, B){
  var b=document.createElement('button'); b.className='cm-btn2 cm-like'+(myLikes[x.id]?' on':''); b.innerHTML='▲ 추천 <span data-notr>'+(likes[x.id]||0)+'</span>';
  b.onclick=async function(){ if(!me) return login(); if(b.disabled) return; b.disabled=true; var on=!myLikes[x.id];
    var r=on?await sb.from('ff_likes').insert({post_id:x.id}):await sb.from('ff_likes').delete().eq('post_id',x.id).eq('user_id',me.id); b.disabled=false;
    if(r.error&&!/duplicate|23505/i.test(String(r.error.message||'')+' '+r.error.code)){ B.querySelector('.cm-m').textContent=errText(r.error); return; }
    if(on){ myLikes[x.id]=1; likes[x.id]=(likes[x.id]||0)+1; hubSync(); } else { delete myLikes[x.id]; likes[x.id]=Math.max(0,(likes[x.id]||1)-1); }
    b.classList.toggle('on',on); b.querySelector('span').textContent=likes[x.id];
    var dl=d.querySelector('.cm-dl'); if(dl) dl.textContent='추천 '+(likes[x.id]||0); var lc=d.querySelector('.cm-lc'); if(!d.querySelector('.cm-ph')) lc=null; else if(likes[x.id]){ if(!lc){ lc=document.createElement('span'); lc.className='cm-c cm-lc'; d.querySelector('.cm-ph').appendChild(lc); } lc.textContent='👍 '+likes[x.id]; } else if(lc) lc.remove(); };
  return b;
}
function reportBtn(o, cls){ var b=document.createElement('button'); b.className=cls||'cm-btn2'; b.title='신고'; b.textContent=cls?'🚩':'🚩 신고'; b.onclick=function(e){ e.stopPropagation(); report(o); }; return b; }
function editPost(d, x, B){
  var T=B.querySelector('.cm-txt'); if(B.querySelector('.cm-ed')) return;
  var f=document.createElement('form'); f.className='cm-w cm-ed'; f.style.display='block';
  f.innerHTML='<input name="t" maxlength="80" required><textarea name="b" rows="6" maxlength="4000"></textarea><div class="cm-row" style="display:flex;gap:8px;margin-top:8px"><button class="cm-btn" type="submit">저장</button><button class="cm-btn2" type="button" style="margin-top:0">취소</button></div><div class="cm-m"></div>';
  f.t.value=x.title||''; f.b.value=x.body||''; B.insertBefore(f,B.firstChild); T.style.display='none';
  var close=function(){ f.remove(); if(x.body) T.style.display=''; };
  f.querySelector('.cm-btn2').onclick=close;
  f.onsubmit=async function(e){ e.preventDefault(); var t=f.t.value.trim(), b=f.b.value.trim(), m=f.querySelector('.cm-m'); if(!t) return; if(!b&&!(x.images||[]).length){ m.textContent='내용을 적어 주세요.'; return; }
    var r=await sb.from('ff_posts').update({title:t, body:b||' ', edited_at:new Date().toISOString()}).eq('id',x.id).eq('user_id',me.id); if(r.error){ m.textContent=errText(r.error); return; }
    bOpen=x.id; listPosts(); };
}
async function openPost(d, x){
  var B=d.querySelector('.cm-body'); B.innerHTML='<div class="cm-txt" data-notr></div>'+imgsHtml(x.images,'cm-gal')+'<div class="cm-acts2"></div><div class="cm-cms"></div><div class="cm-rpl" hidden></div><form class="cm-cf"><input maxlength="1000" placeholder="댓글을 남겨 보세요"><button class="cm-btn">등록</button></form><div class="cm-m"></div>';
  setMn(B.querySelector('.cm-txt'),x.body); if(!x.body) B.querySelector('.cm-txt').style.display='none';
  if(LIKES) B.querySelector('.cm-acts2').appendChild(likeBtn(d,x,B));
  if(RX) loadRx('post',[x.id]).then(function(){ var bar=rxBar('post',x.id); if(bar) B.querySelector('.cm-acts2').insertBefore(bar, B.querySelector('.cm-acts2').children[1]||null); });
  if(!me||me.id!==x.user_id) B.querySelector('.cm-acts2').appendChild(reportBtn({kind:'post', id:x.id, user:x.user_id, text:x.title+' / '+x.body}));
  if(admin&&ADV){ var pn=document.createElement('button'); pn.className='cm-btn2'; pn.textContent=x.pinned?'공지 해제':'공지로 고정'; pn.onclick=async function(){ var r=await sb.rpc('ff_pin_post',{p_id:x.id,p_pin:!x.pinned}); if(r.error) B.querySelector('.cm-m').textContent=errText(r.error); else listPosts(); }; B.querySelector('.cm-acts2').appendChild(pn); }
  if(me&&me.id===x.user_id){ var ed=document.createElement('button'); ed.className='cm-btn2'; ed.textContent='글 수정'; ed.onclick=function(){ editPost(d,x,B); }; B.querySelector('.cm-acts2').appendChild(ed); }
  if(me&&(me.id===x.user_id||admin)){ var del=document.createElement('button'); del.className='cm-btn2'; del.textContent='글 삭제'; del.onclick=async function(){ if(!del.dataset.s){ del.dataset.s=1; del.textContent='정말 삭제할까요?'; return; } var r=await sb.from('ff_posts').delete().eq('id',x.id); if(r.error) B.querySelector('.cm-m').textContent=errText(r.error); else { bOpen=null; listPosts(); } }; B.querySelector('.cm-acts2').appendChild(del); }
  var cf=B.querySelector('.cm-cf'); cf.onsubmit=async function(e){ e.preventDefault(); if(!me) return login(); var v=cf.querySelector('input').value.trim(); if(!v) return;
    var row={post_id:x.id, body:v}; if(CADV&&B.dataset.reply) row.parent_id=+B.dataset.reply; var r=await sb.from('ff_comments').insert(row); if(r.error){ B.querySelector('.cm-m').textContent=errText(r.error); return; } cf.reset(); delete B.dataset.reply; B.querySelector('.cm-rpl').hidden=true; hubSync(); comments(B,x); };
  comments(B,x);
}
var CADV=true;
async function comments(B, x){
  var C=B.querySelector('.cm-cms'), r=await sb.from('ff_comments').select('id,user_id,body,created_at'+(CADV?',parent_id':'')).eq('post_id',x.id).order('created_at').limit(300);
  if(r&&r.error&&CADV&&/parent_id/.test(String(r.error.message||''))){ CADV=false; return comments(B,x); }
  var rows=((r&&r.data)||[]).filter(function(c){ return !blocked(c.user_id); }), uids=rows.map(function(c){ return c.user_id; });
  await Promise.all([loadNames(uids), loadAvB(uids), loadLv(uids), loadRx('comment',rows.map(function(c){ return c.id; }))]);
  var byId={}, kids={}, tops=[]; rows.forEach(function(c){ byId[c.id]=c; });
  rows.forEach(function(c){ if(CADV&&c.parent_id&&byId[c.parent_id]){ (kids[c.parent_id]=kids[c.parent_id]||[]).push(c); } else tops.push(c); });
  C.innerHTML='<div class="cm-cmh">댓글 <b>'+rows.length+'</b></div>';
  function mk(c, kid){ var e=document.createElement('div'); e.className='cm-cm'+(kid?' cm-re':'');
    e.innerHTML='<div class="cm-meta">'+whoRow(c.user_id)+(c.user_id===x.user_id?'<i class="cm-ow">글쓴이</i>':'')+' · <span>'+esc(ago(c.created_at))+'</span></div><div class="cm-ct" data-notr></div>'; setMn(e.querySelector('.cm-ct'),c.body);
    if(me&&(me.id===c.user_id||admin)){ var x2=document.createElement('button'); x2.className='cm-x'; x2.title='삭제'; x2.textContent='×'; x2.onclick=async function(){ await sb.from('ff_comments').delete().eq('id',c.id); comments(B,x); }; e.appendChild(x2); }
    else if(me) e.appendChild(reportBtn({kind:'comment', id:c.id, user:c.user_id, text:c.body}, 'cm-x cm-rp'));
    var ac=document.createElement('div'); ac.className='cm-ca';
    var rb=rxBar('comment',c.id); if(rb) ac.appendChild(rb);
    if(CADV){ var rp=document.createElement('button'); rp.type='button'; rp.className='cm-rpb'; rp.textContent='답글'; rp.onclick=function(){ if(!me) return login(); B.dataset.reply=kid?c.parent_id:c.id; var h=B.querySelector('.cm-rpl'); h.hidden=false; h.innerHTML='<span data-notr>'+esc(names[c.user_id]||'???')+'</span>님에게 답글 <button type="button">취소</button>'; h.querySelector('button').onclick=function(){ delete B.dataset.reply; h.hidden=true; }; var inp=B.querySelector('.cm-cf input'); inp.focus(); }; ac.appendChild(rp); }
    e.appendChild(ac); return e; }
  tops.forEach(function(c){ C.appendChild(mk(c,false)); (kids[c.id]||[]).forEach(function(k){ C.appendChild(mk(k,true)); }); });
}

/* ---- 이모지 반응: 글 · 댓글 · 채팅 (supabase-ff-react.sql) ---- */
var EMO=['😂','😮','😢','🔥','❤️','👏'], RX=true, rx={}, rxT=null;      // rx['post:12'] = {'😂':{n:2, me:true}}
async function loadRx(kind, ids){
  if(!RX||!sb||!ids.length) return;
  var r=await sb.from('ff_reacts').select('target,user_id,emoji').eq('kind',kind).in('target',ids).limit(5000);
  if(r.error){ if(/does not exist|schema cache|PGRST20|42P01/i.test(String(r.error.message||'')+' '+r.error.code)) RX=false; return; }
  ids.forEach(function(id){ delete rx[kind+':'+id]; });
  (r.data||[]).forEach(function(x){ if(blocked(x.user_id)) return; var o=rx[kind+':'+x.target]||(rx[kind+':'+x.target]={}), e=o[x.emoji]||(o[x.emoji]={n:0,me:false}); e.n++; if(me&&x.user_id===me.id) e.me=true; });
}
function rxBar(kind, id){ if(!RX) return null; var bar=document.createElement('div'); bar.className='rx'; paintRx(bar,kind,id); return bar; }
function paintRx(bar, kind, id){
  var o=rx[kind+':'+id]||{}, h='';
  EMO.forEach(function(e){ var v=o[e]; if(v&&v.n) h+='<button type="button" class="rx-c'+(v.me?' on':'')+'" data-e="'+e+'">'+e+'<span data-notr>'+v.n+'</span></button>'; });
  bar.innerHTML=h+'<span class="rx-w"><button type="button" class="rx-add" title="반응 달기" aria-label="반응 달기">☺︎+</button><span class="rx-p" hidden>'+EMO.map(function(e){ return '<button type="button" data-e="'+e+'">'+e+'</button>'; }).join('')+'</span></span>';
  bar.onclick=async function(ev){ ev.stopPropagation(); var b=ev.target.closest('button'); if(!b) return;
    if(b.classList.contains('rx-add')){ var pk=bar.querySelector('.rx-p'), was=pk.hidden; closeRx(); pk.hidden=!was; if(was){ pk.style.transform=''; var rc=pk.getBoundingClientRect(), dx=Math.min(0,innerWidth-8-rc.right)+Math.max(0,8-rc.left); if(dx) pk.style.transform='translateX('+dx+'px)'; } return; }
    var e=b.getAttribute('data-e'); if(!e) return; if(!me) return login(); if(bar.dataset.busy) return; bar.dataset.busy=1;
    await toggleRx(kind,id,e); delete bar.dataset.busy; paintRx(bar,kind,id); };
}
function closeRx(){ [].forEach.call(document.querySelectorAll('.rx-p'),function(x){ x.hidden=true; }); }
document.addEventListener('click',function(e){ if(!(e.target.closest&&e.target.closest('.rx-w'))) closeRx(); });
async function toggleRx(kind, id, e){
  var o=rx[kind+':'+id]||(rx[kind+':'+id]={}), v=o[e]||(o[e]={n:0,me:false}), on=!v.me;
  var r=on?await sb.from('ff_reacts').insert({kind:kind, target:id, emoji:e}):await sb.from('ff_reacts').delete().eq('kind',kind).eq('target',id).eq('user_id',me.id).eq('emoji',e);
  if(r.error&&!/duplicate|23505/i.test(String(r.error.message||'')+' '+r.error.code)) return;
  v.me=on; v.n=Math.max(0,v.n+(on?1:-1));
}

/* ---- 채팅 (모두가 보는 방 하나, 새 메시지는 바로 보여요) ---- */
var chatRows=[], chatChan=null, chatPoll=null, chatLive=false;
async function chat(){
  var p=$('.cm-p[data-p=chat]'); if(!p) return;
  if(!p.dataset.ready){ p.dataset.ready='1';
    p.innerHTML='<div class="cm-chat"></div><form class="cm-cf cm-send"><label class="cm-btn2 cm-pick" title="사진 보내기">🖼️<input type="file" accept="image/*" hidden></label><input maxlength="300" placeholder="메시지 보내기" autocomplete="off"><button class="cm-btn">보내기</button></form><div class="cm-m"></div>';
    p.querySelector('.cm-send').onsubmit=async function(e){ e.preventDefault(); if(!me) return login(); var i=this.querySelector('input:not([type=file])'), v=i.value.trim(); if(!v) return; i.value='';
      var r=await sb.from('ff_chat').insert({body:v}); var m=p.querySelector('.cm-m'); m.textContent=r.error?errText(r.error):''; if(r.error){ i.value=v; return; } hubSync(); if(!chatLive) pullChat(); };
    var sendImg=async function(file){ if(!me) return login(); var m=p.querySelector('.cm-m'), i=p.querySelector('.cm-send input:not([type=file])'), v=i.value.trim(); m.textContent='사진 올리는 중...';
      var u; try{ u=await upload(file); }catch(x){ m.textContent=imgErr(x); return; }
      var r=await sb.from('ff_chat').insert({body:v, images:[u]}); m.textContent=r.error?errText(r.error):''; if(r.error) return; i.value=''; hubSync(); if(!chatLive) pullChat(); };
    p.querySelector('.cm-send .cm-pick input').onchange=function(){ var f=this.files&&this.files[0]; this.value=''; if(f) sendImg(f); };
    p.querySelector('.cm-send input:not([type=file])').addEventListener('paste',function(e){ var fs=filesOf(e); if(fs.length){ e.preventDefault(); sendImg(fs[0]); } });
  }
  paintSend(); await pullChat(); watchChat();
}
function paintSend(){ var p=$('.cm-p[data-p=chat]'); if(!p) return; var i=p.querySelector('.cm-send input:not([type=file])'); if(i) i.placeholder=me?'메시지 보내기':'로그인하면 채팅할 수 있어요'; }
async function pullChat(){
  if(!sb) return; var r=await sel('ff_chat','id,user_id,body,created_at',function(q){ return q.order('created_at',{ascending:false}).limit(60); });
  var p=$('.cm-p[data-p=chat]'); if(r.error){ p.querySelector('.cm-chat').innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
  chatRows=(r.data||[]).reverse(); await loadNames(chatRows.map(function(x){ return x.user_id; })); await loadRx('chat',chatRows.map(function(x){ return x.id; })); paintChat();
}
function paintChat(){
  var box=$('.cm-p[data-p=chat] .cm-chat'); if(!box) return; var stick=box.scrollHeight-box.scrollTop-box.clientHeight<60;
  var vis=chatRows.filter(function(x){ return !blocked(x.user_id); });
  /* 메시지마다 만든 말풍선을 기억해 두고, 바뀐 것만 새로 만들어요 (예전에는 매번 전부 지우고 다시 그렸어요) */
  var cache=box._c||(box._c={}), keep={};
  if(!vis.length){ box.innerHTML='<div class="cm-e">아직 메시지가 없어요. 먼저 인사해 보세요!</div>'; box._c={}; }
  else {
    var ph=box.querySelector('.cm-e'); if(ph) ph.remove();
    var ref=box.firstChild;
    vis.forEach(function(x){
      var rb=rxBar('chat',x.id), sig=(rb?rb.outerHTML:'')+'|'+(me?me.id:'')+'|'+(admin?1:0)+'|'+ago(x.created_at)+'|'+(x.body||'').length+'|'+(x.images?x.images.length:0), d=cache[x.id];
      if(!d||d._sig!==sig){
        d=document.createElement('div'); d.className='cm-msg'+(me&&x.user_id===me.id?' mine':'');
        d.innerHTML='<div class="cm-meta">'+who(x.user_id)+' · <span>'+esc(ago(x.created_at))+'</span></div><div class="cm-bub" data-notr></div>'; var bub=d.querySelector('.cm-bub'); setMn(bub,x.body);
        var ih=imgsHtml(x.images,'cm-cimg'); if(ih){ bub.insertAdjacentHTML('beforeend',ih); if(!x.body) bub.classList.add('only'); [].forEach.call(bub.querySelectorAll('img'),function(im){ im.onload=function(){ if(box.dataset.stick==='1') box.scrollTop=box.scrollHeight; }; }); }
        if(me&&(me.id===x.user_id||admin)){ var b=document.createElement('button'); b.className='cm-x'; b.title='삭제'; b.textContent='×'; b.onclick=async function(){ await sb.from('ff_chat').delete().eq('id',x.id); chatRows=chatRows.filter(function(y){ return y.id!==x.id; }); paintChat(); }; d.appendChild(b); }
        else if(me) d.appendChild(reportBtn({kind:'chat', id:x.id, user:x.user_id, text:x.body}, 'cm-x cm-rp'));
        if(rb) d.appendChild(rb);
        d._sig=sig; cache[x.id]=d;
      }
      keep[x.id]=1;
      if(d===ref) ref=ref.nextSibling; else box.insertBefore(d,ref);
    });
    while(ref){ var nx=ref.nextSibling; ref.remove(); ref=nx; }
    Object.keys(cache).forEach(function(id){ if(!keep[id]) delete cache[id]; });
  }
  if(stick||!box.dataset.once){ box.dataset.once=1; box.scrollTop=box.scrollHeight; }
  box.dataset.stick=(stick||box.scrollHeight-box.scrollTop-box.clientHeight<60)?'1':'0';
  if(!box.dataset.sl){ box.dataset.sl=1; box.addEventListener('scroll',function(){ box.dataset.stick=box.scrollHeight-box.scrollTop-box.clientHeight<60?'1':'0'; }); }
}
function watchChat(){
  if(chatChan||!sb) return;
  try{ chatChan=sb.channel('ff-hub-chat').on('postgres_changes',{event:'INSERT',schema:'public',table:'ff_chat'},async function(pl){ var x=pl&&pl.new; if(!x||chatRows.some(function(y){ return y.id===x.id; })) return; await loadNames([x.user_id]); chatRows.push(x); if(chatRows.length>200) chatRows.shift(); paintChat(); })
      .on('postgres_changes',{event:'DELETE',schema:'public',table:'ff_chat'},function(pl){ var id=pl&&pl.old&&pl.old.id; if(id){ chatRows=chatRows.filter(function(y){ return y.id!==id; }); paintChat(); } })
      .on('postgres_changes',{event:'*',schema:'public',table:'ff_reacts'},function(pl){ var k=(pl&&(pl.new&&pl.new.kind||pl.old&&pl.old.kind)); if(k&&k!=='chat') return; clearTimeout(rxT); rxT=setTimeout(function(){ loadRx('chat',chatRows.map(function(y){ return y.id; })).then(paintChat); },400); })
      .subscribe(function(st){ chatLive=st==='SUBSCRIBED'; }); }catch(e){}
  chatPoll=setInterval(function(){ if(tab==='chat'&&!chatLive&&document.visibilityState!=='hidden') pullChat(); }, 8000);     // if live updates are not available
}

/* ---- 친구 소식: 친구가 최근 2주 동안 달성한 도전과제 · 처음 시작한 게임 · 쓴 글 ---- */
var achCat={};
function achMap(g){ if(g==='gatecrash'||g==='tumblecrown') return Promise.resolve({}); /* no ach json for these games */ if(!achCat[g]) achCat[g]=fetch(ROOT+'ach/'+g+'.json').then(function(r){ return r.ok?r.json():null; }).then(function(j){ var m={}; ((j&&j.list)||[]).forEach(function(a){ m[a.id]=a; }); return m; }).catch(function(){ return {}; }); return achCat[g]; }
function feedTag(g){ return g==='hub'?'<span class="tag">허브</span>':gameTag(g); }
async function feed(){
  var p=$('.cm-p[data-p=feed]'); if(!p||!sb) return;
  if(!me){ p.innerHTML='<div class="cm-e">로그인하면 친구 소식을 볼 수 있어요.</div>'; return; }
  if(!p.innerHTML) p.innerHTML=SKL(5);
  var fr=await sb.from('friendships').select('requester_id,addressee_id,status').or('requester_id.eq.'+me.id+',addressee_id.eq.'+me.id);
  var ids=((fr&&fr.data)||[]).filter(function(x){ return x.status==='accepted'; }).map(function(x){ return x.requester_id===me.id?x.addressee_id:x.requester_id; }).filter(function(id){ return !blocked(id); });
  if(!ids.length){ p.innerHTML='<div class="cm-e">아직 친구가 없어요. 위쪽 계정 메뉴의 친구 목록에서 친구를 추가해 보세요.</div>'; return; }
  var since=new Date(Date.now()-14*864e5).toISOString();
  var R=await Promise.all([
    sb.from('ff_ach').select('user_id,game,ach_id,at').in('user_id',ids).gt('at',since).order('at',{ascending:false}).limit(400),
    sb.from('ff_played').select('user_id,game,first_at').in('user_id',ids).gt('first_at',since).limit(100),
    sel('ff_posts',PCOLS,function(q){ return q.in('user_id',ids).gt('created_at',since).order('created_at',{ascending:false}).limit(30); }) ]);
  var ev=[], grp={};
  ((R[0]&&R[0].data)||[]).forEach(function(x){ var t=Date.parse(x.at)||0, k=x.user_id+'|'+x.game+'|'+Math.floor(t/(3*3600e3)), g=grp[k];      // achievements unlocked close together become one line
    if(!g){ g=grp[k]={t:t, uid:x.user_id, kind:'ach', game:x.game, ids:[]}; ev.push(g); } g.ids.push(x.ach_id); if(t>g.t) g.t=t; });
  ((R[1]&&R[1].data)||[]).forEach(function(x){ ev.push({t:Date.parse(x.first_at)||0, uid:x.user_id, kind:'play', game:x.game}); });
  ((R[2]&&R[2].data)||[]).forEach(function(x){ ev.push({t:Date.parse(x.created_at)||0, uid:x.user_id, kind:'post', post:x}); });
  ev.sort(function(a,b){ return b.t-a.t; }); ev=ev.slice(0,40);
  await loadNames(ev.map(function(x){ return x.uid; }));
  var cats={}; await Promise.all(ev.filter(function(x){ return x.kind==='ach'; }).map(function(x){ return achMap(x.game).then(function(m){ cats[x.game]=m; }); }));
  if(!ev.length){ p.innerHTML='<div class="cm-e">최근 2주 동안 친구 소식이 없어요.</div>'; return; }
  p.innerHTML='<div class="fd-list"></div>'; var L=p.querySelector('.fd-list');
  ev.forEach(function(x){ var d=document.createElement('div'); d.className='fd'; var ic, body, icImg='';
    if(x.kind==='ach'){ var a=(cats[x.game]||{})[x.ids[0]], nm=a?((a.n&&(a.n[LANG]||(NEWL?a.n.en:a.n.ko)))||a.id):x.ids[0]; ic=a&&a.icon||''; icImg=a&&a.img?ROOT+a.img:'';
      body=feedTag(x.game)+' <span>도전과제 달성</span> <b data-notr>'+esc(nm)+'</b>'+(x.ids.length>1?' <span class="fd-n">'+esc(F('외 {0}개',x.ids.length-1))+'</span>':''); }
    else if(x.kind==='play'){ ic='🎮'; body=feedTag(x.game)+' <span>처음 시작했어요</span>'; }
    else { ic='📝'; body='<span>새 글</span> '+feedTag(x.post.game)+' <a class="fd-p" href="?post='+x.post.id+'" data-notr>'+esc(x.post.title)+'</a>'; }
    d.innerHTML='<span class="fd-i">'+(icImg?'<img src="'+esc(icImg)+'" alt="" width="26" height="26" style="display:block">':(x.kind==='ach'&&!ic?hIco('achievements'):esc(ic)))+'</span><div class="fd-m"><div class="cm-meta">'+who(x.uid)+' · <span>'+esc(ago(new Date(x.t).toISOString()))+'</span></div><div class="fd-b">'+body+'</div></div>';
    var pa=d.querySelector('.fd-p'); if(pa) pa.onclick=function(e){ e.preventDefault(); openPostById(x.post.id); };
    L.appendChild(d); });
}

/* ===================== 랭킹: 게임별 점수 순위 (ff_rank) ===================== */
var rkGame='stickseum';
async function ranking(){
  var box=$('#rankList'); if(!box||!sb) return; var g=rkGame;
  if(g==='seumarena') return rankingSa(box);
  if(g==='stickseum'||g==='isleport'||g==='beaconfall') return rankingBy(g,box);
  var r=await sb.from('ff_rank').select('user_id,points,wins,games').eq('game',g).order('points',{ascending:false}).order('wins',{ascending:false}).limit(20);
  if(g!==rkGame) return;
  if(r.error){ box.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
  var rows=r.data||[]; await loadNames(rows.map(function(x){ return x.user_id; }));
  if(!rows.length){ box.innerHTML='<div class="cm-e">'+(g==='crownenvoy'||g==='dummyparty'||g==='tumblecrown'?'아직 순위가 없어요. 게임을 끝내면 점수가 쌓여요.':'이 게임은 아직 랭킹에 점수를 보내지 않아요.')+'</div>'; return; }
  var h='<table class="rkt"><tr><th></th><th>닉네임</th><th>점수</th><th>승리</th><th>판</th></tr>';
  rows.forEach(function(x,i){ h+='<tr class="'+(i<3?'t'+(i+1):'')+(me&&x.user_id===me.id?' me':'')+'"><td>'+(i<3?['🥇','🥈','🥉'][i]:i+1)+'</td><td>'+who(x.user_id)+'</td><td class="pt" data-notr>'+x.points+'</td><td data-notr>'+x.wins+'</td><td data-notr>'+x.games+'</td></tr>'; });
  h+='</table>';
  if(me&&!rows.some(function(x){ return x.user_id===me.id; })){
    var mine=await sb.from('ff_rank').select('points').eq('game',g).eq('user_id',me.id).limit(1), mp=mine&&mine.data&&mine.data[0];
    if(mp){ var above=await sb.from('ff_rank').select('user_id',{count:'exact',head:true}).eq('game',g).gt('points',mp.points); if(above&&above.count!=null) h+='<div class="rk-me">'+esc(F('내 순위: {0}위 · {1}점',above.count+1,mp.points))+'</div>'; }
  }
  box.innerHTML=h;
}

/* newgame-ok: 순위가 있는 게임만 */ /* 게임마다 순위 기준이 달라요: Stickseum = 이번 시즌(한국 달력 월) 랭크 점수(ranked_ratings), Isleport = 재산(ff_wealth, supabase-ff-wealth.sql), Beaconfall = 최장 생존 일수(ff_survival, supabase-ff-survival.sql) */
/* Stickseum 랭킹은 둘로 나눠 보여 줘요: 왼쪽 = 이번 시즌 랭크 레이팅(ranked_ratings), 오른쪽 = 캐릭터 마스터리 점수(profiles.stats.cp, 없으면 ck*10; stickseum/chars.json 에 캐릭터 이름) */
var rkChars=null;
async function rankingStk(box){
  var season=new Date(Date.now()+9*36e5).toISOString().slice(0,7), n=function(v){ try{ return window.FFFmt?FFFmt.num(v):Number(v).toLocaleString(); }catch(e){ return v; } };
  var res=await Promise.all([
    sb.from('ranked_ratings').select('user_id,rating').eq('season',season).order('rating',{ascending:false}).order('wins',{ascending:false}).limit(20),
    sb.from('profiles').select('id,ck:stats->ck,cp:stats->cp').not('stats->ck','is',null).limit(3000),
    rkChars?Promise.resolve(rkChars):fetch('https://frenchfries777.com/games/stickseum/chars.json').then(function(r){ return r.json(); }).catch(function(){ return {}; })]);
  if(rkGame!=='stickseum') return;
  var L=res[0], M=res[1]; rkChars=res[2]||{};
  if(L.error){ box.innerHTML='<div class="cm-e">'+esc(errText(L.error))+'</div>'; return; }
  var lrows=L.data||[], mrows=[];
  ((M&&!M.error&&M.data)||[]).forEach(function(x){ var ck=x.ck||{}, cp=x.cp||{}, ids={}; Object.keys(ck).forEach(function(w){ ids[w]=1; }); Object.keys(cp).forEach(function(w){ ids[w]=1; });
    Object.keys(ids).forEach(function(w){ var pt=cp[w]!=null?+cp[w]:(+ck[w]||0)*10; if(pt>0) mrows.push({user_id:x.id,w:w,pts:pt}); }); });
  mrows.sort(function(a,b){ return b.pts-a.pts; }); mrows=mrows.slice(0,20);
  await loadNames(lrows.map(function(x){ return x.user_id; }).concat(mrows.map(function(x){ return x.user_id; })));
  if(rkGame!=='stickseum') return;
  var medal=function(i){ return i<3?['🥇','🥈','🥉'][i]:i+1; }, mine=function(x){ return me&&x.user_id===me.id?' me':''; };
  var lh='<table class="rkt"><tr><th></th><th>닉네임</th><th>점수</th></tr>'+(lrows.length?lrows.map(function(x,i){ return '<tr class="'+(i<3?'t'+(i+1):'')+mine(x)+'"><td>'+medal(i)+'</td><td>'+who(x.user_id)+'</td><td class="pt" data-notr>'+n(x.rating)+'</td></tr>'; }).join(''):'<tr><td colspan="3" class="cm-e">이번 시즌 랭크전 기록이 아직 없어요.</td></tr>')+'</table><div class="rk-n">'+esc(F('{0} 시즌 · 매달 새로 시작해요',season))+'</div>';
  var rh='<table class="rkt"><tr><th></th><th>닉네임 · 캐릭터</th><th>마스터리 점수</th></tr>'+(mrows.length?mrows.map(function(x,i){ var c=rkChars[x.w]; return '<tr class="'+(i<3?'t'+(i+1):'')+mine(x)+'"><td>'+medal(i)+'</td><td>'+who(x.user_id)+' <span data-notr>'+esc(c?c[1]+' '+c[0]:x.w)+'</span></td><td class="pt" data-notr>'+n(x.pts)+'</td></tr>'; }).join(''):'<tr><td colspan="3" class="cm-e">아직 마스터리 기록이 없어요.</td></tr>')+'</table>';
  box.innerHTML='<style>.rk-two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.rk-two h4{margin:0 0 6px;font-size:14px}.rk-two .rkt td:nth-child(2){max-width:none;white-space:normal}@media(max-width:760px){.rk-two{grid-template-columns:1fr}}</style><div class="rk-two"><div><h4>랭크 레이팅</h4>'+lh+'</div><div><h4>캐릭터 마스터리</h4>'+rh+'</div></div>';
}

/* SeumArena 랭킹도 둘로 나눠요: 왼쪽 = 이번 시즌 랭크 점수(seumarena_rank, 시즌 키 '1.0', 한 칸 100점), 오른쪽 = 캐릭터 마스터리 점수(seumarena_mastery_top 함수, supabase-seumarena-mastery-board.sql; 한 칸 800점). 캐릭터 이름은 seumarena/site/heroes.js */
var rkSaNames=null;
function saTier(pts,step,groups,last){ var i=Math.floor(Math.max(0,pts)/step), k=0, g; for(g=0;g<groups.length;g++){ if(i<k+groups[g][1]) return groups[g][0]+(groups[g][1]>1?' '+['I','II','III','IV','V'][i-k]:''); k+=groups[g][1]; } return last; }
var SA_RK=[['브론즈',3],['실버',3],['골드',3],['플래티넘',3],['다이아',3],['마스터',5],['그랜드마스터',5]], SA_MS=[['브론즈',3],['실버',3],['골드',3],['플래티넘',3],['다이아',3],['아메시스트',3],['마스터',5],['그랜드마스터',5]];
async function rankingSa(box){
  var n=function(v){ try{ return window.FFFmt?FFFmt.num(v):Number(v).toLocaleString(); }catch(e){ return v; } };
  var res=await Promise.all([
    sb.from('seumarena_rank').select('user_id,rp,wins,games').eq('season','1.0').gt('games',0).order('rp',{ascending:false}).order('wins',{ascending:false}).limit(20),
    sb.rpc('seumarena_mastery_top',{p_limit:20}),
    rkSaNames?Promise.resolve(rkSaNames):fetch('https://frenchfries777.com/seumarena/site/heroes.js').then(function(r){ return r.text(); }).then(function(t){ var o={}, re=/"id":\s*"([a-z0-9_]+)",\s*"name":\s*"([^"]+)"/g, m; while((m=re.exec(t))) o[m[1]]=m[2]; return o; }).catch(function(){ return {}; })]);
  if(rkGame!=='seumarena') return;
  var L=res[0], M=res[1]; rkSaNames=res[2]||{};
  var lrows=(L&&!L.error&&L.data)||[], mrows=(M&&!M.error&&Array.isArray(M.data)&&M.data)||[];
  await loadNames(lrows.map(function(x){ return x.user_id; }).concat(mrows.map(function(x){ return x.u; })));
  if(rkGame!=='seumarena') return;
  var medal=function(i){ return i<3?['🥇','🥈','🥉'][i]:i+1; }, mine=function(u){ return me&&u===me.id?' me':''; };
  var lh='<table class="rkt"><tr><th></th><th>닉네임</th><th>랭크 점수</th></tr>'+(L&&L.error?'<tr><td colspan="3" class="cm-e">랭크 순위는 서버 준비 중이에요.</td></tr>':lrows.length?lrows.map(function(x,i){ return '<tr class="'+(i<3?'t'+(i+1):'')+mine(x.user_id)+'"><td>'+medal(i)+'</td><td>'+who(x.user_id)+' <span data-notr>'+esc(saTier(x.rp,100,SA_RK,'챔피언'))+'</span></td><td class="pt" data-notr>'+n(x.rp)+'</td></tr>'; }).join(''):'<tr><td colspan="3" class="cm-e">이번 시즌 랭크전 기록이 아직 없어요.</td></tr>')+'</table>';
  var rh='<table class="rkt"><tr><th></th><th>닉네임 · 캐릭터</th><th>마스터리 점수</th></tr>'+(M&&M.error?'<tr><td colspan="3" class="cm-e">마스터리 순위는 서버 준비 중이에요.</td></tr>':mrows.length?mrows.map(function(x,i){ return '<tr class="'+(i<3?'t'+(i+1):'')+mine(x.u)+'"><td>'+medal(i)+'</td><td>'+who(x.u)+' <span data-notr>'+esc((rkSaNames[x.h]||x.h)+' · '+saTier(x.mp,800,SA_MS,'챔피언'))+'</span></td><td class="pt" data-notr>'+n(x.mp)+'</td></tr>'; }).join(''):'<tr><td colspan="3" class="cm-e">아직 마스터리 기록이 없어요.</td></tr>')+'</table>';
  box.innerHTML='<style>.rk-two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.rk-two h4{margin:0 0 6px;font-size:14px}.rk-two .rkt td:nth-child(2){max-width:none;white-space:normal}@media(max-width:760px){.rk-two{grid-template-columns:1fr}}</style><div class="rk-two"><div><h4>랭크 점수</h4>'+lh+'</div><div><h4>캐릭터 마스터리</h4>'+rh+'</div></div>';
}

/* Beaconfall 랭킹도 둘로 나눠요: 왼쪽 = 최장 생존 일수(ff_survival), 오른쪽 = 신호기 엔딩까지 걸린 시간(ff_beacon_time, supabase-beaconfall-time-2026-11-03.sql) — 시간은 적을수록 위 */
async function rankingBf(box){
  var res=await Promise.all([
    sb.from('ff_survival').select('user_id,days').order('days',{ascending:false}).limit(20),
    sb.from('ff_beacon_time').select('user_id,secs').order('secs',{ascending:true}).limit(20)]);
  if(rkGame!=='beaconfall') return;
  var D=res[0], T=res[1], drows=(D&&!D.error&&D.data)||[], trows=(T&&!T.error&&T.data)||[];
  await loadNames(drows.map(function(x){ return x.user_id; }).concat(trows.map(function(x){ return x.user_id; })));
  if(rkGame!=='beaconfall') return;
  var n=function(v){ try{ return window.FFFmt?FFFmt.num(v):Number(v).toLocaleString(); }catch(e){ return v; } }, p2=function(v){ return (v<10?'0':'')+v; },
      tm=function(sec){ sec=Math.max(0,sec|0); return Math.floor(sec/3600)+':'+p2(Math.floor(sec%3600/60))+':'+p2(sec%60); },
      medal=function(i){ return i<3?['🥇','🥈','🥉'][i]:i+1; }, mine=function(x){ return me&&x.user_id===me.id?' me':''; };
  var lh='<table class="rkt"><tr><th></th><th>닉네임</th><th>최장 생존 일수</th></tr>'+(D&&D.error?'<tr><td colspan="3" class="cm-e">생존 순위는 서버 준비 중이에요.</td></tr>':drows.length?drows.map(function(x,i){ return '<tr class="'+(i<3?'t'+(i+1):'')+mine(x)+'"><td>'+medal(i)+'</td><td>'+who(x.user_id)+'</td><td class="pt" data-notr>'+esc(F('{0}일',n(x.days)))+'</td></tr>'; }).join(''):'<tr><td colspan="3" class="cm-e">아직 생존 기록을 보낸 사람이 없어요.</td></tr>')+'</table>';
  var rh='<table class="rkt"><tr><th></th><th>닉네임</th><th>신호기 엔딩 시간</th></tr>'+(T&&T.error?'<tr><td colspan="3" class="cm-e">엔딩 시간 순위는 서버 준비 중이에요.</td></tr>':trows.length?trows.map(function(x,i){ return '<tr class="'+(i<3?'t'+(i+1):'')+mine(x)+'"><td>'+medal(i)+'</td><td>'+who(x.user_id)+'</td><td class="pt" data-notr>'+tm(x.secs)+'</td></tr>'; }).join(''):'<tr><td colspan="3" class="cm-e">아직 신호기 엔딩을 본 사람이 없어요.</td></tr>')+'</table>';
  box.innerHTML='<style>.rk-two{display:grid;grid-template-columns:1fr 1fr;gap:18px}.rk-two h4{margin:0 0 6px;font-size:14px}.rk-two .rkt td:nth-child(2){max-width:none;white-space:normal}@media(max-width:760px){.rk-two{grid-template-columns:1fr}}</style><div class="rk-two"><div><h4>생존 일수</h4>'+lh+'</div><div><h4>신호기 엔딩</h4>'+rh+'</div></div>';
}

async function rankingBy(g,box){
  if(g==='stickseum') return rankingStk(box);
  if(g==='beaconfall') return rankingBf(box);
  var st=g==='stickseum', bf=g==='beaconfall', tb=st?'ranked_ratings':bf?'ff_survival':'ff_wealth', col=st?'rating':bf?'days':'wealth', season=new Date(Date.now()+9*36e5).toISOString().slice(0,7);
  var q=sb.from(tb).select(st?'user_id,rating,wins,losses':'user_id,'+col);
  if(st) q=q.eq('season',season).order('rating',{ascending:false}).order('wins',{ascending:false}); else q=q.order(col,{ascending:false});
  var r=await q.limit(20);
  if(g!==rkGame) return;
  if(r.error){ box.innerHTML='<div class="cm-e">'+esc(st?errText(r.error):bf?'생존 순위는 서버 준비 중이에요.':'재산 순위는 서버 준비 중이에요.')+'</div>'; return; }
  var rows=r.data||[]; await loadNames(rows.map(function(x){ return x.user_id; }));
  if(!rows.length){ box.innerHTML='<div class="cm-e">'+(st?'이번 시즌 랭크전 기록이 아직 없어요.':bf?'아직 생존 기록을 보낸 사람이 없어요.':'아직 재산을 보낸 사람이 없어요.')+'</div>'; return; }
  var n=function(v){ try{ return window.FFFmt?FFFmt.num(v):Number(v).toLocaleString(); }catch(e){ return v; } };
  var h='<table class="rkt"><tr><th></th><th>닉네임</th><th>'+(st?'랭크 점수':bf?'최장 생존 일수':'재산')+'</th>'+(st?'<th>승</th><th>패</th>':'')+'</tr>';
  rows.forEach(function(x,i){ h+='<tr class="'+(i<3?'t'+(i+1):'')+(me&&x.user_id===me.id?' me':'')+'"><td>'+(i<3?['🥇','🥈','🥉'][i]:i+1)+'</td><td>'+who(x.user_id)+'</td><td class="pt" data-notr>'+(bf?esc(F('{0}일',n(x[col]))):n(x[col]))+'</td>'+(st?'<td data-notr>'+x.wins+'</td><td data-notr>'+x.losses+'</td>':'')+'</tr>'; });
  h+='</table>';
  if(st) h+='<div class="rk-n">'+esc(F('{0} 시즌 · 매달 새로 시작해요',season))+'</div>';
  if(me&&!rows.some(function(x){ return x.user_id===me.id; })){
    var q2=sb.from(tb).select(col).eq('user_id',me.id); if(st) q2=q2.eq('season',season);
    var mine=await q2.limit(1), mp=mine&&mine.data&&mine.data[0];
    if(mp){ var c=sb.from(tb).select('user_id',{count:'exact',head:true}); if(st) c=c.eq('season',season); var above=await c.gt(col,mp[col]);
      if(above&&above.count!=null) h+='<div class="rk-me">'+esc(F(st?'내 순위: {0}위 · {1}점':bf?'내 순위: {0}위 · {1}일':'내 순위: {0}위 · 재산 {1}',above.count+1,n(mp[col])))+'</div>'; }
  }
  box.innerHTML=h;
}

/* ---- 스크린샷 갤러리: 게임 글에 올라온 사진만 모아서 (누르면 그 글이 열려요) ---- */
var gFilter='all';
async function gallery(){
  var p=$('.cm-p[data-p=gal]'); if(!p) return;
  if(!p.dataset.ready){ p.dataset.ready='1';
    p.innerHTML='<div class="cm-bar"><div class="cm-f"><button data-f="all" class="on">전체</button>'+gBtns()+'</div></div><p class="cm-note">게임 글에 올라온 사진만 모았어요. 사진을 누르면 그 글이 열려요.</p><div class="gl"></div>';
    p.querySelector('.cm-f').onclick=function(e){ var b=e.target.closest('button'); if(!b) return; gFilter=b.getAttribute('data-f'); [].forEach.call(this.children,function(x){ x.classList.toggle('on',x===b); }); gallery(); };
  }
  var G=p.querySelector('.gl'); if(!sb) return;
  if(!IMG){ G.innerHTML='<div class="cm-e">'+esc(errText({message:'does not exist'}))+'</div>'; return; }
  var q=sb.from('ff_posts').select('id,user_id,game,title,images,created_at').neq('images','{}'), gf=gFilter;
  q=gf==='all'?q.neq('game','free'):q.eq('game',gf); var r=await q.order('created_at',{ascending:false}).limit(60); if(gf!==gFilter) return;
  if(r.error){ G.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
  var tiles=[]; (r.data||[]).filter(function(x){ return !blocked(x.user_id); }).forEach(function(x){ (x.images||[]).filter(okImg).forEach(function(u){ tiles.push({x:x,u:u}); }); });
  G.innerHTML=tiles.length?'':'<div class="cm-e">아직 올라온 게임 사진이 없어요. 게시판에 게임 사진을 올려 보세요!</div>';
  tiles.slice(0,120).forEach(function(t){ var a=document.createElement('a'); a.innerHTML='<img alt="" loading="lazy"><span class="cap">'+gameTag(t.x.game)+'<b data-notr></b></span>'; a.querySelector('img').src=t.u; a.querySelector('b').textContent=t.x.title;
    a.onclick=function(e){ e.preventDefault(); openPostById(t.x.id); scrollToCm(); }; G.appendChild(a); });
}

/* ---- 투표 (관리자가 올리고, 한 사람 한 표. 다시 누르면 바꿀 수 있어요) ----
   커뮤니티 탭이 아니라 따로 창으로 열려요. 열 투표가 있을 때만 계정 버튼 왼쪽에 📊 버튼이 떠요 (ff-auth.js) */
function openPolls(){
  var el=$('#pollBox'); if(!el){ el=document.createElement('div'); el.id='pollBox'; el.className='hn-bg'; document.body.appendChild(el);
    el.innerHTML='<div class="hn-b pol-b"><div class="hn-h"><b>📊 투표</b><button type="button" class="hn-x" aria-label="닫기">×</button></div><div class="cm-p" data-p="poll"></div></div>';
    el.addEventListener('click',function(e){ if(e.target===el||e.target.closest('.hn-x')){ el.style.display='none'; if(location.hash==='#poll') try{ history.replaceState(null,'',location.pathname); }catch(_){} } }); }
  el.style.display='flex'; polls();
}
function pollCheck(){ try{ if(window.FFAuth&&FFAuth.pollCheck) FFAuth.pollCheck(); }catch(e){} }
var pollPend=[];
function addPollPend(fs){ var m=$('.cm-p[data-p=poll] .po-pv ~ .cm-m'); fs.forEach(function(f){ if(pollPend.length>=4){ if(m) m.textContent='사진은 4장까지 넣을 수 있어요.'; return; } if(!/^image\//.test(f.type)) return; pollPend.push({f:f, u:URL.createObjectURL(f)}); }); paintPollPend(); }
function paintPollPend(){ var v=$('.cm-p[data-p=poll] .po-pv'); if(!v) return; v.innerHTML='';
  pollPend.forEach(function(x,i){ var d=document.createElement('div'); d.className='cm-pi'; d.innerHTML='<img alt=""><button type="button" title="빼기">×</button>'; d.querySelector('img').src=x.u;
    d.querySelector('button').onclick=function(){ URL.revokeObjectURL(x.u); pollPend.splice(i,1); paintPollPend(); }; v.appendChild(d); }); }
async function polls(){
  var p=$('.cm-p[data-p=poll]'); if(!p) return;
  if(!p.dataset.ready){ p.dataset.ready='1'; p.innerHTML='<div class="pls"></div><div class="cm-pa"></div>'; }
  var Lst=p.querySelector('.pls'), A=p.querySelector('.cm-pa'); if(!sb) return;
  var r=await sb.from('ff_polls').select('*').order('created_at',{ascending:false}).limit(admin?30:10);
  if(r.error){ Lst.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; A.innerHTML=''; return; }
  var isDev=!!(me&&window.FFAuth&&FFAuth.devRole&&FFAuth.devRole(me.id)), rows=(r.data||[]).filter(function(x){ return admin||x.active||(me&&x.created_by===me.id); }), ids=rows.map(function(x){ return x.id; }), cnt={}, mine={};
  if(ids.length){ var c=await sb.rpc('ff_poll_counts',{p_ids:ids}); ((c&&c.data)||[]).forEach(function(x){ (cnt[x.poll_id]=cnt[x.poll_id]||{})[x.choice]=x.votes; });
    if(me){ var v=await sb.from('ff_votes').select('poll_id,choice').eq('user_id',me.id).in('poll_id',ids); ((v&&v.data)||[]).forEach(function(x){ mine[x.poll_id]=x.choice; }); } }
  Lst.innerHTML=rows.length?'':'<div class="cm-e">지금 진행 중인 투표가 없어요.</div>';
  rows.forEach(function(x){ var C=cnt[x.id]||{}, tot=0, open=x.active&&(!x.ends_at||Date.parse(x.ends_at)>Date.now()), my=mine.hasOwnProperty(x.id)?mine[x.id]:null, show=my!=null||!open||admin;
    x.options.forEach(function(o,i){ tot+=C[i]||0; });
    var d=document.createElement('div'); d.className='pl'+(open?'':' closed');
    d.innerHTML=(x.kind==='update'?'<div class="cm-meta"><span>🛠️ 다음 업데이트 투표</span></div>':'')+'<h4 data-notr></h4><div class="cm-meta">'+esc(F('{0}명 참여',tot))+(x.ends_at?' · <span>'+esc(open?F('{0}까지',String(x.ends_at).slice(5,10).replace('-','/')):'마감')+'</span>':(open?'':' · <span>마감</span>'))+(my==null&&open?' · <span>눌러서 투표하세요</span>':'')+'</div>';
    d.querySelector('h4').textContent=x.question;
    if(x.images&&x.images.length){ d.querySelector('h4').insertAdjacentHTML('afterend',imgsHtml(x.images,'cm-gal')); }
    x.options.forEach(function(o,i){ var n=C[i]||0, pc=tot?Math.round(100*n/tot):0, b=document.createElement('button'); b.type='button'; b.className='po'+(my===i?' mine':''); b.disabled=!open;
      b.innerHTML=(show?'<i class="fill" style="width:'+pc+'%"></i>':'')+'<span data-notr></span>'+(show?'<span class="pv" data-notr>'+pc+'% · '+n+'</span>':''); b.querySelector('span').textContent=(my===i?'✓ ':'')+o;
      b.onclick=async function(){ if(!me) return login(); if(my===i) return; b.disabled=true; var q=await sb.rpc('ff_vote',{p_poll:x.id, p_choice:i}); if(q.error){ b.disabled=false; d.querySelector('.cm-meta').textContent=errText(q.error); return; } hubSync(); polls(); pollCheck(); };
      d.appendChild(b); });
    if(my!=null&&open){ var un=document.createElement('button'); un.type='button'; un.className='cm-btn2 po-un'; un.textContent='선택 취소'; un.onclick=async function(){ un.disabled=true; var q=await sb.from('ff_votes').delete().eq('poll_id',x.id).eq('user_id',me.id).select('poll_id'); if(q.error||!(q.data&&q.data.length)){ un.disabled=false; d.querySelector('.cm-meta').textContent=q.error?errText(q.error):'취소하지 못했어요. 잠시 뒤에 다시 해 주세요.'; return; } polls(); pollCheck(); }; d.appendChild(un); }
    if(admin||(me&&x.kind==='update'&&x.created_by===me.id&&isDev)){ var ac=document.createElement('div'); ac.className='cm-acts2';
      var t=document.createElement('button'); t.className='cm-btn2'; t.textContent=x.active?'마감하기':'다시 열기'; t.onclick=async function(){ await sb.from('ff_polls').update({active:!x.active}).eq('id',x.id); polls(); pollCheck(); };
      var del=document.createElement('button'); del.className='cm-btn2'; del.textContent='삭제'; del.onclick=async function(){ if(!del.dataset.s){ del.dataset.s=1; del.textContent='정말 삭제할까요?'; return; } await sb.from('ff_polls').delete().eq('id',x.id); polls(); pollCheck(); };
      ac.appendChild(t); ac.appendChild(del); d.appendChild(ac); }
    Lst.appendChild(d); });
  if(!admin&&!isDev){ A.innerHTML=''; return; }
  if(!A.dataset.ready){ A.dataset.ready='1';
    A.innerHTML='<h4 class="cm-ph4">'+(admin?'📊 투표 올리기 (관리자)':'🛠️ 다음 업데이트 투표 올리기')+'</h4><form class="cm-w"><input name="q" maxlength="200" placeholder="질문" required><textarea name="o" rows="4" placeholder="보기를 한 줄에 하나씩 (2~6개)"></textarea>'+(admin?'<select name="k" title="종류"><option value="poll">종류: 일반 투표</option><option value="update">종류: 다음 업데이트 투표</option></select>':'')+'<select name="e" title="끝나는 때"><option value="">끝나는 때: 계속 열어 두기</option><option value="1">1일 뒤에 끝나요</option><option value="7">1주 뒤에 끝나요</option></select><div class="cm-pv po-pv"></div><div class="cm-m"></div><div class="cm-acts"><label class="cm-btn2 cm-pick">사진<input type="file" accept="image/*" multiple hidden></label><span class="cm-sp"></span><button class="cm-btn">올리기</button></div></form>';
    var fi=A.querySelector('input[type=file]'); fi.onchange=function(){ addPollPend([].slice.call(fi.files)); fi.value=''; };
    A.querySelector('form').onsubmit=async function(e){ e.preventDefault(); var f=this, m=f.querySelector('.cm-m'), q=f.q.value.trim(), o=f.o.value.split('\n').map(function(x){ return x.trim().slice(0,80); }).filter(Boolean);
      if(!q) return; if(o.length<2||o.length>6){ m.textContent='보기는 2~6개로 적어 주세요.'; return; }
      var urls=[]; if(pollPend.length){ m.textContent='사진 올리는 중...'; try{ for(var pi=0;pi<pollPend.length;pi++) urls.push(await upload(pollPend[pi].f)); }catch(x2){ m.textContent=imgErr(x2); return; } }
      var prow={question:q, options:o, kind:(admin?(f.k&&f.k.value==='update'?'update':'poll'):'update'), ends_at:f.e.value?new Date(Date.now()+f.e.value*864e5).toISOString():null}; if(urls.length) prow.images=urls;
      var r2=await sb.from('ff_polls').insert(prow); if(r2.error){ m.textContent=(urls.length&&/images/.test(String(r2.error.message||'')))?'투표 사진은 아직 준비 중이에요. (관리자가 Supabase에 SQL을 실행하면 열려요)':errText(r2.error); return; }
      f.reset(); pollPend.forEach(function(z){ URL.revokeObjectURL(z.u); }); pollPend=[]; paintPollPend(); m.textContent='올렸어요.'; polls(); pollCheck(); };
  }
}

/* ---- 방 모집: "지금 같이 할 사람" (2시간 동안 보여요, supabase-ff-more.sql) ---- */
var lfgChan=null, lfgTimer=null;
async function lfg(){
  var p=$('.cm-p[data-p=lfg]'); if(!p) return;
  if(!p.dataset.ready){ p.dataset.ready='1';
    p.innerHTML='<p class="cm-note">같이 할 사람을 찾아요. 방 링크를 붙이면 누르는 사람이 바로 그 방으로 들어가요. 2시간이 지나면 사라져요.</p>'+
      '<form class="cm-w lf-w"><div class="cm-row"><select name="g">'+gOpts()+'</select></div>'+
      '<input name="n" maxlength="100" placeholder="예: 팀전 2명 더 구해요!" required><input name="l" maxlength="300" placeholder="방 링크 (https://..., 선택)"><div class="cm-m"></div><div class="cm-acts"><button class="cm-btn">🎮 모집 올리기</button></div></form><div class="lf-list"></div>';
    p.querySelector('.lf-w').onsubmit=async function(e){ e.preventDefault(); if(!me) return login(); var f=this, m=f.querySelector('.cm-m'), n=f.n.value.trim(), l=f.l.value.trim(); if(!n) return;
      if(l&&!/^https:\/\//.test(l)){ m.textContent='링크는 https:// 로 시작해야 해요.'; return; }
      var r=await sb.from('ff_lfg').insert({game:f.g.value, note:n, link:l||null}); if(r.error){ m.textContent=errText(r.error); return; } f.n.value=''; f.l.value=''; m.textContent=''; hubSync(); lfgList(); };
    if(sb&&!lfgChan) try{ lfgChan=sb.channel('ff-hub-lfg').on('postgres_changes',{event:'*',schema:'public',table:'ff_lfg'},function(){ if(tab==='lfg') lfgList(); }).subscribe(); }catch(e){}
    lfgTimer=setInterval(function(){ if(tab==='lfg'&&document.visibilityState!=='hidden') lfgList(); }, 60000);
  }
  lfgList();
}
async function lfgList(){
  var L=$('.cm-p[data-p=lfg] .lf-list'); if(!L||!sb) return;
  var r=await sb.from('ff_lfg').select('*').gt('created_at',new Date(Date.now()-2*3600e3).toISOString()).order('created_at',{ascending:false}).limit(50);
  if(r.error){ L.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
  var rows=(r.data||[]).filter(function(x){ return !blocked(x.user_id); }); await loadNames(rows.map(function(x){ return x.user_id; }));
  L.innerHTML=rows.length?'':'<div class="cm-e">지금 모집 중인 방이 없어요. 먼저 올려 보세요!</div>';
  rows.forEach(function(x){ var G=GAMES[x.game], d=document.createElement('div'); d.className='lf';
    d.innerHTML='<div class="lf-h">'+gameTag(x.game)+'<span class="cm-meta">'+who(x.user_id)+' · <span>'+esc(ago(x.created_at))+'</span></span></div><div class="lf-n" data-notr></div><div class="cm-acts2"></div>';
    d.querySelector('.lf-n').textContent=x.note;
    var a=document.createElement('a'); a.className='cm-btn lf-go'; a.target='_blank'; a.rel='noopener'; a.href=x.link&&/^https?:\/\//i.test(x.link)?x.link:(G?G.site:'#'); a.textContent=x.link?'🚪 참가하기':'🎮 게임 열기'; d.querySelector('.cm-acts2').appendChild(a);
    if(me&&(me.id===x.user_id||admin)){ var del=document.createElement('button'); del.className='cm-btn2'; del.textContent='내리기'; del.onclick=async function(){ await sb.from('ff_lfg').delete().eq('id',x.id); lfgList(); }; d.querySelector('.cm-acts2').appendChild(del); }
    else if(me) d.querySelector('.cm-acts2').appendChild(reportBtn({kind:'user', user:x.user_id, text:x.note}));
    L.appendChild(d); });
}

/* ===================== Hub Coin: 매일 출석 +10 · 게임 재화로 환전 (supabase-ff-coin.sql) ===================== */
var coin={n:null, streak:0, today:false, err:''}, UNIT={gold:'골드',coin:'코인',coins:'코인'};
function unitName(u){ var k=UNIT[u]||u; return SI.T?SI.T(k):k; }
/* 허브 아이콘: 동전·랭킹·업적 (hubicons/*.svg) */
var HICON='https://frenchfries777.com/games/hubicons/';
function hIco(n,c){ return '<img class="hci '+(c||'')+'" src="'+HICON+n+'.svg?v=20261103a" alt="" width="20" height="20" draggable="false">'; }
var HMAP={'\ud83e\ude99':'coin','\ud83c\udfc6':'ranking'};
var RE=/(\ud83e\ude99|\ud83c\udfc6)/;
function hCoinSwap(root){ /* 번역으로 다시 쓰이는 글자에서도 동전 이모지를 아이콘으로 바꾼다 */
  function run(){ var w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,null),t,L=[]; while((t=w.nextNode())){ if(RE.test(t.nodeValue)) L.push(t); }
    L.forEach(function(n){ var parts=n.nodeValue.split(RE), f=document.createDocumentFragment(); parts.forEach(function(x,i){ if(i%2){ var im=document.createElement('span'); im.innerHTML=hIco(HMAP[x]); f.appendChild(im.firstChild); } else if(x) f.appendChild(document.createTextNode(x)); }); n.parentNode.replaceChild(f,n); }); }
  run(); try{ new MutationObserver(run).observe(root,{childList:true,subtree:true,characterData:true}); }catch(e){}
}
function coinPop(n){ var el=document.createElement('div'); el.className='coin-pop'; el.innerHTML=hIco('coin')+' <b data-notr>+'+n+'</b> Hub Coin'+(n>10?' <span class="cp-b">🔥 7일 연속 보너스!</span>':''); document.body.appendChild(el); setTimeout(function(){ el.classList.add('go'); },30); setTimeout(function(){ el.remove(); },2600); }
/* 총괄 개발자가 보낸 코인 선물: 들어오면 "+n hC!" 창이 뜨고 아래에 메시지가 나와요 (supabase-coin-give-2026-11-03.sql) */
var grantBusy=false;
async function grantPop(){
  if(grantBusy||!me||!sb) return; grantBusy=true;
  try{
    var r=await sb.rpc('ff_coin_grants_pending'); var rows=(r&&!r.error&&r.data)||[];
    for(var i=0;i<rows.length;i++){ var g=rows[i];
      await new Promise(function(done){
        var el=document.createElement('div'); el.id='coinGrant'; el.style.cssText='position:fixed;inset:0;z-index:2147483001;display:grid;place-items:center;padding:20px;background:var(--ffw-ov,rgba(5,6,10,.72));backdrop-filter:blur(4px)';
        el.innerHTML='<div style="max-width:340px;width:100%;text-align:center;padding:26px 22px 20px;border-radius:20px;background:var(--ffw-bg,#0d0d0d);border:1px solid var(--ffw-ln,#3a3320);box-shadow:0 20px 60px var(--ffw-sh,rgba(0,0,0,.6));animation:cgIn .35s ease both">'+
          '<div style="display:flex;justify-content:center"><img src="'+HICON+'coin.svg?v=20261103a" alt="" style="width:72px;height:72px" draggable="false"></div>'+
          '<div data-notr style="margin:8px 0 2px;font:700 38px Oswald,system-ui,sans-serif;color:var(--ffw-gold,#ffd54a)">+'+(+g.amount||0)+' hC!</div>'+
          '<div style="font-size:13px;color:var(--ffw-dim,#9a9a9a)">Hub Coin</div>'+
          (g.message?'<div data-notr style="margin-top:14px;padding:12px 14px;border-radius:12px;background:var(--ffw-in,#171b26);color:var(--ffw-tx,#ffffff);font-size:15px;line-height:1.5;word-break:break-word;white-space:pre-wrap">'+esc(g.message)+'</div>':'')+
          '<button type="button" style="margin-top:18px;padding:9px 26px;border:0;border-radius:99px;background:linear-gradient(90deg,#ffd54a,#b8923a);color:var(--ffw-gt,#1c1405);font:700 15px system-ui,sans-serif;cursor:pointer">확인</button></div>'+
          '<style>@keyframes cgIn{from{opacity:0;transform:translateY(12px) scale(.94)}to{opacity:1;transform:none}}</style>';
        document.body.appendChild(el);
        var fin=function(){ el.remove(); done(); }; el.querySelector('button').onclick=fin; el.addEventListener('click',function(e){ if(e.target===el) fin(); });
      });
      try{ await sb.rpc('ff_coin_grants_seen',{p_ids:[g.id]}); }catch(e){}
    }
    if(rows.length) await coinStatus();
  }catch(e){}
  grantBusy=false;
}
async function coinDaily(){
  coin={n:null, streak:0, today:false, err:''}; paintCoin(); if(!me||!sb) return;
  if(!await coinStatus()) return;
  grantPop();
  coinDay=kstNow();
}
/* 출석 코인은 자동으로 들어오지 않아요. 상태만 읽고, 받기 버튼을 눌렀을 때만 서버(ff_coin_daily)가 줘요 */
async function coinStatus(){
  var r=await sb.from('ff_coins').select('coins,last_day,streak').eq('user_id',me.id).limit(1);
  if(r.error){ coin.err=errText(r.error); paintCoin(); return false; }
  var x=(r.data||[])[0]||{}, t=kstNow(), y=new Date(Date.parse(t+'T00:00:00Z')-864e5).toISOString().slice(0,10), ld=x.last_day||'';
  coin.n=x.coins||0; coin.today=ld===t; coin.streak=(ld===t||ld===y)?(x.streak||0):0;
  coin.next=ld===t?0:(ld===y?(x.streak||0)+1:1); coin.err=''; paintCoin(); return true;
}
var dailyBusy=false;
async function coinClaim(){
  if(dailyBusy||!me||!sb||coin.today) return; dailyBusy=true;
  try{ var r=await sb.rpc('ff_coin_daily');
    if(r.error){ coin.err=errText(r.error); paintCoin(); return; }
    var x=(r.data||[])[0]||{}; coinFrom=coin.n||0; coin.n=x.coins||0; coin.streak=x.streak||0; coin.today=true; coin.next=0; coin.err=''; paintCoin();
    if(x.got>0){ coinPop(x.got); hubSync(); }
  }finally{ dailyBusy=false; }
  if($('#coinBox')&&$('#coinBox').style.display!=='none') openCoin();
}
/* 페이지를 켜 둔 채 날짜(한국 시간)가 바뀌면 출석 코인을 자동으로 받아요 */
var coinDay='';
function kstNow(){ return new Date(Date.now()+9*3600e3).toISOString().slice(0,10); }
function coinWatch(){ var chk=function(){ if(me&&sb&&coinDay&&coinDay!==kstNow()) coinDaily(); }; setInterval(chk,30000); document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') chk(); }); }
/* 새 위쪽 바에는 코인 칩이 없어서 로그인해도 허브 코인이 안 보였어요: 바의 .tb 안에 칩을 만들어 넣어요 */
function coinChipEnsure(){
  if($('#coinChip')) return; var tb=document.querySelector('#ffnTop .tb')||document.querySelector('.ffhb-strip .tb')||document.querySelector('#ffTop .tb')||document.querySelector('.tb'); if(!tb) return;
  var w=document.createElement('span'); w.className='cchip'; w.style.display='none';
  w.innerHTML='<button type="button" class="cc-b" id="coinChip" title="Hub Coin" aria-haspopup="true"><span aria-hidden="true">🪙</span><b id="coinChipN" data-notr>0</b></button><div class="cc-dd" id="coinDd" hidden><div class="coinbar" id="coinBar"></div></div>';
  tb.insertBefore(w,tb.firstChild); try{ hCoinSwap(w); }catch(e){} paintCoin();
  /* 칩은 바 안의 알림·투표 버튼과 똑같은 모양(테두리, 모서리, 바탕, 높이, 글자 크기)으로 맞춰요: 페이지마다 달라서 옆 버튼의 실제 값을 읽어 와요 */
  var tm=null, look=function(){ clearTimeout(tm); tm=setTimeout(coinChipLook,60); };
  try{ new MutationObserver(look).observe(tb,{childList:true,subtree:true}); new MutationObserver(look).observe(document.documentElement,{attributes:true,attributeFilter:['data-ff-theme']}); }catch(e){}
  window.addEventListener('resize',look); setTimeout(coinChipLook,400); setTimeout(coinChipLook,1800);
}
function coinChipLook(){
  var c=$('#coinChip'); if(!c||!c.offsetParent) return; var tb=c.closest('.tb')||document, ref=null, sel=['.ffa-bell','.ffa-vote','.ffa-set','.srx-btn'];
  for(var i=0;i<sel.length&&!ref;i++){ var e=tb.querySelector(sel[i])||document.querySelector('#ffnTop '+sel[i]); if(e&&e.offsetParent&&e.getBoundingClientRect().height>0) ref=e; }
  if(!ref) return; var cs=getComputedStyle(ref), P=function(k,v){ c.style.setProperty(k,v,'important'); };
  var bw=cs.borderTopWidth, bd=(parseFloat(bw)>0)?(bw+' '+cs.borderTopStyle+' '+cs.borderTopColor):'0 none transparent';
  P('border',bd); P('border-radius',cs.borderRadius); P('background-color',cs.backgroundColor); P('background-image','none'); P('color',cs.color);
  P('height',Math.round(ref.getBoundingClientRect().height)+'px'); P('box-sizing','border-box'); P('padding','0 '+(parseFloat(cs.paddingLeft)||10)+'px'); P('margin','0'); P('gap','6px');
  P('font-size',cs.fontSize); P('line-height','1');
  var n=c.querySelector('b'); if(n){ n.style.setProperty('color','var(--fry,#ffd54a)','important'); n.style.setProperty('font-size','15px','important'); }
}
function coinChip(){
  var c=$('#coinChip'), d=$('#coinDd'); if(!c||!d) return;
  c.onclick=function(e){ e.stopPropagation(); var o=d.hidden; d.hidden=!o; c.setAttribute('aria-expanded',o?'true':'false'); };
  document.addEventListener('click',function(e){ if(!d.hidden&&!d.contains(e.target)&&!c.contains(e.target)){ d.hidden=true; c.setAttribute('aria-expanded','false'); } });
}
function paintCoin(){
  var cw=document.querySelector('.cchip'); if(cw) cw.style.display=me?'':'none';      // 로그인 전에는 Hub Coin 표시를 숨겨요
  var cn=$('#coinChipN'); if(cn) cn.textContent=(me&&coin.n!=null)?coin.n:(me?'…':'0');
  var b=$('#coinBar'); if(!b) return;
  if(!me){ b.innerHTML='<span class="cb-i">'+hIco('coin','big')+'</span><span class="cb-t"><b>Hub Coin</b><span class="cb-s">로그인하면 매일 10 Hub Coin을 받을 수 있어요</span></span><button type="button" class="cm-btn cb-go">로그인</button>'; b.querySelector('.cb-go').onclick=login; return; }
  if(coin.err){ b.innerHTML='<span class="cb-i">'+hIco('coin','big')+'</span><span class="cb-t"><b>Hub Coin</b><span class="cb-s">'+esc(coin.err)+'</span></span>'; return; }
  b.innerHTML='<span class="cb-i">'+hIco('coin','big')+'</span><span class="cb-t"><b>Hub Coin <span class="cb-n" data-notr>'+(coin.n==null?'…':coin.n)+'</span></b>'+
    '<span class="cb-s">'+(coin.today?'<span>✓ 오늘 출석 완료</span>':'<span>오늘 코인을 받을 수 있어요</span>')+(coin.streak>1?' · <span>'+esc(F('{0}일 연속',coin.streak))+'</span>':'')+'</span></span><button type="button" class="cm-btn2 cb-q">'+(coin.today?'📋 퀘스트':'🪙 코인 받기')+'</button><button type="button" class="cm-btn cb-go">교환하기</button>';
  b.querySelector('.cb-go').onclick=openCoin; b.querySelector('.cb-q').onclick=function(){ coinTab='q'; openCoin(); };
}
var coinTab='ex', coinGame='', coinFrom=null;
var QN={play:'게임 한 판 하기',proto:'프로토타입 한 판 하기',post:'게시물 하나 남기기',trio:'세 종류의 게임 한 판씩 하기',vote:'투표 참여하기',wiki:'위키 둘러보기'}, QH={play:'Beaconfall/Isleport 5분 플레이',trio:'Beaconfall/Isleport 5분 플레이'};
async function questBox(el){
  var Q=el.querySelector('.cx-q'); if(!Q||!sb) return;
  var r=await sb.rpc('ff_quest_status');
  if(r.error){ Q.innerHTML='<div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
  var rows=r.data||[], n=rows.filter(function(x){ return x.claimed; }).length, dot=el.querySelector('.cx-dot'); if(dot) dot.hidden=!rows.some(function(x){ return x.done&&!x.claimed; });
  var dj=coin.today?'<button type="button" class="cm-btn2 cx-dly" disabled>'+hIco('coin')+' 오늘 코인 받음 ✓</button>':'<button type="button" class="cm-btn cx-dly">'+hIco('coin')+' <span data-notr>+'+(10+((coin.next||1)%7===0?20:0))+'</span> Hub Coin 받기</button>';
  Q.innerHTML='<div class="cx-dw" style="margin:0 0 12px;text-align:center">'+dj+'</div><div class="cm-note">하루 3개: 게임 한 판은 항상 있고 나머지 2개는 매일 바뀌어요. 한 판은 게임에 들어간 것만으로는 안 되고, 판을 끝까지 마치고 로비로 돌아와야 해요. (한국 시간 기준으로 매일 바뀌어요)</div>';
  rows.forEach(function(x){ var d=document.createElement('div'); d.className='cx-l';
    var rw=x.reward||5, b=x.claimed?'<span class="cx-d up">✓ 받음</span>':(x.done?'<button type="button" class="cm-btn2" data-notr>'+rw+'C 받기</button>':'<small data-notr>+'+rw+'C</small>');
    d.innerHTML='<span>'+(x.done?'✅ ':'⬜ ')+esc(QN[x.qid]||x.qid)+(QH[x.qid]?' <small class="cx-h">('+esc(QH[x.qid])+')</small>':'')+'</span>'+b;
    var bt=d.querySelector('button'); if(bt) bt.onclick=async function(){ bt.disabled=true; var c=await sb.rpc('ff_quest_claim',{p_qid:x.qid});
      if(c.error){ bt.disabled=false; bt.textContent='다시 눌러 주세요'; return; }
      var y=(c.data||[])[0]||{}; if(y.coins!=null){ coinFrom=coin.n||0; coin.n=y.coins; paintCoin(); } if(y.got>0) coinPop(y.got); hubSync(); openCoin(); };
    Q.appendChild(d); });
  var db=Q.querySelector('.cx-dly:not([disabled])'); if(db) db.onclick=coinClaim;
  if(n>=rows.length&&rows.length) Q.insertAdjacentHTML('beforeend','<div class="cx-ok">🎉 오늘 퀘스트를 모두 끝냈어요!</div>');
}
/* ===================== 코드 입력 (한글 자판으로 써도 영어 대문자, 띄어쓰기 없음) ===================== */
var HG_J={'ㅂ':'q','ㅈ':'w','ㄷ':'e','ㄱ':'r','ㅅ':'t','ㅛ':'y','ㅕ':'u','ㅑ':'i','ㅐ':'o','ㅔ':'p','ㅁ':'a','ㄴ':'s','ㅇ':'d','ㄹ':'f','ㅎ':'g','ㅗ':'h','ㅓ':'j','ㅏ':'k','ㅣ':'l','ㅋ':'z','ㅌ':'x','ㅊ':'c','ㅍ':'v','ㅠ':'b','ㅜ':'n','ㅡ':'m','ㅃ':'Q','ㅉ':'W','ㄸ':'E','ㄲ':'R','ㅆ':'T','ㅒ':'O','ㅖ':'P',
  'ㅘ':'hk','ㅙ':'ho','ㅚ':'hl','ㅝ':'nj','ㅞ':'np','ㅟ':'nl','ㅢ':'ml','ㄳ':'rt','ㄵ':'sw','ㄶ':'sg','ㄺ':'fr','ㄻ':'fa','ㄼ':'fq','ㄽ':'ft','ㄾ':'fx','ㄿ':'fv','ㅀ':'fg','ㅄ':'qt'};
var HG_L='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', HG_V='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', HG_T=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
function codeNorm(v){
  var o='';
  for(var i=0;i<v.length;i++){ var ch=v.charAt(i), c=ch.charCodeAt(0), seq=[ch];
    if(c>=0xAC00&&c<=0xD7A3){ var k=c-0xAC00; seq=[HG_L.charAt(Math.floor(k/588)), HG_V.charAt(Math.floor(k%588/28)), HG_T[k%28]]; }
    seq.forEach(function(j){ if(!j) return; o+=HG_J[j]!==undefined?HG_J[j]:j; }); }
  return o.toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,6);
}
function codeBox(el){
  var f=el.querySelector('.cx-code'), inp=f.querySelector('.cx-ci'), m=f.querySelector('.cm-m'), busy=false;
  inp.addEventListener('keydown',function(e){ if(e.key===' '||e.code==='Space') e.preventDefault(); });
  inp.addEventListener('input',function(){ var n=codeNorm(inp.value); if(inp.value!==n) inp.value=n; });
  inp.addEventListener('paste',function(e){ e.preventDefault(); var t=(e.clipboardData||window.clipboardData).getData('text'); inp.value=codeNorm(t); });
  f.onsubmit=async function(e){ e.preventDefault(); if(busy) return; var c=codeNorm(inp.value);
    if(c.length!==6){ m.textContent='코드는 6자리예요.'; return; }
    busy=true; var r=await sb.rpc('ff_code_redeem',{p_code:c}); busy=false;
    if(r.error){ var t=r.error.message||''; m.textContent=/too many/i.test(t)?'너무 많이 틀렸어요. 조금 있다가 다시 해 주세요.':/bad code/i.test(t)?'없거나 이미 쓴 코드예요.':errText(r.error); return; }
    var y=(r.data||[])[0]||{}; coinFrom=coin.n||0; coin.n=y.coins; paintCoin(); coinPop(y.amount||60); inp.value=''; m.textContent='';
    var ok=el.querySelector('.cx-have'); coinTab='code'; openCoin().then(function(){ var b=$('#coinBox .cx-code .cm-m'); if(b) b.innerHTML='<div class="cx-ok">'+esc(F('🎉 {0} hC를 받았어요!',y.amount||60))+'</div>'; }); };
}
async function openCoin(){
  if(!me) return login();
  var el=$('#coinBox'); if(!el){ el=document.createElement('div'); el.id='coinBox'; el.className='hn-bg'; document.body.appendChild(el); hCoinSwap(el); el.addEventListener('click',function(e){ if(e.target===el||e.target.closest('.hn-x')) el.style.display='none'; }); }
  el.innerHTML='<div class="hn-b"><div class="hn-h"><b>🪙 Hub Coin 교환</b><button type="button" class="hn-x" aria-label="닫기">×</button></div>'+
    '<div class="cx-have">갖고 있는 코인 <b data-notr>'+(coin.n||0)+'</b><button type="button" class="cm-btn2 cx-cal" style="float:right">📅 달력</button></div>'+
    '<div class="cx-tabs"><button type="button" data-t="ex">교환</button><button type="button" data-t="q">📋 퀘스트<i class="cx-dot" hidden></i></button><button type="button" data-t="log">기록</button><button type="button" data-t="code">🎁 선물 코드</button></div>'+
    '<div class="cx-pane" data-p="ex"><div class="cx-games"></div><div class="cx-list">'+SKL(4)+'</div><div class="cx-wait"></div></div>'+
    '<div class="cx-pane" data-p="q"><div class="cx-q">'+SKL(3)+'</div></div>'+
    '<div class="cx-pane" data-p="log"><div class="cx-log"></div></div>'+
    '<div class="cx-pane" data-p="code"><form class="cx-code"><div class="cx-g"><b>🎁 코드 입력</b><span class="cx-rt">코드 6자리를 넣으면 60 hC를 받아요</span></div><div class="cx-in"><input type="text" class="cx-ci" maxlength="6" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="ABC123" style="text-transform:uppercase;letter-spacing:.2em;text-align:center;font-weight:800"><button class="cm-btn">받기</button></div><div class="cm-m"></div></form></div></div>';
  codeBox(el);
  el.querySelector('.cx-cal').onclick=function(){ openCal(); };
  var tabs=el.querySelector('.cx-tabs');
  function setTab(t){ coinTab=t; tabs.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-t')===t); }); el.querySelectorAll('.cx-pane').forEach(function(pn){ pn.hidden=pn.getAttribute('data-p')!==t; }); }
  tabs.onclick=function(e){ var b=e.target.closest('button[data-t]'); if(b) setTab(b.getAttribute('data-t')); };
  setTab(coinTab);
  el.style.display='flex'; questBox(el);
  if(coinFrom!==null){ var hb=el.querySelector('.cx-have b'), f0=coinFrom, t1=coin.n||0, t0=Date.now(); coinFrom=null;
    if(hb&&t1>f0){ hb.style.display='inline-block'; hb.style.transition='transform .25s'; hb.style.transform='scale(1.35)'; hb.style.color='#ffd34d';
      (function tick(){ var k=Math.min(1,(Date.now()-t0)/800); hb.textContent=Math.round(f0+(t1-f0)*k); if(k<1) requestAnimationFrame(tick); else { hb.style.transform=''; setTimeout(function(){ hb.style.color=''; },400); } })(); } }
  var L=el.querySelector('.cx-list'), rr=await sb.from('ff_coin_rates').select('game,unit,per_coin').eq('active',true);
  if(rr.error){ L.innerHTML='<div class="cm-e">'+esc(errText(rr.error))+'</div>'; return; }
  var rates=(rr.data||[]); L.innerHTML=rates.length?'':'<div class="cm-e">아직 바꿀 수 있는 게임이 없어요.</div>';
  if(!rates.some(function(x){ return x.game===coinGame; })) coinGame=rates.length?rates[0].game:'';
  var GC=el.querySelector('.cx-games'); GC.innerHTML=rates.length>1?rates.map(function(x){ return '<button type="button" data-g="'+esc(x.game)+'" data-notr>'+esc((GAMES[x.game]||{name:x.game}).name)+'</button>'; }).join(''):'';
  function pickGame(g){ coinGame=g; GC.querySelectorAll('button').forEach(function(b){ b.classList.toggle('on',b.getAttribute('data-g')===g); }); L.querySelectorAll('form[data-g]').forEach(function(f){ f.hidden=f.getAttribute('data-g')!==g; }); }
  GC.onclick=function(e){ var b=e.target.closest('button[data-g]'); if(b) pickGame(b.getAttribute('data-g')); };
  rates.forEach(function(x){ var G=GAMES[x.game]||{name:x.game,cls:''}, d=document.createElement('form'); d.className='cx-r '+(G.cls||''); d.setAttribute('data-g',x.game);
    d.innerHTML='<div class="cx-g"><b data-notr>'+esc(G.name)+'</b><span class="cx-rt">'+esc(F('코인 1개 = {0} {1}',x.per_coin,unitName(x.unit)))+'</span></div>'+
      '<div class="cx-in"><button type="button" class="cm-btn2" data-a="-1">−</button><input type="number" inputmode="numeric" min="1" step="1" value="'+Math.min(10,Math.max(1,coin.n||1))+'"><button type="button" class="cm-btn2" data-a="1">+</button>'+
      '<button type="button" class="cm-btn2" data-v="10">10</button><button type="button" class="cm-btn2" data-v="all">전부</button></div>'+
      '<div class="cx-go"><span class="cx-pv"></span><button class="cm-btn">교환</button></div><div class="cm-m"></div>';
    var inp=d.querySelector('input'), pv=d.querySelector('.cx-pv');
    function val(){ return Math.max(0,Math.floor(+inp.value||0)); }
    function show(){ pv.textContent=F('→ {0} {1}',val()*x.per_coin,unitName(x.unit)); }
    d.addEventListener('click',function(e){ var b=e.target.closest('button[data-a],button[data-v]'); if(!b) return; var v=b.getAttribute('data-v');
      inp.value=v==='all'?(coin.n||0):v?Math.min(+v,coin.n||0):Math.max(1,val()+(+b.getAttribute('data-a'))); show(); });
    inp.oninput=show; show();
    d.onsubmit=async function(e){ e.preventDefault(); var m=d.querySelector('.cm-m'), n=val();
      if(n<1){ m.textContent='바꿀 코인 수를 적어 주세요.'; return; } if(n>(coin.n||0)){ m.textContent='코인이 모자라요.'; return; }
      var r=await sb.rpc('ff_coin_exchange',{p_game:x.game, p_coins:n});
      if(r.error){ m.textContent=/not enough/i.test(r.error.message||'')?'코인이 모자라요.':errText(r.error); return; }
      var y=(r.data||[])[0]||{}; coin.n=y.coins; paintCoin(); openCoin().then(function(){ var m2=$('#coinBox .cx-wait'); if(m2) m2.insertAdjacentHTML('afterbegin','<div class="cx-ok">'+esc(F('{0}에 들어가면 받아요: {1} {2}',G.name,y.amount,unitName(x.unit)))+'</div>'); }); };
    L.appendChild(d); });
  pickGame(coinGame);
  var w=await sb.from('ff_coin_out').select('game,amount').eq('claimed',false), W=el.querySelector('.cx-wait'), sum={};
  ((w&&w.data)||[]).forEach(function(z){ sum[z.game]=(sum[z.game]||0)+z.amount; });
  W.innerHTML=Object.keys(sum).map(function(g){ var u=(rates.filter(function(x){ return x.game===g; })[0]||{}).unit||''; return '<div class="cx-pend">'+esc(F('{0} 접속하면 받을 {1}: {2}',(GAMES[g]||{name:g}).name,unitName(u),sum[g]))+'</div>'; }).join('');
  var lg=await sb.from('ff_coin_log').select('delta,reason,game,other_id,created_at').order('created_at',{ascending:false}).limit(12), LG=el.querySelector('.cx-log');
  var rows=(lg&&lg.data)||[]; await loadNames(rows.map(function(z){ return z.other_id; }).filter(Boolean)); LG.innerHTML=rows.length?rows.map(function(z){ return '<div class="cx-l"><span>'+(z.reason==='daily'?'📅 출석':z.reason==='quest'?'📋 퀘스트':z.reason==='streak'?'🔥 7일 연속 보너스':z.reason==='gift_in'?'🎁 '+esc(F('{0}님에게 받음',names[z.other_id]||'???')):z.reason==='gift_out'?'🎁 '+esc(F('{0}님에게 보냄',names[z.other_id]||'???')):z.reason==='code'?'🎁 코드':z.reason==='exchange'?'🔁 '+esc(F('{0} 교환',(GAMES[z.game]||{name:z.game}).name)):'🎁 관리자')+'</span><span class="cx-d '+(z.delta>0?'up':'dn')+'" data-notr>'+(z.delta>0?'+':'')+z.delta+'</span><small>'+esc(ago(z.created_at))+'</small></div>'; }).join(''):'<div class="cm-e">아직 기록이 없어요.</div>';
}

/* ===================== 출석 달력 (ff_coin_log 의 daily 기록, 7일 연속마다 +20) ===================== */
var calM=null;
function kstDay(t){ return new Date(Date.parse(t)+9*3600e3).toISOString().slice(0,10); }
async function openCal(off){
  if(!me) return login();
  var now=new Date(Date.now()+9*3600e3); if(calM==null||off==null) calM={y:now.getUTCFullYear(), m:now.getUTCMonth()}; else { calM.m+=off; if(calM.m<0){ calM.m=11; calM.y--; } if(calM.m>11){ calM.m=0; calM.y++; } }
  var el=$('#calBox'); if(!el){ el=document.createElement('div'); el.id='calBox'; el.className='hn-bg'; document.body.appendChild(el); el.addEventListener('click',function(e){ if(e.target===el||e.target.closest('.hn-x')) el.style.display='none'; var b=e.target.closest('[data-cm]'); if(b) openCal(+b.getAttribute('data-cm')); }); }
  var y=calM.y, m=calM.m, first=new Date(Date.UTC(y,m,1)), days=new Date(Date.UTC(y,m+1,0)).getUTCDate();
  var from=new Date(Date.UTC(y,m,1)-9*3600e3).toISOString(), to=new Date(Date.UTC(y,m+1,1)-9*3600e3).toISOString();
  el.style.display='flex';
  el.innerHTML='<div class="hn-b cal-b"><div class="hn-h"><b>📅 출석 달력</b><button type="button" class="hn-x" aria-label="닫기">×</button></div><div class="cm-e">불러오는 중…</div></div>';
  var r=await sb.from('ff_coin_log').select('reason,created_at').in('reason',['daily','streak']).gte('created_at',from).lt('created_at',to).limit(100);
  var got={}, bon={}; ((r&&r.data)||[]).forEach(function(z){ var d=+kstDay(z.created_at).slice(8,10); if(z.reason==='daily') got[d]=1; else bon[d]=1; });
  var today=(now.getUTCFullYear()===y&&now.getUTCMonth()===m)?now.getUTCDate():0, cells='', n=Object.keys(got).length;
  for(var i=0;i<first.getUTCDay();i++) cells+='<span class="cal-d e"></span>';
  for(var d=1;d<=days;d++) cells+='<span class="cal-d'+(got[d]?' ok':'')+(d===today?' td':'')+(bon[d]?' bn':'')+'" data-notr><i>'+d+'</i>'+(bon[d]?'🔥':got[d]?'🪙':'')+'</span>';
  var left=7-((coin.streak||0)%7);
  el.querySelector('.hn-b').innerHTML='<div class="hn-h"><b>📅 출석 달력</b><button type="button" class="hn-x" aria-label="닫기">×</button></div>'+
    '<div class="cal-nav"><button type="button" class="cm-btn2" data-cm="-1">‹</button><b data-notr>'+y+'. '+(m+1)+'</b><button type="button" class="cm-btn2" data-cm="1">›</button></div>'+
    '<div class="cal-g">'+['일','월','화','수','목','금','토'].map(function(w){ return '<span class="cal-w">'+w+'</span>'; }).join('')+cells+'</div>'+
    '<div class="cal-s"><span>'+esc(F('이번 달 출석 {0}일',n))+'</span><span>'+esc(F('{0}일 연속',coin.streak||0))+'</span></div>'+
    '<div class="cal-tip">'+esc(F('7일 연속 출석하면 보너스 +20! (다음 보너스까지 {0}일)',left))+'</div>';
}

/* ===================== 지금 접속 중 (ff_online · ff_online_friends · ff_hub_ping) ===================== */
var AV={}; async function loadAv(ids){ AV={}; if(!ids.length) return; try{ var r=await sb.from('ff_avatar').select('user_id,pick').in('user_id',ids); ((r&&!r.error&&r.data)||[]).forEach(function(x){ AV[x.user_id]=x.pick; }); }catch(e){} }
var onlT=null, PLACE={hub:'허브'}, SITES=window.FF_SITES||[], SITE_IDS=SITES.map(function(x){ return x.id; });
function placeName(g){ if(GAMES[g]) return GAMES[g].name; for(var i=0;i<SITES.length;i++) if(SITES[i].id===g) return SITES[i].name; if(window.FF_PLACES&&FF_PLACES[g]) return FF_PLACES[g]; return g==='hub'?'Hub':g; }
async function online(){
  var b=$('#onlineBar'); if(!b||!sb) return;
  var r=await sb.rpc('ff_online'); if(r.error){ b.innerHTML=''; return; }
  var c={}; (r.data||[]).forEach(function(x){ c[x.place]=x.people; });
  var html='<span class="on-dot"></span><b class="on-n" role="button" tabindex="0" style="cursor:pointer">'+esc(F('지금 {0}명 접속 중',c.all||0))+'</b>';
  var order=GLIST.concat(['hub','games'],SITE_IDS); Object.keys(c).sort().forEach(function(g){ if(g!=='all'&&order.indexOf(g)<0) order.push(g); });
  order.filter(function(g){ return c[g]; }).map(function(g,i){ return [g,i]; }).sort(function(a,b){ return c[b[0]]-c[a[0]]||a[1]-b[1]; }).slice(0,2).forEach(function(e){ var g=e[0]; html+='<span class="on-c">'+(g==='hub'?'<span>허브</span>':'<span data-notr>'+esc(placeName(g))+'</span>')+' <b data-notr>'+c[g]+'</b></span>'; });      /* 바가 길어지지 않게: 인원이 많은 위치 2곳만 (전체는 접속자 수를 눌러서) */
  if(me){ var f=await sb.rpc('ff_online_friends'), rows=((f&&!f.error&&f.data)||[]).filter(function(x){ return !blocked(x.user_id); });
    if(rows.length){ await loadNames(rows.map(function(x){ return x.user_id; })); await loadAv(rows.slice(0,3).map(function(x){ return x.user_id; }));
      html+='<span class="on-f"><span>친구</span> '+rows.slice(0,3).map(function(x){ var pn=placeName(x.place); return '<a class="who on-p" data-uid="'+esc(x.user_id)+'" data-notr title="'+esc((names[x.user_id]||'???')+' · '+pn)+'">'+'<img class="on-i" src="https://frenchfries777.com/games/avatars/'+encodeURIComponent(/^[a-z0-9_-]{2,30}$/.test(AV[x.user_id]||'')?AV[x.user_id]:'account')+(/^(stk|ce|bf|ip|dp|vk)_/.test(AV[x.user_id]||'')?'.png':'.svg')+'" alt="" width="20" height="20" onerror="this.style.display=\'none\'">'+'</a>'; }).join('')+(rows.length>3?'<span>+'+(rows.length-3)+'</span>':'')+'</span>'; } }
  if(onlWho){ var w=await sb.rpc('ff_online_who'), wr=((w&&!w.error&&w.data)||[]).filter(function(x){ return !blocked(x.user_id); });   // 접속자 수를 누르면 누가 있는지 창으로 보여줘요 (supabase-online-who-2026-11-13.sql)
    if(w&&!w.error&&onlWho){ var gs=Math.max(0,(c.all||0)-((w.data||[]).length));
      onlPanel(esc(F('지금 {0}명 접속 중',c.all||0)),wr.map(function(x){ return {uid:esc(x.user_id),name:esc(x.name||'???'),place:esc(placeName(x.place))}; }),esc(F('손님',0)),gs); } }
  b.innerHTML=html;
}
var onlWho=false;
function onlClose(){ onlWho=false; var o=document.getElementById('onlWho'); if(o&&o.parentNode) o.parentNode.removeChild(o); }
function onlPanel(title,rows,gtxt,gn){ var o=document.getElementById('onlWho'), st=0;
  if(!o){ o=document.createElement('div'); o.id='onlWho'; o.setAttribute('role','dialog'); o.setAttribute('aria-modal','true'); o.style.cssText='position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;padding:16px;background:rgba(0,0,0,.6)';
    o.addEventListener('click',function(e){ if(e.target===o||(e.target.closest&&e.target.closest('.ow-x'))) onlClose(); }); document.body.appendChild(o); }
  else{ var l0=o.querySelector('.ow-l'); if(l0) st=l0.scrollTop; }
  var row='display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 16px;border-top:1px solid #2a2a2a;font-size:14px';
  o.innerHTML='<div style="background:#181818;color:#eee;border:1px solid #333;border-radius:14px;width:min(380px,100%);max-height:min(72vh,540px);display:flex;flex-direction:column;box-shadow:0 12px 40px rgba(0,0,0,.6)">'
    +'<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px"><b style="font-size:15px"><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:#3ddc84;margin-right:8px"></span>'+title+'</b><button type="button" class="ow-x" aria-label="close" style="background:none;border:0;color:#aaa;font-size:22px;line-height:1;cursor:pointer;padding:0 4px">&times;</button></div>'
    +'<div class="ow-l" style="overflow:auto">'+rows.map(function(r){ return '<div style="'+row+'"><a class="who on-p" data-uid="'+r.uid+'" data-notr style="font-weight:600;color:inherit">'+r.name+'</a><small style="opacity:.6" data-notr>'+r.place+'</small></div>'; }).join('')
    +(gn?'<div style="'+row+'"><span>'+gtxt+'</span><b data-notr>'+gn+'</b></div>':'')+'</div></div>';
  var l=o.querySelector('.ow-l'); if(l) l.scrollTop=st; }
function onlTap(e){ if(e.type==='keydown'&&e.key==='Escape'&&onlWho){ onlClose(); return; } var t=e.target&&e.target.closest&&e.target.closest('#onlineBar .on-n'); if(!t||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')) return; e.preventDefault(); onlWho=!onlWho; if(onlWho) online(); else onlClose(); }
document.addEventListener('click',onlTap); document.addEventListener('keydown',onlTap);
var hubPT=null;
function hubPing(){ if(me&&sb){ try{ sb.rpc('ff_hub_ping').then(function(){},function(){}); }catch(e){} } }      // 다른 탭에 가 있어도 접속으로 쳐요 (옛 코드는 화면이 보일 때만 보냈어요)
function onlineLoop(){ clearInterval(onlT); clearInterval(hubPT); hubPing(); online(); onlT=setInterval(function(){ if(document.visibilityState==='visible'){ hubPing(); online(); } },30000); hubPT=setInterval(function(){ if(document.visibilityState!=='visible') hubPing(); },90000);   /* 서버는 150초 안에 신호가 있으면 접속 중으로 봐요 */ }
document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible'){ hubPing(); online(); } });
window.addEventListener('ffpresence',function(){ setTimeout(online,600); });
/* 허브를 닫으면 바로 접속 표시에서 빠져요 (ff_leave) */
window.addEventListener('pagehide',function(){ try{ var t=JSON.parse(localStorage.getItem('sb-kebsbuvuutilitwlvxzv-auth-token')||'null'); if(t&&t.access_token) fetch('https://kebsbuvuutilitwlvxzv.supabase.co/rest/v1/rpc/ff_leave_at',{method:'POST',headers:{'apikey':'sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf','Authorization':'Bearer '+t.access_token,'Content-Type':'application/json'},body:'{"p_place":"hub"}',keepalive:true}).catch(function(){}); }catch(e){} });

/* ===================== @멘션: 자동완성 · 강조 (알림은 supabase-ff-coin.sql 의 트리거) ===================== */
function mnHtml(t){ return esc(t).replace(/(^|[\s(])(@[^\s@<>&]{1,24})/g,'$1<b class="mn">$2</b>'); }
function setMn(el, t){ if(!el) return; if(/@/.test(t||'')) el.innerHTML=mnHtml(t); else el.textContent=t; }
var MN_SEL='.cm-p[data-p=board] textarea[name=b], .cm-cf input, .cm-send input:not([type=file])', mnBox=null, mnFor=null, mnItems=[], mnAt=0;
function mnNames(){ var o={}, out=[]; try{ ((window.FFAuth&&FFAuth.friends&&FFAuth.friends())||[]).forEach(function(f){ if(f.status==='accepted'&&f.name&&f.name!=='???') o[f.name]=1; }); }catch(e){}
  Object.keys(names).forEach(function(id){ var n=names[id]; if(n&&n!=='???'&&(!me||id!==me.id)) o[n]=o[n]||2; });
  Object.keys(o).forEach(function(n){ out.push({n:n, f:o[n]===1}); }); return out; }
function mnTok(inp){ var p=inp.selectionStart||0, s=inp.value.slice(0,p), m=/(^|[\s(])@([^\s@]{0,24})$/.exec(s); return m?{q:m[2], from:p-m[2].length-1, to:p}:null; }
function mnHide(){ if(mnBox) mnBox.style.display='none'; mnFor=null; mnItems=[]; }
function mnShow(inp){ var t=mnTok(inp); if(!t){ mnHide(); return; } var q=t.q.toLowerCase();
  mnItems=mnNames().filter(function(x){ return !q||x.n.toLowerCase().indexOf(q)===0||x.n.toLowerCase().indexOf(q)>0&&q.length>1; }).sort(function(a,b){ return (b.f-a.f)||a.n.localeCompare(b.n); }).slice(0,6);
  if(!mnItems.length){ mnHide(); return; }
  if(!mnBox){ mnBox=document.createElement('div'); mnBox.className='mn-box'; document.body.appendChild(mnBox);
    mnBox.addEventListener('mousedown',function(e){ e.preventDefault(); }); mnBox.addEventListener('click',function(e){ var b=e.target.closest('[data-i]'); if(b) mnPick(+b.getAttribute('data-i')); }); }
  mnFor=inp; mnAt=Math.min(mnAt,mnItems.length-1);
  mnBox.innerHTML=mnItems.map(function(x,i){ return '<button type="button" data-i="'+i+'" class="'+(i===mnAt?'on':'')+'"><span data-notr>@'+esc(x.n)+'</span>'+(x.f?'<small>친구</small>':'')+'</button>'; }).join('');
  var r=inp.getBoundingClientRect(), w=Math.min(260, window.innerWidth-16); mnBox.style.width=w+'px'; mnBox.style.display='block';
  var top=r.bottom+window.scrollY+4, h=mnBox.offsetHeight; if(r.bottom+h+8>window.innerHeight&&r.top>h+8) top=r.top+window.scrollY-h-4;
  mnBox.style.top=top+'px'; mnBox.style.left=Math.max(8,Math.min(r.left+window.scrollX, window.scrollX+window.innerWidth-w-8))+'px'; }
function mnPick(i){ var inp=mnFor, x=mnItems[i]; if(!inp||!x) return; var t=mnTok(inp); if(!t) return mnHide();
  var ins='@'+x.n+' '; inp.value=inp.value.slice(0,t.from)+ins+inp.value.slice(t.to); var p=t.from+ins.length; inp.focus(); try{ inp.setSelectionRange(p,p); }catch(e){} mnHide(); }
document.addEventListener('input',function(e){ var t=e.target; if(t&&t.matches&&t.matches(MN_SEL)){ mnAt=0; mnShow(t); } });
document.addEventListener('keydown',function(e){ if(!mnFor||e.target!==mnFor||!mnBox||mnBox.style.display==='none') return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); mnAt=(mnAt+(e.key==='ArrowDown'?1:-1)+mnItems.length)%mnItems.length; mnShow(mnFor); }
  else if(e.key==='Enter'||e.key==='Tab'){ if(e.isComposing) return; e.preventDefault(); e.stopPropagation(); mnPick(mnAt); }
  else if(e.key==='Escape'){ mnHide(); } },true);
document.addEventListener('focusout',function(e){ if(e.target===mnFor) setTimeout(function(){ if(document.activeElement!==mnFor) mnHide(); },150); });
window.addEventListener('scroll',function(){ if(mnFor) mnShow(mnFor); },{passive:true});

/* ---- 피드백 · 버그 신고 ---- */
var KIND={bug:'🐞 버그',idea:'💡 아이디어',other:'💬 기타'}, GN={hub:'허브',stickseum:'Stickseum',crownenvoy:'Crown Envoy',beaconfall:'Beaconfall',isleport:'Isleport',vowkeep:'Vowkeep',dummyparty:'Dummy Party',seumarena:'SeumArena',tumblecrown:'Tumble Crown',gatecrash:'Gatecrash'};
async function feedback(){
  var p=$('.cm-p[data-p=fb]'); if(!p) return;
  if(!p.dataset.ready){ p.dataset.ready='1';
    p.innerHTML='<p class="cm-note">고쳤으면 하는 점, 버그, 새 아이디어를 보내 주세요. 보낸 내용은 나와 관리자만 볼 수 있어요.</p>'+
      '<form class="cm-w cm-fb"><div class="cm-row"><select name="k"><option value="bug">🐞 버그</option><option value="idea">💡 아이디어</option><option value="other">💬 기타</option></select>'+
      '<select name="g">'+gOpts('<option value="hub">허브</option>')+'</select></div>'+
      '<textarea name="b" maxlength="2000" rows="5" placeholder="무엇이 어떻게 됐는지 자세히 적어 주세요. (버그라면 어떤 기기에서, 무엇을 하다가 생겼는지)" required></textarea><div class="cm-m"></div><div class="cm-acts"><button class="cm-btn">보내기</button></div></form>'+
      '<div class="cm-mine"></div><div class="cm-admin"></div><div class="cm-reps"></div><div class="cm-ann"></div>';
    p.querySelector('.cm-fb').onsubmit=async function(e){ e.preventDefault(); if(!me) return login(); var f=this, m=f.querySelector('.cm-m'), b=f.b.value.trim(); if(!b) return;
      var r=await sb.from('ff_feedback').insert({kind:f.k.value, game:f.g.value, body:b, page:String(location.href).slice(0,300), ua:String(navigator.userAgent).slice(0,300)});
      if(r.error){ m.textContent=errText(r.error); return; } f.b.value=''; m.textContent='보냈어요. 고마워요!'; hubSync(); fbLists(); };
  }
  fbLists();
}
function fbRow(x, adm){
  var d=document.createElement('div'); d.className='cm-fbi'+(x.done?' done':'');
  d.innerHTML='<div class="cm-meta"><b>'+esc(KIND[x.kind]||x.kind)+'</b> · '+esc(GN[x.game]||x.game)+' · <span>'+esc(ago(x.created_at))+'</span>'+(adm?' · '+who(x.user_id):'')+(x.done?' · <span class="ok">✅ 확인됨</span>':'')+'</div><div class="cm-ct" data-notr></div>';
  d.querySelector('.cm-ct').textContent=x.body;
  if(adm){ var a=document.createElement('div'); a.className='cm-acts2';
    var t=document.createElement('button'); t.className='cm-btn2'; t.textContent=x.done?'확인 취소':'확인함'; t.onclick=async function(){ await sb.from('ff_feedback').update({done:!x.done}).eq('id',x.id); fbLists(); };
    var del=document.createElement('button'); del.className='cm-btn2'; del.textContent='삭제'; del.onclick=async function(){ if(!del.dataset.s){ del.dataset.s=1; del.textContent='정말 삭제할까요?'; return; } await sb.from('ff_feedback').delete().eq('id',x.id); fbLists(); };
    if(x.page) { var pg=document.createElement('div'); pg.className='cm-meta'; pg.setAttribute('data-notr',''); pg.textContent=x.page+' · '+(x.ua||''); d.appendChild(pg); }
    a.appendChild(t); a.appendChild(del); d.appendChild(a); }
  return d;
}
async function fbLists(){
  var p=$('.cm-p[data-p=fb]'); if(!p||!sb) return; var M=p.querySelector('.cm-mine'), A=p.querySelector('.cm-admin'); M.innerHTML=''; A.innerHTML='';
  if(!me){ M.innerHTML='<div class="cm-e">로그인하면 피드백을 보낼 수 있어요.</div>'; return; }
  var r=await sb.from('ff_feedback').select('*').eq('user_id',me.id).order('created_at',{ascending:false}).limit(30);
  var rows=(r&&r.data)||[]; if(rows.length){ M.innerHTML='<h4>내가 보낸 피드백</h4>'; rows.forEach(function(x){ M.appendChild(fbRow(x,false)); }); }
  if(admin){ var a=await sb.from('ff_feedback').select('*').order('done').order('created_at',{ascending:false}).limit(200); var all=(a&&a.data)||[];
    await loadNames(all.map(function(x){ return x.user_id; }));
    A.innerHTML='<h4>받은 피드백 (관리자) · '+all.filter(function(x){ return !x.done; }).length+'</h4>'; if(!all.length) A.innerHTML+='<div class="cm-e">아직 없어요.</div>'; all.forEach(function(x){ A.appendChild(fbRow(x,true)); }); }
  repList(); annAdmin();
}
/* ---- 신고 목록 (관리자) ---- */
var RK={post:'글',comment:'댓글',chat:'채팅',user:'사람'};
async function repList(){
  var P=$('.cm-p[data-p=fb] .cm-reps'); if(!P) return; P.innerHTML=''; if(!admin) return;
  var r=await sb.from('ff_reports').select('*').order('done').order('created_at',{ascending:false}).limit(200); if(r.error){ P.innerHTML='<h4>받은 신고 (관리자)</h4><div class="cm-e">'+esc(errText(r.error))+'</div>'; return; }
  var all=r.data||[]; await loadNames([].concat(all.map(function(x){ return x.user_id; }),all.map(function(x){ return x.target_user; })));
  P.innerHTML='<h4>받은 신고 (관리자) · '+all.filter(function(x){ return !x.done; }).length+'</h4>'+(all.length?'':'<div class="cm-e">아직 없어요.</div>');
  all.forEach(function(x){ var d=document.createElement('div'); d.className='cm-fbi'+(x.done?' done':'');
    d.innerHTML='<div class="cm-meta"><b>🚩 '+esc(RK[x.kind]||x.kind)+'</b> · <span>'+esc(ago(x.created_at))+'</span> · '+who(x.user_id)+' → '+(x.target_user?who(x.target_user):'?')+(x.done?' · <span class="ok">✅ 처리함</span>':'')+'</div><div class="cm-ct" data-notr></div><div class="cm-meta" data-notr></div>';
    d.querySelector('.cm-ct').textContent=x.reason; d.querySelectorAll('.cm-meta')[1].textContent=x.snapshot||'';
    var a=document.createElement('div'); a.className='cm-acts2';
    var t=document.createElement('button'); t.className='cm-btn2'; t.textContent=x.done?'처리 취소':'처리함'; t.onclick=async function(){ await sb.from('ff_reports').update({done:!x.done}).eq('id',x.id); repList(); };
    a.appendChild(t);
    var tbl={post:'ff_posts',comment:'ff_comments',chat:'ff_chat'}[x.kind];
    if(tbl&&x.target_id){ var dl=document.createElement('button'); dl.className='cm-btn2'; dl.textContent=RK[x.kind]+' 지우기'; dl.onclick=async function(){ if(!dl.dataset.s){ dl.dataset.s=1; dl.textContent='정말 지울까요?'; return; } var q=await sb.from(tbl).delete().eq('id',x.target_id); dl.textContent=q.error?errText(q.error):'지웠어요'; dl.disabled=true; }; a.appendChild(dl); }
    var del=document.createElement('button'); del.className='cm-btn2'; del.textContent='삭제'; del.onclick=async function(){ if(!del.dataset.s){ del.dataset.s=1; del.textContent='정말 삭제할까요?'; return; } await sb.from('ff_reports').delete().eq('id',x.id); repList(); };
    a.appendChild(del); d.appendChild(a); P.appendChild(d); });
}
/* ---- 공지 · 이벤트 올리기 (관리자) ---- */
function annAdmin(){
  var P=$('.cm-p[data-p=fb] .cm-ann'); if(!P) return; if(!admin){ P.innerHTML=''; return; }
  if(!P.dataset.ready){ P.dataset.ready='1';
    P.innerHTML='<h4>📢 공지 · 이벤트 올리기 (관리자)</h4><form class="cm-w"><div class="cm-row"><select name="k"><option value="notice">📢 공지</option><option value="event">🎉 이벤트</option></select><select name="e" title="끝나는 때"><option value="">끝나는 때: 계속 열어 두기</option><option value="1">1일 뒤에 끝나요</option><option value="7">1주 뒤에 끝나요</option></select></div>'+
      '<input name="b" maxlength="300" placeholder="허브 맨 위에 보일 내용" required><input name="l" maxlength="300" placeholder="링크 (https://..., 선택)"><div class="cm-m"></div><div class="cm-acts"><button class="cm-btn">올리기</button></div></form><div class="cm-al"></div>';
    P.querySelector('form').onsubmit=async function(e){ e.preventDefault(); var f=this, m=f.querySelector('.cm-m'), b=f.b.value.trim(), l=f.l.value.trim(); if(!b) return;
      if(l&&!/^https:\/\//.test(l)){ m.textContent='링크는 https:// 로 시작해야 해요.'; return; }
      var row={kind:f.k.value, body:b, link:l||null, ends_at:f.e.value?new Date(Date.now()+f.e.value*864e5).toISOString():null};
      var r=await sb.from('ff_announce').insert(row); if(r.error){ m.textContent=errText(r.error); return; } f.reset(); m.textContent='올렸어요.'; loadAnn(); };
  }
  var Lst=P.querySelector('.cm-al'); Lst.innerHTML='';
  anns.forEach(function(a){ var d=document.createElement('div'); d.className='cm-fbi'+(annLive(a)?'':' done');
    d.innerHTML='<div class="cm-meta"><b>'+(a.kind==='event'?'🎉 이벤트':'📢 공지')+'</b> · <span>'+esc(ago(a.created_at))+'</span>'+(a.ends_at?' · <span data-notr>~'+esc(String(a.ends_at).slice(0,10))+'</span>':'')+(annLive(a)?' · <span class="ok">보이는 중</span>':'')+'</div><div class="cm-ct" data-notr></div>';
    d.querySelector('.cm-ct').textContent=a.body+(a.link?'  '+a.link:'');
    var ac=document.createElement('div'); ac.className='cm-acts2';
    var t=document.createElement('button'); t.className='cm-btn2'; t.textContent=a.active?'내리기':'다시 올리기'; t.onclick=async function(){ await sb.from('ff_announce').update({active:!a.active}).eq('id',a.id); loadAnn(); };
    var del=document.createElement('button'); del.className='cm-btn2'; del.textContent='삭제'; del.onclick=async function(){ if(!del.dataset.s){ del.dataset.s=1; del.textContent='정말 삭제할까요?'; return; } await sb.from('ff_announce').delete().eq('id',a.id); loadAnn(); };
    ac.appendChild(t); ac.appendChild(del); d.appendChild(ac); Lst.appendChild(d); });
}

/* ---- 시작 ---- */
async function refreshUser(){
  me=window.FFAuth&&FFAuth.user&&FFAuth.user(); admin=false;
  if(me&&sb){ try{ var r=await sb.rpc('ff_is_admin'); admin=!!(r&&r.data===true); }catch(e){} }
  if(CMP){ paintSend(); setTab(tab); } loadAnn(); loadFollows(); ranking(); coinDaily(); onlineLoop(); if(location.hash==='#coin') setTimeout(openCoin,400);
}
/* 다른 페이지 · 알림에서 열기: ?post=글번호 , #feedback , #hubnotes */
/* 글을 열면 기록을 한 칸 쌓아서, 뒤로 가기를 누르면 이전 사이트가 아니라 글 목록으로 돌아와요 */
var pbOn=false, pbSkip=0;
function pbSync(open){ try{
  if(open&&!pbOn){ history.pushState({ffpost:1},''); pbOn=true; }
  else if(!open&&pbOn){ pbOn=false; if(history.state&&history.state.ffpost){ pbSkip++; history.back(); } } }catch(e){} }
window.addEventListener('popstate',function(){ if(pbSkip>0){ pbSkip--; return; } if(pbOn&&!(history.state&&history.state.ffpost)){ pbOn=false; bOpen=null; listPosts(); } });
function openPostById(id){ id=+id; if(!id) return; bOpen=id; bScroll=true; if(tab!=='board') setTab('board'); else listPosts(); }
var CMH={chat:'#chat',fb:'#feedback',lfg:'#lfg',gal:'#gallery',feed:'#friends'};
window.FFHub={ openPost:function(id){ if(!CMP){ location.href=CMURL+'?post='+encodeURIComponent(id); return; } openPostById(id); scrollToCm(); }, tab:function(t){ if(!CMP){ location.href=CMURL+(CMH[t]||''); return; } setTab(t); scrollToCm(); }, coin:function(){ openCoin(); }, polls:function(){ openPolls(); } };
function fromUrl(){
  var m=/[?&]post=(\d+)/.exec(location.search); if(m){ bOpen=+m[1]; bScroll=true; tab='board'; try{ history.replaceState(null,'',location.pathname+'#community'); }catch(e){} }
  if(location.hash==='#feedback') tab='fb'; else if(location.hash==='#lfg') tab='lfg'; else if(location.hash==='#gallery') tab='gal'; else if(location.hash==='#friends') tab='feed'; else if(location.hash==='#chat') tab='chat';
}
window.addEventListener('hashchange',function(){ if(location.hash==='#poll') openPolls(); else if(location.hash==='#hubnotes') toPN(); else if(location.hash==='#feedback'){ setTab('fb'); scrollToCm(); } });
/* ===== 게임 배너 슬라이드 + 게임별 분위기 (body[data-g] 로 배경 색이 바뀜) ===== */
function banner(){
  var B=$('#bnr'); if(!B) return; var S=B.querySelectorAll('.sl'), D=B.querySelectorAll('.dots button'), cur=0, timer=null, hoverG=null;
  function amb(){ document.body.setAttribute('data-g',hoverG||S[cur].getAttribute('data-g')); }
  function show(i){ cur=(i+S.length)%S.length; for(var k=0;k<S.length;k++){ S[k].classList.toggle('on',k===cur); D[k].classList.toggle('on',k===cur); }
    var im=S[cur].querySelector('img'); if(im&&im.loading==='lazy') im.loading='eager'; amb(); }
  function play(){ clearInterval(timer); if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return; timer=setInterval(function(){ if(!document.hidden) show(cur+1); },6000); }
  B.querySelector('.pv').onclick=function(){ show(cur-1); play(); }; B.querySelector('.nx').onclick=function(){ show(cur+1); play(); };
  [].forEach.call(D,function(d,i){ d.onclick=function(){ show(i); play(); }; });
  B.addEventListener('mouseenter',function(){ clearInterval(timer); }); B.addEventListener('mouseleave',play);
  var x0=null; B.addEventListener('touchstart',function(e){ x0=e.touches[0].clientX; clearInterval(timer); },{passive:true});
  B.addEventListener('touchend',function(e){ if(x0==null) return; var dx=e.changedTouches[0].clientX-x0; x0=null; if(Math.abs(dx)>40) show(cur+(dx<0?1:-1)); play(); },{passive:true});
  var CG={st:'stickseum',ce:'crownenvoy',bf:'beaconfall'};
  [].forEach.call(document.querySelectorAll('.games .game'),function(a){ var g=null; for(var c in CG) if(a.classList.contains(c)) g=CG[c]; if(!g) return;
    a.addEventListener('mouseenter',function(){ hoverG=g; amb(); }); a.addEventListener('mouseleave',function(){ hoverG=null; amb(); }); });
  show(0); play();
}

/* ===== 통합 검색: 게임 · 위키 · 게시판 ===== */
var WIKIX={tools:{name:'Tools',cls:'g4'},educations:{name:'Educations',cls:'g5'}};
var SX={wiki:null, tr:null, seq:0, sel:-1};
var SGAMES=[['stickseum','Stickseum','g1','https://frenchfries777.com/games/stickseum/','친구들과 실시간으로 붙는 스틱맨 난투','스틱맨 난투 액션 stickman brawl'],
  ['crownenvoy','Crown Envoy','g2','https://frenchfries777.com/games/crownenvoy/','외교와 전쟁으로 제국을 키우는 턴제 전략','외교 전쟁 전략 diplomacy war strategy'],
  ['beaconfall','Beaconfall','g3','https://frenchfries777.com/games/beaconfall/','외계 행성에서 살아남아 탈출하는 생존 제작','생존 제작 픽셀 survival crafting pixel'],
  ['isleport','Isleport','g3','https://frenchfries777.com/games/isleport/','섬을 가꾸고 배로 교역하는 섬 경영','섬 경영 교역 타이쿤 픽셀 tycoon trade island pixel'],
  ['vowkeep','Vowkeep','g3','https://frenchfries777.com/games/vowkeep/','기사 넷이 서약을 지키러 던전으로 내려가는 협동 액션','기사 던전 협동 액션 픽셀 knight dungeon co-op action pixel'],
  ['dummyparty','Dummy Party','g3','https://frenchfries777.com/games/dummyparty/','마네킹들이 벌이는 병맛 미니게임 파티','마네킹 미니게임 파티 병맛 mannequin minigame party'],
  ['gatecrash','Gatecrash','g3','https://frenchfries777.com/games/gatecrash/','건물과 공항을 달려 먼저 도착하는 옆면 픽셀 레이스','레이스 달리기 픽셀 옆면 race run pixel platformer'],
  ['tumblecrown','Tumble Crown','g3','https://frenchfries777.com/games/prototypes/tumblecrown/','깃발을 두고 부딪히는 기사 대전','깃발 기사 팀 대전 flag knight team battle'],
  ['seumarena','SeumArena','g3','https://frenchfries777.com/seumarena/site/','스틱맨 팀 난투 아레나','스틱맨 아레나 난투 팀 stickman arena brawl']];
function sfnv(s){ var h=0x811c9dc5; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,0x01000193)>>>0; } return ('0000000'+h.toString(16)).slice(-8); }
function smark(t,q){ var e=esc(t); if(!q) return e; var r=esc(q).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); try{ return e.replace(new RegExp(r,'gi'),function(x){ return '<mark>'+x+'</mark>'; }); }catch(_){ return e; } }
function splain(b){ return String(b||'').replace(/^::.*$/gm,'').replace(/\*\*/g,'').replace(/^#{2,3}\s+|^\s*[-•]\s+|^\s*\d+[.)]\s+/gm,'').replace(/\s+/g,' ').trim(); }
function ssnip(b,q){ var p=splain(b), i=p.toLowerCase().indexOf(q.toLowerCase()); if(i<0) return smark(p.slice(0,90),''); var a=Math.max(0,i-30); return (a?'…':'')+smark(p.slice(a,i+q.length+60),q); }
async function sxLoad(){
  if(SX.wiki||!sb) return;
  var trP=LANG==='ko'?Promise.resolve({}):fetch(HR+'wiki/tr/'+(NEWL?'en':LANG)+'.json').then(function(r){ return r.ok?r.json():{}; }).catch(function(){ return {}; });
  var r=await sb.from('ff_wiki').select('game,slug,title,body').limit(500); SX.tr=await trP;
  SX.wiki=((r&&r.data)||[]).map(function(p){ var x=SX.tr[p.game+'/'+p.slug], ok=x&&x.t&&x.h===sfnv(p.title+'\n'+p.body); return {game:p.game, slug:p.slug, title:ok?x.t:p.title, body:ok?x.b:p.body, ko:p.title+'\n'+p.body}; });
}
var SECW={games:'게임 game games',educations:'교육 education educations',tools:'도구 tool tools',social:'채팅 메신저 chat messenger'};
async function sxApps(){
  if(SX.apps) return; SX.apps=[];
  try{ var AH='https://apps.frenchfries777.com/', out=[];
    var a=await fetch(AH+'apps.json').then(function(r){ return r.ok?r.json():{apps:[]}; }).catch(function(){ return {apps:[]}; });
    var c=await fetch(AH+'community.json').then(function(r){ return r.ok?r.json():{apps:[]}; }).catch(function(){ return {apps:[]}; });
    var have=SGAMES.map(function(g){ return g[1].toLowerCase(); });
    out=((a&&a.apps)||[]).concat((c&&c.apps)||[]).filter(function(x){ return x&&x.name&&x.url&&have.indexOf(String(x.name).toLowerCase())<0; });
    SX.apps=out.map(function(x){ return {name:String(x.name), tag:String(x.tagline||''), url:String(x.url), sec:String(x.section||''), dev:String(x.dev||''), txt:(x.name+' '+(x.tagline||'')+' '+(x.tags||[]).join(' ')+' '+(SECW[x.section]||'')+' '+(x.dev||'')).toLowerCase()}; });
  }catch(e){}
}
function openBarSearch(nt){
  var sb=nt.querySelector('.fn-sb'), inp;
  var go=function(e){ var el=$('#srxBox'); if(!el) return; var rs=el.querySelectorAll('.sr'); if(e.key==='Escape'){ closeSearch(); return; } if(!rs.length) return;
    if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); SX.sel=(SX.sel+(e.key==='ArrowDown'?1:-1)+rs.length)%rs.length; [].forEach.call(rs,function(r,i){ r.classList.toggle('sel',i===SX.sel); }); rs[SX.sel].scrollIntoView({block:'nearest'}); }
    else if(e.key==='Enter'){ e.preventDefault(); (rs[SX.sel<0?0:SX.sel]).click(); } };
  if(!sb){ sb=document.createElement('div'); sb.className='fn-sb';
    sb.innerHTML='<span class="fn-si">🔍</span><input type="search" autocomplete="off" placeholder="'+esc(F('게임, 교육, 도구, 앱, 위키, 게시판 글 검색'))+'"><button type="button" class="fn-sx" aria-label="'+esc(F('닫기'))+'">×</button>';
    nt.appendChild(sb); inp=sb.querySelector('input'); var qt=null;
    inp.addEventListener('input',function(){ clearTimeout(qt); qt=setTimeout(function(){ runSearch(inp.value); },180); });
    inp.addEventListener('keydown',go); sb.querySelector('.fn-sx').addEventListener('click',closeSearch); }
  inp=sb.querySelector('input');
  var el=$('#srxBox'); if(el&&!el.classList.contains('srx-bar')){ el.remove(); el=null; }
  if(!el){ el=document.createElement('div'); el.id='srxBox'; el.className='hn-bg srx srx-bar'; document.body.appendChild(el);
    el.innerHTML='<div class="hn-b"><div class="srs"></div></div>';
    el.addEventListener('click',function(e){ if(e.target===el) closeSearch(); var a=e.target.closest('[data-post]'); if(a){ e.preventDefault(); closeSearch(); if(window.FFHub) FFHub.openPost(+a.getAttribute('data-post')); } }); }
  var r=nt.getBoundingClientRect(); if(r.top<0) window.scrollBy(0,r.top); r=nt.getBoundingClientRect();
  el.style.top=Math.max(0,Math.round(r.bottom))+'px'; nt.classList.add('fn-sch'); el.style.display='flex';
  inp.focus(); inp.select(); sxLoad().then(function(){ if(inp.value) runSearch(inp.value); }); sxApps().then(function(){ if(inp.value) runSearch(inp.value); });
}
function openSearch(){
  var nt=document.getElementById('ffnTop'); if(nt&&nt.querySelector('.fn-rt')) return openBarSearch(nt);
  var el=$('#srxBox'); if(!el){ el=document.createElement('div'); el.id='srxBox'; el.className='hn-bg srx'; document.body.appendChild(el);
    el.innerHTML='<div class="hn-b"><div class="hn-h"><b>🔍 '+esc(F('검색'))+'</b><button type="button" class="hn-x" aria-label="'+esc(F('닫기'))+'">×</button></div><input type="search" autocomplete="off" placeholder="'+esc(F('게임, 교육, 도구, 앱, 위키, 게시판 글 검색'))+'"><div class="srs"></div></div>';
    el.addEventListener('click',function(e){ if(e.target===el||e.target.closest('.hn-x')) closeSearch(); var a=e.target.closest('[data-post]'); if(a){ e.preventDefault(); closeSearch(); if(window.FFHub) FFHub.openPost(+a.getAttribute('data-post')); } });
    var inp=el.querySelector('input'), qt=null;
    inp.addEventListener('input',function(){ clearTimeout(qt); qt=setTimeout(function(){ runSearch(inp.value); },180); });
    inp.addEventListener('keydown',function(e){ var rs=el.querySelectorAll('.sr'); if(!rs.length) return;
      if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); SX.sel=(SX.sel+(e.key==='ArrowDown'?1:-1)+rs.length)%rs.length; [].forEach.call(rs,function(r,i){ r.classList.toggle('sel',i===SX.sel); }); rs[SX.sel].scrollIntoView({block:'nearest'}); }
      else if(e.key==='Enter'){ e.preventDefault(); (rs[SX.sel<0?0:SX.sel]).click(); } }); }
  el.style.display='flex'; var i=el.querySelector('input'); i.focus(); i.select(); sxLoad().then(function(){ if(i.value) runSearch(i.value); }); sxApps().then(function(){ if(i.value) runSearch(i.value); });
}
function closeSearch(){ var nt=document.getElementById('ffnTop'); if(nt&&nt.classList.contains('fn-sch')){ nt.classList.remove('fn-sch'); var bi=nt.querySelector('.fn-sb input'); if(bi) bi.blur(); } var el=$('#srxBox'); if(el&&el.style.display!=='none'){ el.style.display='none'; var i=el.querySelector('input'); if(i) i.blur(); } }
async function runSearch(v){
  var el=$('#srxBox'), R=el&&el.querySelector('.srs'); if(!R) return; var q=String(v||'').trim(), my=++SX.seq; SX.sel=-1;
  if(!q){ R.innerHTML=''; return; } var ql=q.toLowerCase(), h='';
  var gs=SGAMES.filter(function(g){ return (g[1]+' '+F(g[4])+' '+g[4]+' '+g[5]).toLowerCase().indexOf(ql)>=0; });
  if(gs.length) h+='<div class="sg"><h4>'+esc(F('게임'))+'</h4>'+gs.map(function(g){ return '<a class="sr" href="'+g[3]+'"><b class="'+g[2]+'">'+smark(g[1],q)+'</b><small>'+esc(F(g[4]))+'</small></a>'; }).join('')+'</div>';
  var as=(SX.apps||[]).filter(function(x){ return x.txt.indexOf(ql)>=0; }).slice(0,8);
  if(as.length) h+='<div class="sg"><h4>'+esc(F('교육 · 도구 · 앱'))+'</h4>'+as.map(function(x){ return '<a class="sr" href="'+esc(x.url)+'"><b class="g3">'+smark(x.name,q)+'</b><small>'+smark(x.tag,q)+(x.dev&&x.dev!=='Frenchfries777'?' · '+esc(x.dev):'')+'</small></a>'; }).join('')+'</div>';
  var ws=(SX.wiki||[]).map(function(p){ var sc=0; if(p.title.toLowerCase().indexOf(ql)>=0) sc+=10; if(p.body.toLowerCase().indexOf(ql)>=0) sc+=2; if(!sc&&p.ko.toLowerCase().indexOf(ql)>=0) sc+=1; return {p:p,sc:sc}; })
    .filter(function(x){ return x.sc; }).sort(function(a,b){ return b.sc-a.sc; }).slice(0,8);
  if(ws.length) h+='<div class="sg"><h4>'+esc(F('위키'))+'</h4>'+ws.map(function(x){ var g=GAMES[x.p.game]||WIKIX[x.p.game]||{name:x.p.game,cls:''}; return '<a class="sr" href="'+HR+'wiki/#'+x.p.game+'/'+encodeURIComponent(x.p.slug)+'"><span class="gt '+g.cls+'">'+esc(g.name)+'</span><b>'+smark(x.p.title,q)+'</b><small>'+ssnip(x.p.body,q)+'</small></a>'; }).join('')+'</div>';
  R.innerHTML=h||'<div class="se">…</div>';
  var ps=[]; if(sb){ var w=q.replace(/[,()%*\\"]/g,' ').trim(); if(w){ try{ var r=await sb.from('ff_posts').select('id,game,title,body,created_at').or('title.ilike.%'+w+'%,body.ilike.%'+w+'%').order('created_at',{ascending:false}).limit(6); ps=(r&&r.data)||[]; }catch(e){} } }
  if(my!==SX.seq) return;
  if(ps.length) h+='<div class="sg"><h4>'+esc(F('게시판'))+'</h4>'+ps.map(function(x){ var g=GAMES[x.game]; return '<a class="sr" href="'+CMURL+'?post='+x.id+'" data-post="'+x.id+'" data-notr>'+(g?'<span class="gt '+g.cls+'">'+esc(g.name)+'</span>':'')+'<b>'+smark(x.title,q)+'</b><small>'+ssnip(x.body,q)+'</small></a>'; }).join('')+'</div>';
  R.innerHTML=h||'<div class="se">'+esc(F('검색 결과가 없어요.'))+'</div>';
}
function searchInit(){
  var b=$('#srxBtn'); if(b) b.onclick=openSearch;
  document.addEventListener('keydown',function(e){ var t=e.target, typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);
    if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)){ e.preventDefault(); openSearch(); }
    else if(e.key==='/'&&!typing){ e.preventDefault(); openSearch(); }
    else if(e.key==='Escape'){ closeSearch(); } });
}

function start(){
  if(!CMP&&(/[?&]post=\d+/.test(location.search)||/^#(feedback|lfg|gallery|friends|chat|community)$/.test(location.hash))){ location.replace(CMURL+location.search+(location.hash==='#community'?'':location.hash)); return; }
  coinChipEnsure(); coinChip(); coinWatch(); banner(); searchInit();
  fromUrl(); loadNews(); toPN();
  if(location.hash==='#poll') setTimeout(openPolls,400);
  if(tab==='fb'){ setTimeout(scrollToCm,300); }
  var rh=$('.rk-c h3'); if(rh) hCoinSwap(rh);
  var rf=$('.rk-f'); if(rf) rf.onclick=function(e){ var b=e.target.closest('button'); if(!b) return; rkGame=b.getAttribute('data-g'); [].forEach.call(this.children,function(x){ x.classList.toggle('on',x===b); }); ranking(); };
  var tabs=$('.cm-tabs'); if(tabs) tabs.onclick=function(e){ var b=e.target.closest('button'); if(b) setTab(b.getAttribute('data-t')); };
  var go=function(){ if(!window.FFAuth){ setTimeout(go,200); return; } FFAuth.ready.then(function(){ sb=client(); refreshUser(); FFAuth.onChange(function(){ setTimeout(refreshUser,50); }); }); };
  go();
}
if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',start); else start();
})();
