
(function(){
  'use strict';
  const spots=document.getElementById('spots');
  const existingGpsButton=document.getElementById('findNearby');
  if(!spots||!existingGpsButton)return;
  const storageKey='oshimichi-step03-gps-intro-shown-session-v1';
  let shownThisPage=false;
  try{shownThisPage=sessionStorage.getItem(storageKey)==='1'}catch(_error){}
  let overlay=null,previousFocus=null;
  const translations={
    ko:{title:'내 주변 최애의 성지를 찾아볼까요? ♡',desc:'현재 위치를 이용하면 가까운 성지부터 확인할 수 있어요.',start:'내 위치로 성지 찾기',skip:'지금은 건너뛰기',note:'위치 정보는 주변 성지를 찾는 데 사용돼요.',close:'닫기'},
    ja:{title:'近くにある推しの聖地を探してみませんか？♡',desc:'現在地を利用すると、近くの聖地からチェックできます。',start:'現在地から聖地を探す',skip:'今はスキップする',note:'位置情報は近くの聖地を探すために利用します。',close:'閉じる'}
  };
  function tr(){return translations[document.documentElement.lang==='ko'?'ko':'ja']}
  function updateLanguage(){
    if(!overlay)return;
    const t=tr();
    for(const key of ['title','desc','start','skip','note']){
      const el=overlay.querySelector('[data-oshi-gps-text="'+key+'"]');
      if(el)el.textContent=t[key];
    }
    overlay.querySelector('.oshi-gps-intro-dismiss').setAttribute('aria-label',t.close);
  }
  function close(){
    if(!overlay)return;
    const node=overlay;overlay=null;
    node.remove();
    document.removeEventListener('keydown',onKeydown,true);
    if(previousFocus&&previousFocus.isConnected)previousFocus.focus({preventScroll:true});
    previousFocus=null;
  }
  function onKeydown(event){
    if(!overlay)return;
    if(event.key==='Escape'){event.preventDefault();close();return}
    if(event.key==='Tab'){
      const buttons=Array.from(overlay.querySelectorAll('button:not([disabled])'));
      if(!buttons.length)return;
      const first=buttons[0],last=buttons[buttons.length-1];
      if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus()}
      else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus()}
    }
  }
  function show(){
    if(shownThisPage||overlay||window.OSHI_GPS_VERIFIED===true)return;
    shownThisPage=true;
    try{sessionStorage.setItem(storageKey,'1')}catch(_error){}
    previousFocus=document.activeElement;
    overlay=document.createElement('div');
    overlay.className='oshi-gps-intro-overlay';
    overlay.innerHTML=`<section class="oshi-gps-intro-card" role="dialog" aria-modal="true" aria-labelledby="oshi-gps-intro-title" aria-describedby="oshi-gps-intro-desc">
      <button class="oshi-gps-intro-dismiss" type="button" aria-label="닫기">×</button>
      <div class="oshi-gps-intro-pin" aria-hidden="true"><svg width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.7"/></svg></div>
      <h2 id="oshi-gps-intro-title" data-oshi-gps-text="title"></h2>
      <p class="oshi-gps-intro-desc" id="oshi-gps-intro-desc" data-oshi-gps-text="desc"></p>
      <div class="oshi-gps-intro-actions"><button class="oshi-gps-intro-start" type="button" data-oshi-gps-text="start"></button><button class="oshi-gps-intro-skip" type="button" data-oshi-gps-text="skip"></button></div>
      <p class="oshi-gps-intro-note" data-oshi-gps-text="note"></p>
    </section>`;
    document.body.appendChild(overlay);
    updateLanguage();
    overlay.querySelector('.oshi-gps-intro-dismiss').addEventListener('click',close);
    overlay.querySelector('.oshi-gps-intro-skip').addEventListener('click',close);
    overlay.querySelector('.oshi-gps-intro-start').addEventListener('click',()=>{
      close();
      if(window.OSHI_GPS_VERIFIED!==true)existingGpsButton.click();
    });
    overlay.addEventListener('click',event=>{if(event.target===overlay)close()});
    document.addEventListener('keydown',onKeydown,true);
    overlay.querySelector('.oshi-gps-intro-start').focus({preventScroll:true});
  }
  function checkEntry(){
    if(spots.classList.contains('active')&&!spots.hidden&&spots.getAttribute('aria-hidden')!=='true')show();
  }
  // Only the STEP 03 visibility transition triggers the introduction.
  const observer=new MutationObserver(checkEntry);
  observer.observe(spots,{attributes:true,attributeFilter:['class','hidden','aria-hidden']});
  // Covers a page restored directly into STEP 03 without requiring another navigation.
  checkEntry();
  document.getElementById('langSwitch')?.addEventListener('click',()=>{if(overlay)queueMicrotask(updateLanguage)});
})();
