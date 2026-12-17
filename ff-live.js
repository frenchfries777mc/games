/* SPDX-License-Identifier: CC-BY-NC-ND-4.0
   © 2026 Frenchfries777. CC BY-NC-ND 4.0 (https://creativecommons.org/licenses/by-nc-nd/4.0/)
   판 실시간 알림(FFLive): 내가 하는 판의 지금 상태와 장면(킬, 죽음, 웨이브 같은 것)을 내 Taloric(taloric.frenchfries777.com)에게 알려 줘요.
   - 기본은 꺼짐이에요. Taloric 설정의 「내 활동」을 켰거나, 지금 Taloric 에서 「게임 곁에 두기」를 켜 둔 사람만 보내요(DB 함수 taloric_live_ok 로 묻고, taloric_live_push 가 서버에서 한 번 더 확인해요). 꺼져 있으면 이 파일은 아무것도 보내지 않고 게임 상태를 읽지도 않아요.
   - 로그인했을 때만, 내 계정 것만 보내요. 사진이나 화면은 보내지 않고 숫자와 짧은 글만 보내요(상태는 40개까지, 이름은 한글·영문·숫자 16자, 글은 24자).
   - 게임은 판마다 FFLive.watch({game, read}) 를 한 번 불러 두면 돼요. read() 는 1초마다 불리고 아래 모양을 돌려줘요(판이 아니면 null):
       { state:{킬:3, 체력:'80%'}, ev:{kill:3, death:1, wave:4}, label:{wave:'웨이브'}, over:null|'win'|'lose'|'end' }
     ev 의 숫자가 늘 때마다 장면 하나(예: 「킬 3」)가 생기고, over 가 오면 그 판이 끝나요. 판이 아닐 때(null)에서 판으로 바뀌면 새 판이에요.
   - ff-presence.js 가 게임 화면이면 이 파일을 불러와요. 게임 쪽 코드는 FFLive 가 없어도 죽지 않게 써요(window.FFLive && ...). */
