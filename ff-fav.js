/* 즐겨찾기 별(☆)은 없앴어요. 예전 파일이 캐시에서 이 주소를 부르면 남아 있는 별 단추만 지우고 아무것도 하지 않아요. */
(function(){
  if(window.FFFav) return; window.FFFav=true;
  function run(){ [].forEach.call(document.querySelectorAll('.ffav'),function(b){ b.remove(); }); }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',run); else run();
})();
