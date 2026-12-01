
(function(){'use strict';
 const $=id=>document.getElementById(id);
 const translations={
  ja:{back:'戻る',mainNext:'今日のコースを作る →',favorites:'わたしのお気に入り',course:'聖地巡礼コースを作成',courseSub:'お気に入りから今日行く場所を選び、訪問順を作ろう。',favCaption:'保存したスポットを管理できます。旅のコース作成とは別の画面です。',archive:'保存したコース',saved:'マイコース'},
  ko:{back:'돌아가기',mainNext:'오늘의 코스 만들기 →',favorites:'코스에 담은 장소',course:'성지순례 코스 만들기',courseSub:'코스에 담은 장소에서 오늘 방문할 장소를 선택하고 코스를 만들어 보세요.',favCaption:'저장한 장소를 관리하는 독립 화면입니다. 코스 만들기는 이전 화면에서 이어갈 수 있어요.',archive:'저장한 코스',saved:'나의 코스'}
 };
 const steps={selection:1,members:2,spots:3,course:4};
 let favoriteOrigin='spots', lastPage='home', savedY={}, navigating=false;
 const visible=()=> $('oshiStep06')?.classList.contains('active') ? 'oshiStep06' : (['course','favorites','spots','members','selection'].find(x=>$(x)?.classList.contains('active'))||'home');
 const isJa=()=>document.documentElement.lang==='ja';
 function localize(){
  const t=translations[isJa()?'ja':'ko'];
  for(const [id,n] of Object.entries(steps)){
   const e=$(id);if(!e)continue;
   const progress=e.querySelector('.flow-progress,.selection-index');
   if(progress){const desc={selection:'',members:'',spots:' · MAP',course:' · TODAY’S COURSE'}[id];progress.textContent=String(n).padStart(2,'0')+' / 04'+desc;}
   const eyebrow=e.querySelector('.flow-eyebrow,.member-header .step,.selection .step');
   if(eyebrow&&id==='course')eyebrow.textContent='✦ STEP 04 · TODAY’S COURSE';
  }
  const f=$('favorites');if(f){const e=f.querySelector('.flow-eyebrow');if(e)e.textContent='♡ MY FAVORITES';const p=f.querySelector('.flow-sub');if(p)p.textContent=t.favCaption;}
  const c=$('course');if(c){const d=c.querySelector('.flow-sub');if(d)d.textContent=t.courseSub;}
  const next=$('oshiMapNextCourse');if(next)next.textContent=t.mainNext;
  const top=$('navFavorites');if(top){const label=top.querySelector('.oshi-quick-text');if(label)label.textContent=t.favorites;top.setAttribute('aria-label',t.favorites);}
  for(const id of ['favorites','course','spots','members','selection']){$(id)?.querySelectorAll('.flow-back,[id="back"],[id="memberBack"]').forEach(b=>{const target=b.querySelector('[data-x="back"]');if(target)target.textContent=t.back;else if(b.id==='back'||b.id==='memberBack')b.textContent='← '+t.back})}
  const step06=$('oshiStep06');if(step06){const pr=step06.querySelector('.flow-progress');if(pr)pr.textContent='MY OSHI ROUTE';const eye=step06.querySelector('.step06-kicker');if(eye)eye.textContent='✦ '+t.archive;}
 }
 // Navigation is wrapped, not the original location/data/spot renderers.
 if(typeof showPage!=='function')return;
 const originalShowPage=showPage;
 showPage=function(destination){
  const from=visible();
  if(from==='favorites'&&destination!=='favorites')savedY.favorites=window.scrollY;
  else if(from!=='oshiStep06')savedY[from]=window.scrollY;
  if(destination==='favorites'&&from!=='favorites')favoriteOrigin=from==='home'?'home':from;
  lastPage=from;
  const resultNode=$('courseResult');
  const preserved=destination==='course'&&resultNode&&resultNode.querySelector('.oshi-improved-course,.course-list')?Array.from(resultNode.childNodes):null;
  const out=originalShowPage.apply(this,arguments);
  if(preserved&&resultNode&&!resultNode.querySelector('.oshi-improved-course,.course-list'))resultNode.replaceChildren(...preserved);
  localize();
  const to=$(destination);
  if(to&&to.classList.contains('active')){
   to.classList.remove('oshi-step-enter');void to.offsetWidth;to.classList.add('oshi-step-enter');
  }
  if(destination===favoriteOrigin&&from==='favorites'&&Number.isFinite(savedY[destination])){
   requestAnimationFrame(()=>window.scrollTo(0,savedY[destination]));
  }
  return out;
 };
 function goBack(){
  const from=visible();
  if(from==='favorites')return showPage(favoriteOrigin==='favorites'?'spots':favoriteOrigin);
  const dest={course:'spots',spots:'members',members:'selection',selection:'home'}[from];
  if(dest)return showPage(dest);
  if(from==='oshiStep06'){$('step06Back')?.click();}
 }
 // All visible back controls and swipe call the same action. Keep STEP 06's library/detail behavior.
 document.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  const id=target.id;const isBack=id==='back'||id==='memberBack'||(target.classList.contains('flow-back')&&id!=='step06Back');
  if(isBack){e.preventDefault();e.stopImmediatePropagation();goBack();return;}
  if(id==='navFavorites'||(target.dataset.go==='favorites')){
   e.preventDefault();e.stopImmediatePropagation();showPage('favorites');return;
  }
  if(id==='oshiMapNextCourse'){
   e.preventDefault();e.stopImmediatePropagation();showPage('course');return;
  }
 },true);
 // STEP 03 next moves to the course; the independent favorites manager remains available in header.
 const step03Action=$('spots')?.querySelector('.flow-actionbar button[data-go="favorites"]');
 if(step03Action){step03Action.dataset.go='course';step03Action.id='oshiMapNextCourse';step03Action.removeAttribute('data-x');}
 // The former favorite step is never a numbered waypoint, but its existing buttons remain functional.
 const fc=$('course')?.querySelector('.flow-back');if(fc)fc.dataset.go='spots';
 const favBack=$('favorites')?.querySelector('.flow-back');if(favBack)favBack.removeAttribute('data-go');
 // Retain the original language switch and refresh only our own labels afterward.
 const lang=$('langSwitch');lang?.addEventListener('click',()=>queueMicrotask(localize));
 if(typeof translate==='function'){
  const oldTranslate=translate;
  translate=function(){const result=oldTranslate.apply(this,arguments);localize();return result;};
 }
 // Left-edge intentional swipe only; avoid map gestures, horizontal carousels, controls and dialogs.
 let tracking=null;
 const excluded='button,a,input,select,textarea,label,[role="dialog"],.leaflet-container,.map-box,.course-route-map,.oshi-mini-map,.oshi-detail-overlay,.detail-overlay,.carousel,[class*="carousel"],[class*="slider"],[class*="swiper"],[contenteditable="true"]';
 document.addEventListener('touchstart',e=>{
  tracking=null;
  if(e.touches.length!==1||!window.matchMedia('(max-width: 900px)').matches)return;
  if(!['selection','members','spots','favorites','course'].includes(visible()))return;
  if(e.target.closest(excluded))return;
  const touch=e.touches[0];if(touch.clientX>48)return;
  tracking={x:touch.clientX,y:touch.clientY,t:Date.now(),page:visible()};
 },{passive:true});
 document.addEventListener('touchend',e=>{
  if(!tracking||e.changedTouches.length!==1)return;
  const start=tracking;tracking=null;
  if(visible()!==start.page)return;
  const touch=e.changedTouches[0],dx=touch.clientX-start.x,dy=touch.clientY-start.y;
  if(dx>=100&&Math.abs(dy)<=55&&dx>Math.abs(dy)*1.7&&Date.now()-start.t<1100){
   if(document.querySelector('.detail-overlay,[role="dialog"][aria-modal="true"]'))return;
   goBack();
  }
 },{passive:true});
 document.addEventListener('touchcancel',()=>{tracking=null},{passive:true});
 localize();
})();
