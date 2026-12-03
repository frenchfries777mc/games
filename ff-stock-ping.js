/* Earn Hub Coin > 주식: 사이트에 머문 시간 (입력이 있을 때만, 1분마다, 하루 1시간까지는 서버가 정해요).
   ff-auth.js 가 로그인된 뒤 FFStockPing.start(sb) 로 켜요. 모든 사이트가 같은 파일을 써요. */
(function(){
  if(window.FFStockPing) return;
  function co(){
    var h=location.hostname||'', p=location.pathname||'/';
    var m=/^([a-z0-9-]+)\.frenchfries777\.com$/.exec(h);
    if(m){ var s=m[1]; if(s==='chat'||s==='patatas'||s==='dumbduck') return s; if(s==='taloric'||s==='trlc') return 'taloric';
      if(s==='games'||s==='educations'||s==='tools'||s==='prototypes') return s; return null; }
    p=p.replace(/^\/hub(?=\/)/,'');
    var q=/^\/(games|educations|tools|prototypes)(\/|$)/.exec(p); if(q) return q[1];
    if(/^\/taloric(\/|$)/.test(p)) return 'taloric';
    return null;
  }
  var last=0, sb=null, timer=null;
  function mark(){ last=Date.now(); }
  ['pointerdown','keydown','wheel','touchstart','mousemove'].forEach(function(e){ addEventListener(e,mark,{passive:true,capture:true}); });
  function tick(){
    if(!sb||document.hidden||!(window.FFAuth&&FFAuth.user&&FFAuth.user())) return;
    var id=co(); if(!id) return;
    if(Date.now()-last>45000) return;          /* 최근 45초 안에 입력이 없으면 안 세요 */
    try{ sb.rpc('ff_stock_ping',{p_co:id,p_secs:60}).then(function(){},function(){}); }catch(e){}
  }
  window.FFStockPing={ start:function(client){ sb=client; if(!timer) timer=setInterval(tick,60000); } };
})();
