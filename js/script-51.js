
(()=>{'use strict';
 const list=document.getElementById('spotList');if(!list)return;
 const ja=()=>document.documentElement.lang==='ja';
 const msg=(ko,jp)=>ja()?jp:ko;
 const findPlace=id=>typeof demoPlaces!=='undefined'?demoPlaces.find(p=>p.id===id):null;
 let queued=false;
 function openCardDetail(card){
  if(!card||card.classList.contains('oshi-v8-locked')||window.OSHI_V8_IS_LOCKED?.(card.dataset.oshiSpotId))return;
  // Reuse the original bound detail button before any fallback to the original opener.
  const detail=card.querySelector('.oshi-v7-detail-action');
  if(detail){detail.click();return}
  const place=findPlace(card.dataset.oshiSpotId);
  if(place)window.OSHI_STEP03_OPEN_DETAIL?.(place);
 }
 function decorate(){queued=false;
  for(const card of list.querySelectorAll('.spot-card')){
   if(card.classList.contains('oshi-v8-locked')||card.dataset.oshiV8Locked==='1')continue;
   const actions=card.querySelector('.spot-actions'),save=card.querySelector('.save-spot');
   if(!actions||!save)continue;
   const detail=card.querySelector('.oshi-v7-detail-action')||Array.from(actions.querySelectorAll('button')).find(x=>/상세|詳細/.test(x.textContent)&&!x.classList.contains('save-spot'));
   if(detail){detail.classList.add('oshi-v7-detail-action');const label=msg('장소 상세정보 보기 ↗','スポットの詳細を見る ↗');if(detail.textContent!==label)detail.textContent=label;detail.style.width='';detail.style.minHeight=''}
   // Move the real existing action; no duplicate save button or click handler.
   if(save.parentElement!==actions)actions.prepend(save);
   if(actions.firstElementChild!==save)actions.prepend(save);
   const mapBtn=actions.querySelector('.locate-spot');
   if(mapBtn){const label=msg('지도에서 보기','地図で見る');if(mapBtn.textContent!==label)mapBtn.textContent=label;}
   if(detail&&detail.parentElement!==actions)actions.append(detail);
   const title=card.querySelector('.spot-title');
   if(title){
    if(!title.querySelector('.oshi-step03-title-arrow')){
     const arrow=document.createElement('span');arrow.className='oshi-step03-title-arrow';arrow.setAttribute('aria-hidden','true');arrow.textContent='↗';title.appendChild(arrow);
    }
    title.classList.add('oshi-step03-tappable');title.setAttribute('role','button');title.setAttribute('tabindex','0');
    title.setAttribute('aria-label',msg('장소 상세정보 보기: ','スポットの詳細を見る：')+(title.firstChild?.textContent?.trim()||''));
   }
   for(const selector of ['.oshi-area-above-title','.oshi-relation-first','.spot-meta','.spot-address','.oshi-source-status']){
    const el=card.querySelector(selector);if(el)el.classList.add('oshi-step03-tappable');
   }
   let hint=card.querySelector('.oshi-step03-detail-hint');
   if(!hint){hint=document.createElement('p');hint.className='oshi-step03-detail-hint';actions.insertAdjacentElement('afterend',hint)}
   // Only available information is promised, not unverified stories.
   const hintText=msg('✦ 방문 관련 정보 · 사진 · 이용 안내 확인','✦ 訪問関連情報・写真・利用案内をチェック');
   if(hint.textContent!==hintText)hint.textContent=hintText;
   card.classList.add('oshi-step03-card-reworked');
   const headers=card.querySelectorAll('.oshi-v83-card-head');headers.forEach((head,i)=>{if(i>0&&!head.querySelector('button'))head.remove()});
  }
  const desc=document.querySelector('#spotMapDesc,#spotDesc');
  if(desc){const copy=msg('마음에 드는 성지를 눌러 최애의 방문 스토리와 사진을 확인하고, 가고 싶은 장소를 코스에 담아 보세요. ♡','気になる聖地をタップして、推しの訪問エピソードや写真をチェック。行きたいスポットをコースに追加しましょう。♡');if(desc.textContent!==copy)desc.textContent=copy}
 }
 function schedule(){if(queued)return;queued=true;requestAnimationFrame(decorate)}
 // Card taps don't leak into native coupon/map/save controls or source links.
 list.addEventListener('click',event=>{
  if(event.target.closest('button,a,input,select,textarea,[role="link"],.oshi-v6-coupon'))return;
  const card=event.target.closest('.spot-card');
  if(!card||card.classList.contains('oshi-v8-locked'))return;
  // The original title already has its own detail opener: avoid opening it twice.
  if(event.target.closest('.spot-title'))return;
  // Any non-interactive card content (including padding) leads to the existing detail view.
  openCardDetail(card);
 });
 list.addEventListener('keydown',event=>{
  if(event.key!=='Enter'&&event.key!==' ')return;
  const title=event.target.closest('.spot-title[role="button"]');if(!title)return;
  event.preventDefault();openCardDetail(title.closest('.spot-card'));
 });
 new MutationObserver(ms=>{
  if(ms.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.matches?.('.spot-card,.save-spot,.oshi-v7-detail-action')||n.querySelector?.('.spot-card,.save-spot,.oshi-v7-detail-action')))))schedule();
 }).observe(list,{childList:true,subtree:true});
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(schedule,130));
 schedule();
})();
