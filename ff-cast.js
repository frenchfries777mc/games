/* ff-cast.js: 챗에서 "게임 화면 보내기"로 연 게임이 자기 화면(캔버스)을 챗 방에 보내요.
   주소에 ?cast=<챗 방 id> 가 있을 때만 동작해요 (ff-lang.js 가 그때만 불러와요). 영상은 PeerJS 로 브라우저끼리 직접 가고, 시작·종료 알림만 방 실시간 채널(share-<방 id>)로 가요. */
(function(){
var m=/[?&]cast=([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i.exec(location.search); if(!m||window.__ffCast) return; window.__ffCast=1;
var rid=m[1].toLowerCase(), CH=null, pe=null, stream=null, canvas=null, calls=[], me=null, pill=null, off=false, MAX=6;
function say(t,btn){ if(!pill){ pill=document.createElement('div'); pill.style.cssText='position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:2147483000;display:flex;gap:10px;align-items:center;padding:8px 12px;border-radius:12px;background:#171717;color:#ece6d8;border:1px solid #d9b45f;font:14px system-ui,sans-serif;box-shadow:0 6px 24px #0008;max-width:calc(100vw - 20px)'; (document.body||document.documentElement).appendChild(pill); }
  pill.textContent=''; var s=document.createElement('span'); s.textContent=t; pill.appendChild(s);
  if(btn){ var b=document.createElement('button'); b.type='button'; b.textContent=btn; b.style.cssText='background:#d9b45f;color:#1c1405;border:0;border-radius:8px;padding:6px 10px;font-weight:700'; b.onclick=stop; pill.appendChild(b); } }
function ls(src){ return new Promise(function(res,rej){ var s=document.createElement('script'); s.src=src; s.onload=res; s.onerror=rej; document.head.appendChild(s); }); }
function pick(){ var best=null,bs=0; [].forEach.call(document.querySelectorAll('canvas'),function(c){ var r=c.getBoundingClientRect(),cs=getComputedStyle(c); if(c.width<2||c.height<2||cs.display==='none'||cs.visibility==='hidden'||+cs.opacity===0) return; var sc=Math.round(r.width*r.height)*1e7+c.width*c.height; if(sc>=bs){ bs=sc; best=c; } }); return best; }   /* 화면에 크게 보이는 캔버스 중 실제 해상도가 큰 것(같으면 나중에 만든 것) */
function send(ev,pl){ try{ if(CH) CH.send({type:'broadcast',event:ev,payload:pl}); }catch(e){} }
function stop(){ if(off) return; off=true; send('stop',{u:me&&me.id}); try{ clearInterval(iv); }catch(e){} calls.forEach(function(c){ try{ c.close(); }catch(e){} }); try{ pe&&pe.destroy(); }catch(e){} try{ stream&&stream.getTracks().forEach(function(t){ t.stop(); }); }catch(e){} say('챗 화면 공유를 껐어요'); setTimeout(function(){ if(pill) pill.remove(); },3000); }
var iv=null;
function run(){
  if(!window.FFAuth){ return setTimeout(run,300); }
  FFAuth.ready.then(function(){
    me=FFAuth.user(); if(!me){ say('챗 화면 공유는 로그인해야 해요'); return; }
    say('게임 화면을 기다리는 중…');
    var tries=0, w=setInterval(function(){ canvas=pick(); if(canvas||++tries>120){ clearInterval(w); if(canvas) go(); else say('이 페이지에서 보낼 화면을 못 찾았어요'); } },1000);
  });
}
async function go(){
  try{ await (window.Peer?Promise.resolve():ls('https://cdn.jsdelivr.net/npm/peerjs@1.5.4/dist/peerjs.min.js')); }catch(e){ say('연결 도구를 못 불러왔어요'); return; }
  try{ stream=canvas.captureStream(30); }catch(e){ say('이 게임 화면은 보낼 수 없어요'); return; }
  setInterval(function(){ try{ var t=stream&&stream.getVideoTracks()[0]; if(t&&t.requestFrame) t.requestFrame(); }catch(e){} },250);   /* 가만히 있는 화면(메뉴 등)도 계속 보이게 */
  var sb=FFAuth.client(); pe=new Peer();
  var nick=''; try{ nick=FFAuth.nickname()||''; }catch(e){}
  var game=(window.FFPresence&&FFPresence.game)||''; var name=(nick||'친구')+(game?' ('+game+')':'');
  CH=sb.channel('share-'+rid,{config:{broadcast:{self:false}}}).on('broadcast',{event:'who'},function(){ if(pe&&pe.id&&!off) send('start',{u:me.id,n:name,p:pe.id,k:'game'}); }).subscribe();
  pe.on('open',function(id){ send('start',{u:me.id,n:name,p:id,k:'game'}); setTimeout(function(){ send('start',{u:me.id,n:name,p:id,k:'game'}); },2500); say('📡 챗 방에 게임 화면을 보내는 중','끄기'); });
  pe.on('connection',function(c){ c.on('open',function(){ calls=calls.filter(function(x){ return x.open; }); if(calls.length>=MAX){ try{ c.close(); }catch(e){} return; } try{ calls.push(pe.call(c.peer,stream)); }catch(e){} }); });
  pe.on('error',function(){ if(!pe.id){ say('연결 서버에 닿지 못했어요'); } });
  iv=setInterval(function(){ if(off) return; var c=pick(); if(!c||c===canvas) return; canvas=c; try{ stream=c.captureStream(30); var t=stream.getVideoTracks()[0]; calls.forEach(function(cl){ try{ var s=cl.peerConnection.getSenders().filter(function(x){ return x.track&&x.track.kind==='video'; })[0]; if(s) s.replaceTrack(t); }catch(e){} }); }catch(e){} },1500);
  addEventListener('pagehide',function(){ if(!off) send('stop',{u:me.id}); });
}
run();
})();
