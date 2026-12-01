
/* Phase 8: demonstration-only premium SPOT visibility. Original inlined records and storage stay intact. */
(()=>{'use strict';
 const IDS=new Set(['tw_yangjae','tw_changsin','skz_021','skz_020','svt_001','svt_007','ive_005']);
 const KEY='oshi-premium-demo-v1';
 const ja=()=>document.documentElement.lang!=='ko';
 const t=(ko,jp)=>ja()?jp:ko;
 const list=typeof demoPlaces!=='undefined'&&Array.isArray(demoPlaces)?demoPlaces:[];
 const originals=new Map();for(const p of list){if(IDS.has(p.id))originals.set(p.id,{...p})}
 function hasPass(){try{const d=JSON.parse(localStorage.getItem(KEY)||'null');return !!(d&&Number(d.expiry)>Date.now())}catch(e){return false}}
 function locked(id){return IDS.has(id)&&!hasPass()}
 function generic(){return t('프리미엄 전용 장소','プレミアム限定スポット')}
 function maskRecord(p,original){
  // Preserve solely non-identifying grouping metadata and original stable ID.
  const data={id:original.id,group:original.group,member:original.member,members:original.members,category:'spot',type:'spot',ko:generic(),ja:generic(),nameKo:generic(),nameJa:generic(),areaKo:'PREMIUM',areaJa:'PREMIUM',address:'',addressKo:'',addressJa:'',descriptionKo:'',descriptionJa:'',lat:undefined,lng:undefined,source:null,sourceConfirmed:false,verified:false};
  for(const key of Object.keys(p))delete p[key];Object.assign(p,data);
 }
 let lastPremium=null;
 function refreshViews(){
  try{if(typeof renderSpots==='function'&&document.getElementById('spotList'))renderSpots()}catch(e){console.warn('OSHIMICHI refresh spots',e)}
  try{if(typeof renderFavorites==='function'&&document.getElementById('favoriteList'))renderFavorites()}catch(e){}
  try{if(typeof renderCourseChoices==='function'&&document.getElementById('courseSelectList'))renderCourseChoices()}catch(e){}
  try{window.OSHI_V6_REFRESH?.()}catch(e){}
  setTimeout(decorate,0);
 }
 // Explicit one-way sync per entitlement change; preserve all existing selection/storage keys.
 function apply(first=false){
  const pass=hasPass();lastPremium=pass;
  for(const p of list){const original=originals.get(p.id);if(!original)continue;for(const key of Object.keys(p))delete p[key];Object.assign(p,original);if(!pass)maskRecord(p,original)}
  if(!first)refreshViews();else queueMicrotask(decorate);
 }
 function plan(){document.getElementById('oshiViewPlans')?.click()}
 function makeLockedCard(card,p){
  if(!card||card.dataset.oshiV8Locked==='1')return;
  card.dataset.oshiV8Locked='1';card.classList.add('oshi-v8-locked');
  card.replaceChildren();
  const head=document.createElement('div');head.className='spot-kicker';head.textContent=p.group+' · PREMIUM';
  const art=document.createElement('div');art.className='oshi-v8-lock-art';const icon=document.createElement('span');icon.textContent='♛ 🔒';const secret=document.createElement('strong');secret.textContent='SECRET SPOT';art.append(icon,secret);
  const label=document.createElement('div');label.className='oshi-v8-lock-note';label.textContent=t('최애의 특별한 성지 · 프리미엄 전용 장소입니다','推しの特別な聖地 · プレミアム限定のスポットです');
  const btn=document.createElement('button');btn.type='button';btn.className='oshi-v8-lock-cta';btn.textContent=t('프리미엄으로 확인하기','プレミアムで見る');btn.addEventListener('click',plan);
  card.append(head,art,label,btn);
 }
 function decorate(){
  const root=document.getElementById('spotList');if(!root)return;
  for(const card of root.querySelectorAll('.spot-card')){
   const id=card.dataset.oshiSpotId;const p=list.find(x=>x.id===id);
   if(!p||!IDS.has(id))continue;
   if(locked(id))makeLockedCard(card,p);
   else if(card.dataset.oshiV8Locked==='1'){
    // Full rerender on entitlement changes, never expose stale placeholder.
    card.dataset.oshiV8Locked='0';card.classList.remove('oshi-v8-locked');
   }
  }
 }
 // Intercept any legacy opening of a premium location before it reaches the existing details renderer.
 if(typeof window.OSHI_STEP03_OPEN_DETAIL==='function'){
  const old=window.OSHI_STEP03_OPEN_DETAIL;
  window.OSHI_STEP03_OPEN_DETAIL=function(p,...args){if(locked(p?.id)){plan();return}return old.call(this,p,...args)};
 }
 // A masked saved route is a temporary view, not a write to the original localStorage record.
 window.OSHI_V8_VIEW_ROUTE=function(record){if(!record||hasPass())return record;
  const newStops=(record.stops||[]).map(x=>!locked(x.id)?x:{id:x.id,ko:generic(),ja:generic(),group:x.group||'',address:'',lat:null,lng:null,arrival:'',stay:0,buffer:0});
  return {...record,stops:newStops};
 };
 window.OSHI_V8_IS_LOCKED=locked;
 window.OSHI_V8_PREMIUM_IDS=Array.from(IDS);
 window.OSHI_V8_PASS=hasPass;
 // Remove identity-linked content from previously drawn UI when pass is removed.
 const observer=new MutationObserver(mutations=>{
  if(mutations.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.classList?.contains('spot-card')||n.id==='spotList'||n.querySelector?.('.spot-card')))))queueMicrotask(decorate)
 });observer.observe(document.body,{childList:true,subtree:true});
 window.addEventListener('oshi-premium-entitlement-changed',()=>{apply();document.getElementById('detailRoot')?.remove();
  // Close previously opened map popups that could have shown the pre-lock identity.
  try{if(typeof map!=='undefined'&&map)map.closePopup()}catch(e){}
  try{document.getElementById('step06Back')?.closest('.oshi-step06')?.querySelector('#step06Edit')?.dispatchEvent(new Event('oshi-v8-refresh'))}catch(e){}
 });
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(()=>{apply()},60));
 // Prevent cards that have not yet been re-rendered from toggling a locked ID.
 document.addEventListener('click',e=>{
  const card=e.target.closest?.('.spot-card');const id=card?.dataset.oshiSpotId;
  if(!locked(id))return;
  const button=e.target.closest('button,a');if(button?.classList.contains('oshi-v8-lock-cta'))return;
  e.preventDefault();e.stopImmediatePropagation();plan();
 },true);
 apply(true);
})();