(function(){
'use strict';
if(window.FFLive) return;
var URL_='https://kebsbuvuutilitwlvxzv.supabase.co', KEY='sb_publishable_4Egu0zm3p6cxWGvP_-GlIw_mlCpO1Nf', SKEY='sb-kebsbuvuutilitwlvxzv-auth-token';
var KINDS={start:1,kill:1,death:1,round:1,wave:1,level:1,win:1,lose:1,end:1,note:1};
var DEF_LABEL={kill:'킬',death:'죽음',round:'라운드',wave:'웨이브',level:'레벨',win:'승리',lose:'패배',end:'끝',start:'시작',note:'메모'};
var ST={on:null, onAt:0, game:'', sess:'', started:false, q:[], state:null, stateAt:0, lastSent:0, bad:0, pause:0, watchTimer:0, prevEv:null, active:false, sending:false};

function okTok(raw){ try{ var s=JSON.parse(raw||'null'); if(s&&s.access_token&&(!s.expires_at||s.expires_at*1000>Date.now()+5000)) return s.access_token; }catch(e){} return null; }
function token(){
  var t=null; try{ t=okTok(localStorage.getItem(SKEY)); }catch(e){}
  if(t) return Promise.resolve(t);
  try{ for(var i=0;i<sessionStorage.length;i++){ var k=sessionStorage.key(i); if(/^sb-/.test(k)){ t=okTok(sessionStorage.getItem(k)); if(t) return Promise.resolve(t); } } }catch(e){}
  var c=window.FFAuthClient||window.sb; if(!c||!c.auth||!c.auth.getSession) return Promise.resolve(null);
  try{ return Promise.resolve(c.auth.getSession()).then(function(r){ var s=r&&r.data&&r.data.session; return s&&s.access_token||null; },function(){ return null; }); }catch(e){ return Promise.resolve(null); }
}
function rpc(name,body,keep){
  return token().then(function(t){
    if(!t) return {ok:false,data:null,noauth:true};
    return fetch(URL_+'/rest/v1/rpc/'+name,{method:'POST',keepalive:!!keep,headers:{apikey:KEY,Authorization:'Bearer '+t,'Content-Type':'application/json'},body:JSON.stringify(body||{})})
      .then(function(r){ return r.json().catch(function(){ return null; }).then(function(j){ return {ok:r.ok,status:r.status,data:j}; }); },function(){ return {ok:false,net:true,data:null}; });
  });
}
/* 켜 둔 사람인지: 5분에 한 번만 서버에 물어요(켜기 전에 열어 둔 게임도 5분 안에 알아채요) */
function enabled(force){
  var now=Date.now();
  if(!force&&ST.on!==null&&now-ST.onAt<5*60*1000) return Promise.resolve(ST.on);
  /* 「내 활동」이 켜져 있거나 게임 곁이 켜져 있으면 true(taloric_live_ok). 서버에 아직 없으면 예전 방식(taloric_activity_get)으로 물어요. 꺼져 있는 동안은 30초마다 다시 물어서, 게임 곁을 켜면 바로 알아채요 */
  function fin(r){
    if(r.noauth){ ST.on=false; ST.onAt=now-(5*60*1000-25000); return false; }
    if(r.ok){ ST.on=r.data===true; ST.onAt=ST.on?now:now-(5*60*1000-25000); } else if(ST.on===null){ ST.on=false; ST.onAt=now-4*60*1000; }
    return ST.on;
  }
  return rpc('taloric_live_ok',{}).then(function(r){
    if(r.ok||r.noauth) return fin(r);
    return rpc('taloric_activity_get',{}).then(fin);
  });
}
function rid(){ var s='', a='abcdefghijklmnopqrstuvwxyz0123456789'; for(var i=0;i<8;i++) s+=a.charAt(Math.floor(Math.random()*a.length)); return s; }
function cleanName(g){ return String(g||'').toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,24); }

function begin(game){
  ST.game=cleanName(game||ST.game); ST.sess=rid(); ST.started=true; ST.q=[]; ST.state=null; ST.stateAt=0;
  ST.q.push({kind:'start',label:'시작'});
}
function event(kind,label,data){
  if(!ST.started||!KINDS[kind]) return;
  if(ST.q.length>40) ST.q.shift();
  ST.q.push({kind:kind,label:String(label||DEF_LABEL[kind]||'').slice(0,24),data:data&&typeof data==='object'?data:undefined});
}
function state(obj){ if(ST.started&&obj&&typeof obj==='object') ST.state=obj; }
function end(kind,label){ if(!ST.started) return; event(kind&&(kind==='win'||kind==='lose')?kind:'end',label); if(kind==='win'||kind==='lose') ST.q.push({kind:'end',label:'끝'}); ST.ending=true; pump(true); }

/* 한 번에 하나씩 보낸다(서버는 장면을 1초에 하나, 상태를 2초에 한 번만 받아요) */
function pump(final){
  if(ST.sending||!ST.started||ST.pause>Date.now()) return;
  var now=Date.now(), ev=ST.q.length?ST.q[0]:null, st=null;
  if(ST.state&&now-ST.stateAt>=2500) st=ST.state;
  var term=ev&&(ev.kind==='end'||ev.kind==='win'||ev.kind==='lose');
  if(ev&&!term&&now-ST.lastSent<1100) ev=null;   // 서버는 장면을 1초에 하나만 받아요(끝·승·패만 예외)
  if(!ev&&!st) { if(ST.ending&&!ST.q.length){ ST.started=false; ST.ending=false; } return; }
  ST.sending=true;
  var body={p_game:ST.game,p_session:ST.sess,p_state:st||null,p_event:ev?{kind:ev.kind,label:ev.label,data:ev.data}:null};
  if(st) ST.stateAt=now;
  rpc('taloric_live_push',body,!!final).then(function(r){
    ST.sending=false; ST.lastSent=Date.now();
    if(r.ok&&r.data===true){ ST.bad=0; if(ev) ST.q.shift(); }
    else if(r.ok&&r.data===false){ ST.bad++; if(ev) ST.q.shift(); if(ST.bad>=3){ ST.pause=Date.now()+60000; ST.bad=0; ST.on=null; } }   // 꺼졌거나 이미 끝난 판: 잠깐 쉬고 다시 물어요
    else { ST.bad++; if(ST.bad>=4){ ST.pause=Date.now()+60000; ST.bad=0; if(ev) ST.q.shift(); } }
    if(ST.ending&&!ST.q.length){ ST.started=false; ST.ending=false; }
    else if(ST.q.length) setTimeout(pump,1150);
  });
}

/* 게임이 부르는 입구: 1초마다 read() 를 읽어 판 시작·끝과 장면을 알아내요 */
function watch(cfg){
  if(!cfg||typeof cfg.read!=='function') return;
  var game=cleanName(cfg.game), prev=null, active=false, done=false;
  function tick(){
    var cur=null; try{ cur=cfg.read(); }catch(e){ cur=null; }
    if(!cur||typeof cur!=='object'){ if(active){ active=false; if(ST.started) end('end'); } prev=null; done=false; return; }
    if(done){ if(!cur.over) done=false; else return; }   // 끝난 판은 다음 판이 시작될 때까지 다시 세지 않아요
    if(!active){ active=true; prev=null; begin(game); }
    var ev=cur.ev||{}, lab=cur.label||{};
    if(prev) Object.keys(ev).forEach(function(k){ var a=Number(ev[k]), b=Number(prev[k]); if(KINDS[k]&&isFinite(a)&&isFinite(b)&&a>b) event(k,(lab[k]||DEF_LABEL[k])+' '+a); });
    prev={}; Object.keys(ev).forEach(function(k){ prev[k]=ev[k]; });
    if(cur.state) state(cur.state);
    if(cur.over){ active=false; done=true; end(cur.over==='win'||cur.over==='lose'?cur.over:'end', cur.overLabel); prev=null; return; }
    pump();
  }
  function loop(){
    enabled().then(function(on){
      if(!on){ ST.watchTimer=setTimeout(loop,30000); return; }   // 꺼져 있으면 게임 상태를 읽지도 않고 30초 뒤에 다시 확인해요
      tick(); ST.watchTimer=setTimeout(loop,1000);
    });
  }
  if(ST.watchTimer) return;
  loop();
}
window.addEventListener('pagehide',function(){ if(ST.started&&ST.on) end('end'); });
window.FFLive={watch:watch,begin:begin,event:event,state:state,end:end,_st:ST,_enabled:enabled};
})();
