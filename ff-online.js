/* "지금 N명 접속 중" 표시줄: 허브와 같은 모양을 Educations·Tools 같은 다른 사이트에서도 쓰려고 만든 공용 스크립트예요(보여 주기만 하고 접속 신호는 보내지 않아요).
   쓰는 법: 페이지에 <div class="onl" id="onlineBar"></div> 를 두고 ff-auth.js 다음에 이 파일을 불러오면 돼요. 게임 이름은 ff-lang.js 의 FF_REG 에서 가져와요. */
(function(){
'use strict';
var bar=document.getElementById('onlineBar'); if(!bar||!window.FFAuth) return;
if(!document.getElementById('ff-online-css')){
  var st=document.createElement('style'); st.id='ff-online-css';
  st.textContent='html #onlineBar{flex-wrap:nowrap;white-space:nowrap;overflow:hidden;max-width:100%;} .on-dot{flex:0 0 9px;} #onlineBar{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-top:18px;font-size:14.5px;color:var(--dim,#a39c8c);} #onlineBar:empty{display:none;} #onlineBar>b{color:var(--text,#ece6d8);}'
   +'.on-dot{width:9px;height:9px;border-radius:50%;background:#3fe0c5;box-shadow:0 0 0 0 rgba(63,224,197,.6);animation:onp 2s infinite;} @keyframes onp{70%{box-shadow:0 0 0 8px rgba(63,224,197,0);}100%{box-shadow:0 0 0 0 rgba(63,224,197,0);}} html[data-ff-theme=light] .on-dot{background:#333;}'
   +'.on-c{padding:3px 10px;border-radius:99px;border:1px solid var(--line,#2e2b25);background:var(--panel,#171717);} .on-c b{color:var(--text,#ece6d8);} .on-f{display:flex;flex-wrap:wrap;align-items:center;gap:6px;}'
   +'.on-p{display:inline-flex;align-items:baseline;gap:5px;padding:3px 10px;border-radius:99px;background:rgba(63,224,197,.1);border:1px solid rgba(63,224,197,.3);color:var(--text,#ece6d8);text-decoration:none;} .on-i{width:20px;height:20px;border-radius:50%;object-fit:cover;flex:none;align-self:center;} .on-p small{color:var(--dim,#a39c8c);font-size:11.5px;}';
  document.head.appendChild(st);
}
var names={}, sb=null, T=null;
var AV={}; async function loadAv(ids){ AV={}; if(!ids.length) return; try{ var r=await sb.from('ff_avatar').select('user_id,pick').in('user_id',ids); ((r&&!r.error&&r.data)||[]).forEach(function(x){ AV[x.user_id]=x.pick; }); }catch(e){} }

/* 표시줄 글자: 페이지 언어(ff-lang.js)를 따라요. 표에 없는 언어는 영어 */
var LT={ko:['지금 {0}명 접속 중','친구','허브','손님'],en:['{0} online now','Friends','Hub','Guests'],es:['{0} conectados ahora','Amigos','Portal','Invitados'],fr:['{0} en ligne','Amis','Portail','Invités'],de:['{0} jetzt online','Freunde','Hub','Gäste'],ja:['今{0}人がオンライン','フレンド','ハブ','ゲスト'],zh:['当前 {0} 人在线','好友','主页','游客'],pt:['{0} online agora','Amigos','Início','Visitantes'],ru:['Сейчас онлайн: {0}','Друзья','Хаб','Гости'],tr:['Şu an {0} çevrimiçi','Arkadaşlar','Merkez','Misafir'],it:['{0} online ora','Amici','Hub','Ospiti'],pl:['Teraz online: {0}','Znajomi','Hub','Goście'],ar:['{0} متصل الآن','الأصدقاء','المركز','ضيوف'],nw:['{0} telescreened now','Comrades','Hub','Guests'],gk:['{0} 선 위에 지금','친구들','바퀴통','손님들']};
function L(){ var l='ko'; try{ l=(window.FFLang&&FFLang.get())||(document.documentElement.lang||'ko'); }catch(e){} return LT[l]||LT.en; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
function gname(id){ var l=(window.FF_REG||[]).concat(window.FF_SITES||[]); for(var i=0;i<l.length;i++) if(l[i].id===id) return l[i].name; if(window.FF_PLACES&&FF_PLACES[id]) return FF_PLACES[id]; return id==='hub'?L()[2]:id; }
async function loadNames(ids){
  ids=ids.filter(function(id,i){ return id&&!names[id]&&ids.indexOf(id)===i; }); if(!ids.length) return;
  try{ var r=await sb.from('profiles').select('id,username,display_name').in('id',ids); ((r&&r.data)||[]).forEach(function(p){ names[p.id]=(p.display_name&&String(p.display_name).trim())||p.username||'???'; }); }catch(e){}
}
async function paint(){
  var r=await sb.rpc('ff_online'); if(r.error){ bar.innerHTML=''; return; }
  var c={}; (r.data||[]).forEach(function(x){ c[x.place]=x.people; });
  var html='<span class="on-dot"></span><b class="on-n" role="button" tabindex="0" style="cursor:pointer">'+esc(L()[0].replace('{0}',c.all||0))+'</b>';
  var order=['hub','games'].concat((window.FF_REG||[]).map(function(e){ return e.id; }).filter(function(id){ return id!=='hub'; }),(window.FF_SITES||[]).map(function(e){ return e.id; }));
  Object.keys(c).sort().forEach(function(g){ if(g!=='all'&&order.indexOf(g)<0) order.push(g); });
  order.filter(function(g){ return c[g]; }).map(function(g,i){ return [g,i]; }).sort(function(a,b){ return c[b[0]]-c[a[0]]||a[1]-b[1]; }).slice(0,2).forEach(function(e){ var g=e[0]; html+='<span class="on-c"><span>'+esc(gname(g))+'</span> <b>'+c[g]+'</b></span>'; });      /* 인원이 많은 위치 2곳만 */
  var u=FFAuth.user&&FFAuth.user();
  if(u){ var f=await sb.rpc('ff_online_friends'), rows=((f&&!f.error&&f.data)||[]).filter(function(x){ return !(FFAuth.isBlocked&&FFAuth.isBlocked(x.user_id)); });
    if(rows.length){ await loadNames(rows.map(function(x){ return x.user_id; })); await loadAv(rows.slice(0,3).map(function(x){ return x.user_id; }));
      html+='<span class="on-f"><span>'+esc(L()[1])+'</span> '+rows.slice(0,3).map(function(x){ return '<span class="on-p" title="'+esc((names[x.user_id]||'???')+' · '+gname(x.place))+'">'+'<img class="on-i" src="https://frenchfries777.com/games/avatars/'+encodeURIComponent(/^[a-z0-9_-]{2,30}$/.test(AV[x.user_id]||'')?AV[x.user_id]:'account')+(/^(stk|ce|bf|ip|dp|vk)_/.test(AV[x.user_id]||'')?'.png':'.svg')+'" alt="" width="20" height="20" onerror="this.style.display=\'none\'">'+'</span>'; }).join('')+(rows.length>3?'<span>+'+(rows.length-3)+'</span>':'')+'</span>'; } }
  if(who){ var w=await sb.rpc('ff_online_who'), wr=((w&&!w.error&&w.data)||[]).filter(function(x){ return !(FFAuth.isBlocked&&FFAuth.isBlocked(x.user_id)); });   // 접속자 수를 누르면 누가 있는지 창으로 보여줘요
    if(w&&!w.error&&who){ var gs=Math.max(0,(c.all||0)-((w.data||[]).length));
      onlPanel(esc(L()[0].replace('{0}',c.all||0)),wr.map(function(x){ return {uid:esc(x.user_id),name:esc(x.name||'???'),place:esc(gname(x.place))}; }),esc(L()[3]||'Guests'),gs); } }
  bar.innerHTML=html;
}
var who=false;
function onlClose(){ who=false; var o=document.getElementById('onlWho'); if(o&&o.parentNode) o.parentNode.removeChild(o); }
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
function tap(e){ if(e.type==='keydown'&&e.key==='Escape'&&who){ onlClose(); return; } var t=e.target&&e.target.closest&&e.target.closest('.on-n'); if(!t||(e.type==='keydown'&&e.key!=='Enter'&&e.key!==' ')) return; e.preventDefault(); who=!who; if(who) paint(); else onlClose(); }
bar.addEventListener('click',tap); bar.addEventListener('keydown',tap); document.addEventListener('keydown',tap);
function start(){ sb=FFAuth.client&&FFAuth.client(); if(!sb) return; paint(); setInterval(function(){ if(document.visibilityState==='visible') paint(); },20000);
  document.addEventListener('visibilitychange',function(){ if(document.visibilityState==='visible') paint(); });
  window.addEventListener('ffpresence',function(){ setTimeout(paint,600); }); setTimeout(paint,4000); }
Promise.resolve(FFAuth.ready).then(start,start);
})();
