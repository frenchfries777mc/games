/* Frenchfries777: 접속 신호. 지금 누가 어디(허브 / 어떤 게임)에 있는지 알려서 허브 "지금 N명 접속 중"과 친구 목록 🟢 에 나타나요.
   ff-lang.js 가 모든 페이지에서 이 파일을 불러와요. 게임 화면이면 그 게임으로, 그 밖의 페이지면 '허브'로 쳐요. 페이지는 따로 할 일이 없어요.
   - 로그인한 사람: ff_ping(game) / ff_hub_ping() (supabase-ff-hub.sql)
   - 로그인 안 한 손님: ff_guest_ping(gid, place) (supabase-presence-v2.sql). 손님은 이 브라우저에 저장한 임의 번호(ff_gid) 하나로 한 명으로 세요.
   다른 탭에 가 있어도 신호를 보내고, 로그인이 이 탭에 따로 저장된 게임(Isleport)이나 만료된 로그인은 로그인 창구(FFAuthClient)에서 새 정보를 받아 써요. */
(function(){
'use strict';
if(window.FFPresence) return;
var URL_='https://kebsbuvuutilitwlvxzv.supabase.co', KEY='', SKEY='sb-kebsbuvuutilitwlvxzv-auth-token';
KEY='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf';
/* which game is this page? only the game files themselves, not the game sites */
function which(){
  var p=decodeURIComponent(location.pathname||''), f=p.split('/').pop()||'';
  if(/\/stickseum\//i.test(p) && /^(Stickseum|ArenaClash|StickmanRumble)[^/]*\.html$/i.test(f)) return 'stickseum';
  if(/\/crownenvoy\//i.test(p) && /^CrownEnvoy[^/]*\.html$/i.test(f)) return 'crownenvoy';
  if(/\/beaconfall\//i.test(p) && /^(BEACONFALL|lobby)[^/]*\.html$/i.test(f)) return 'beaconfall';
  if(/\/isleport\//i.test(p) && /^IslandTrade[^/]*\.html$/i.test(f)) return 'isleport';
  if(/\/(prototypes\/dummyparty|dummyparty\/play)\//i.test(p)) return 'dummyparty';
  if(/\/(prototypes\/vowkeep|vowkeep\/play)\//i.test(p)) return 'vowkeep';
  if(/\/prototypes\/tumblecrown\//i.test(p)) return 'tumblecrown';
  if(/\/(prototypes\/gatecrash|gatecrash\/play)\//i.test(p)) return 'gatecrash';
  if(/\/prototypes\/kitchendefense\//i.test(p)) return 'kitchendefense';
  if(/^\/seumarena(\/|$)/i.test(p)) return 'seumarena';     /* SeumArena 는 games 폴더 밖(/seumarena/)에 있어요: 게임 화면과 사이트 모두 'SeumArena' 로 쳐요 */
  return null;
}
/* 게임이 아닌 곳은 '장소'로 따로 세요: hub(허브) / games(게임 사이트) / educations·tools(사이트) / edu_이름·tools_이름(그 프로그램) */
var HUBDIRS=/^\/(games\/)?(lounge|music|settings|community|wiki|oauth|patchnotes|profile|help)(\/|$)/i;
function clean(x){ return String(x||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,16); }
function siteOf(){
  var p=decodeURIComponent(location.pathname||''), m;
  if((m=p.match(/\/educations\/([^\/]+)\/?/))&&!/\.html?$/i.test(m[1])&&clean(m[1])) return 'edu_'+clean(m[1]);
  if(/^\/(games\/)?educations(\/|$)/i.test(p)||/\/educations\//i.test(p)) return 'educations';
  if((m=p.match(/\/tools\/([^\/]+)\/?/))&&!/\.html?$/i.test(m[1])&&clean(m[1])) return 'tools_'+clean(m[1]);
  if(/\/tools(\/|$)/i.test(p)) return 'tools';
  if(/^\/games(\/|$)/i.test(p)&&!HUBDIRS.test(p)) return 'games';
  return null;
}
function coarse(x){ return /^edu_/.test(x)?'educations':(/^tools_/.test(x)?'tools':x); }
var game=which(), site=game?null:siteOf(), place=game||site||'hub';
window.FFPresence={game:game};
/* 게임 화면이면 판 실시간 알림(ff-live.js)도 불러요: 「내 활동」을 켠 사람만 쓰고, 꺼져 있으면 아무것도 보내지 않아요 */
if(game&&!window.FFLive){ try{ var lv=document.createElement('script'); lv.src=(document.currentScript&&document.currentScript.src?document.currentScript.src.replace(/[^\/]*$/,''):'https://frenchfries777.com/games/')+'ff-live.js?v=20261208a'; lv.async=true; (document.head||document.documentElement).appendChild(lv); }catch(e){} }
if(!window.fetch) return;
/* 방 서버(ff-host)의 화면 없는 브라우저는 사람이 아니라서 접속 신호를 보내지 않아요 (주소의 dedicated=1, 자동화 브라우저 표시) */
if(/[?&]dedicated=1(&|$)/.test(location.search||'')||navigator.webdriver) return;
function okTok(raw){ try{ var s=JSON.parse(raw||'null'); if(s&&s.access_token&&(!s.expires_at||s.expires_at*1000>Date.now()+5000)) return s; }catch(e){} return null; }
/* 공용 로그인(localStorage)이 만료됐거나 비어 있어도, 이 탭의 게임이 따로 들고 있는 로그인(sessionStorage 의 sb-... 키, 예: Isleport)이 살아 있으면 그걸 써요 */
function token(){ var best=null; try{ best=okTok(localStorage.getItem(SKEY)); }catch(e){} try{ for(var i=0;i<sessionStorage.length;i++){ var k=sessionStorage.key(i); if(/^sb-/.test(k)){ var t=okTok(sessionStorage.getItem(k)); if(t&&(!best||(t.expires_at||0)>(best.expires_at||0))) best=t; } } }catch(e){} return best?best.access_token:null; }
/* 저장된 로그인이 만료됐으면, 이 페이지의 로그인 창구가 새로 받아 둔 것을 물어봐요 */
function freshToken(){
  var t=token(); if(t) return Promise.resolve(t);
  var c=window.FFAuthClient||window.sb; if(!c||!c.auth||!c.auth.getSession) return Promise.resolve(null);
  try{ return Promise.resolve(c.auth.getSession()).then(function(r){ var s=r&&r.data&&r.data.session; return s&&s.access_token||null; },function(){ return null; }); }catch(e){ return Promise.resolve(null); } }
function ck(){ var m=/(?:^|; )ff_gid=([0-9a-f-]{36})/.exec(document.cookie||''); return m?m[1]:null; }
function gid(){ var g=null; try{ g=localStorage.getItem('ff_gid'); }catch(e){} var c=ck();
  if(c&&/^[0-9a-f-]{36}$/.test(c)) g=c;      /* the .frenchfries777.com cookie is shared by every subdomain, so one browser is one visitor everywhere */
  if(!g||!/^[0-9a-f-]{36}$/.test(g)){ try{ g=(crypto.randomUUID&&crypto.randomUUID())||null; }catch(e){}
    if(!g){ g='xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){ var r=Math.random()*16|0; return (c==='x'?r:(r&3|8)).toString(16); }); } }
  try{ localStorage.setItem('ff_gid',g); }catch(e){}
  try{ if(/(^|\.)frenchfries777\.com$/.test(location.hostname)) document.cookie='ff_gid='+g+'; domain=.frenchfries777.com; path=/; max-age=31536000; SameSite=Lax; Secure'; }catch(e){}
  return g; }
function rpc(name,body,tok,keep){ return fetch(URL_+'/rest/v1/rpc/'+name,{method:'POST',keepalive:!!keep,headers:{'apikey':KEY,'Authorization':'Bearer '+(tok||KEY),'Content-Type':'application/json'},body:JSON.stringify(body||{})}).catch(function(){}); }
var last=0, wasGuest=false, busy=false, noSite=false;
function gameTab(){ try{ var v=(localStorage.getItem('ff_pg')||'').split('|'); return v[0]&&Date.now()-(+v[0])<100000; }catch(e){ return false; } }
function isBot(){ try{ if(navigator.webdriver) return true; }catch(e){} return /bot|crawl|spider|slurp|headless|lighthouse|pagespeed|preview|facebookexternalhit|embedly/i.test(navigator.userAgent||''); }
/* 로그인한 사람의 손님 신호(같은 브라우저 번호)는 지워서 한 사람이 두 명으로 세어지지 않게 해요 (supabase-presence-v7.sql 전에는 조용히 건너뜀) */
var guestCleared=false;
function clearGuest(t){ if(guestCleared) return; var g=null; try{ g=localStorage.getItem('ff_gid'); }catch(e){} if(!g) return; guestCleared=true; rpc('ff_guest_clear',{p_gid:g},t); }
function ping(force){
  if(busy||(!force&&Date.now()-last<40000)) return; busy=true;
  freshToken().then(function(t){
    last=Date.now();
    if(t){ wasGuest=false; clearGuest(t);
      if(game){ try{ localStorage.setItem('ff_pg',Date.now()+'|'+game); }catch(e){} return rpc('ff_ping',{p_game:game},t); }
      /* 같은 브라우저의 다른 탭에서 게임을 하는 중이면, 사이트 탭의 신호가 그 게임 표시를 덮어쓰지 않게 사이트 신호는 건너뛰어요 (허브 신호만) */
      if(site&&gameTab()) return rpc('ff_hub_ping',{},t);
      if(site&&!noSite) return rpc('ff_site_ping',{p_site:site},t).then(function(r){
        if(r&&r.status===404){ noSite=true; return rpc('ff_hub_ping',{},t); }                                /* supabase-presence-v5.sql 전이면 옛 방식(허브로 합산) */
        if(r&&!r.ok&&coarse(site)!==site) return rpc('ff_site_ping',{p_site:coarse(site)},t).then(function(r2){ if(r2&&r2.status===404){ noSite=true; return rpc('ff_hub_ping',{},t); } });   /* v7 전이면 프로그램 이름 대신 사이트로 */
        if(r&&!r.ok&&site==='games') return rpc('ff_hub_ping',{},t); });
      return rpc('ff_hub_ping',{},t); }
    wasGuest=true; if(isBot()) return;      /* automated browsers (search crawlers, tests) are not people: no guest signal */
    return rpc('ff_guest_ping',{p_gid:gid(),p_place:place});
  }).then(function(){ busy=false; try{ window.dispatchEvent(new Event('ffpresence')); }catch(e){} },function(){ busy=false; });
}
/* 창을 닫거나 다른 페이지로 가면 바로 접속 표시에서 빠져요 (로그인한 사람만) */
function leave(){ var t=token(); if(!t){ if(!isBot()){ last=0; rpc('ff_guest_leave',{p_gid:gid()},null,true); } return; } last=0; rpc('ff_leave_at',{p_place:game||'hub'},t,true); }   /* 떠나는 페이지의 신호만 지워요 (supabase-presence-v8.sql 전에는 조용히 건너뜀, 신호는 150초 뒤 저절로 사라져요) */
window.addEventListener('pagehide', leave);
setTimeout(ping, 1500);
setInterval(ping, 45000);
/* 같은 탭에서 방금 로그인했거나(손님이었다가) 다른 탭에서 로그인한 걸 빨리 알아채요 */
setInterval(function(){ if(wasGuest&&token()) ping(true); }, 5000);
window.addEventListener('storage', function(e){ if(e.key===SKEY) ping(true); });
document.addEventListener('visibilitychange', function(){ if(document.visibilityState==='visible') ping(); });
window.addEventListener('pageshow', function(e){ if(e.persisted) ping(true); });
window.addEventListener('focus', function(){ ping(); });
window.addEventListener('online', function(){ ping(true); });
})();
