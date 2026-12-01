

/* Phase 4-1 — content-tier only. Original place data/route computation unchanged. */
(()=>{
 'use strict';
 const el=id=>document.getElementById(id);
 const ko=()=>typeof language!=='undefined' && language==='ko';
 const t=(kr,ja)=>ko()?kr:ja;
 const RECORD_KEY='oshi-premium-demo-v1'; // Original premium entitlement key, not course/trial storage.
 function demo(){try{const d=JSON.parse(localStorage.getItem(RECORD_KEY)||'null');return Boolean(d&&Number(d.expiry)>Date.now())}catch(_){return false}}
 const invalid=s=>!s||/^(?:X|없음|해당 없음|なし|要確認|확인 필요|미기재|情報未確認)$/i.test(String(s).trim());
 function extraContent(p){
  // The existing source records contain mostly opening/price/safety/source-validation notes.
  // Those are never paywalled. Only distinct, nonessential fan-context fragments qualify.
  const raw=String(p.descriptionKo||'');
  if(p.id==='ive_003' && raw.includes('필라테스 수업 후 들른 브런치 카페')){
   return {ko:'필라테스 수업 후 들른 브런치 카페',ja:'ピラティスのレッスン後に立ち寄ったブランチカフェ'};
  }
  if(p.id==='ive_005' && raw.includes('손종원 셰프, 미쉐린 1스타')){
   return {ko:'손종원 셰프, 미쉐린 1스타',ja:'ソン・ジョンウォンシェフ、ミシュラン1つ星'};
  }
  // A future explicit data field can be premium without creating a second place registry.
  if(typeof p.premiumStoryKo==='string' && p.premiumStoryKo.trim() && typeof p.premiumStoryJa==='string' && p.premiumStoryJa.trim()){
   return {ko:p.premiumStoryKo,ja:p.premiumStoryJa};
  }
  return null;
 }
 function updatePlan(){window.OSHI_PREMIUM_UI_RENDER?.()}
 function ensurePlanElements(){
  const popup=el('oshiPlansModal');if(!popup)return;
  // The course page has its own stacking context; put the modal under body so it
  // remains clickable above an open place-detail overlay. Do not recreate it.
  if(popup.parentElement!==document.body)document.body.appendChild(popup);
  const body=popup.querySelector('.oshi-promo-dialog');
  if(body&&!el('oshiP41Comparison')){
   const note=document.createElement('div');note.className='oshi-p41-comparison';note.id='oshiP41Comparison';
   const reset=document.createElement('button');reset.id='oshiP41Reset';reset.type='button';reset.onclick=()=>{
    localStorage.removeItem(RECORD_KEY);
    window.dispatchEvent(new Event('oshi-premium-entitlement-changed'));
    updatePlan();
    if(typeof window.OSHI_P41_REFRESH_DETAIL==='function')window.OSHI_P41_REFRESH_DETAIL();
   };
   body.insertBefore(note,el('oshiPlanDetail'));
   body.appendChild(reset);
  }
  const cp=el('oshiP41Comparison'),r=el('oshiP41Reset');
  window.OSHI_PREMIUM_UI_RENDER?.();
 }
 function openPlan(){ensurePlanElements();el('oshiViewPlans')?.click();updatePlan()}
 // Existing plan link remains functional even though course tier switch is removed.
 el('oshiViewPlans')?.addEventListener('click',()=>{ensurePlanElements();updatePlan()});
 const premiumHead=el('oshiPremiumBody')?.querySelector('.oshi-premium-head');
 if(premiumHead){premiumHead.querySelector('.oshi-premium-badge').textContent='FREE';}
 function localizedExtras(){
  const title=el('oshiTierTitle'),summary=el('oshiTierDescription');
  if(title)title.textContent=t('나만의 성지순례 코스를 무료로 만들어요','無料で自分だけの聖地巡礼コースを作成');
  if(summary)summary.textContent=t('방문 장소를 직접 고르거나 자동 추천을 이용할 수 있어요. 모든 코스 설정과 저장은 무료입니다.','スポットを自分で選ぶことも、自動提案を使うこともできます。コース設定と保存はすべて無料です。');
  const view=el('oshiViewPlans');if(view)view.textContent=t('✦ PREMIUM 콘텐츠 안내','✦ PREMIUMコンテンツ');
  const tag=premiumHead?.querySelector('.oshi-premium-badge');if(tag)tag.textContent='FREE';
  const premiumBoard=el('oshiPremiumBody');if(premiumBoard){const heading=premiumBoard.querySelector('.oshi-premium-head h3');if(heading)heading.textContent=t('무료 자동 코스 추천','無料の自動コース提案');}
  const save=el('oshiSavePremium');if(save)save.textContent=t('✧ 자동 추천 코스 저장','✧ 自動提案コースを保存');
  ensurePlanElements();updatePlan();
 }
 function renderDetailPremium(p){
  const old=document.querySelector('#detailRoot .oshi-p41-lock');if(old)old.remove();return;
  const root=el('detailRoot');if(!root)return;
  const panel=root.querySelector('[data-panel="0"] .oshi-unified-details') || root.querySelector('[data-panel="0"]');
  if(!panel)return;
  root.querySelector('.oshi-p41-lock')?.remove();
  const extra=extraContent(p);if(!extra)return;
  const box=document.createElement('div');box.className='oshi-p41-lock';
  const badge=document.createElement('div');badge.className='oshi-p41-badge';badge.textContent=demo()?t('✦ PREMIUM · 이용 중','✦ PREMIUM · 利用中'):t('🔒 PREMIUM · 최애의 발자취를 더 가까이','🔒 PREMIUM · 推しの足跡をもっと身近に');
  const heading=document.createElement('h3');heading.textContent=t('아이돌 관련 추가 상세정보','アイドルに関する追加情報');
  box.append(badge,heading);
  if(demo()){
   const story=document.createElement('div');story.className='oshi-p41-story';story.textContent=ko()?extra.ko:extra.ja;const caveat=document.createElement('small');caveat.textContent=t('※ 기존 조사 자료의 추가 설명이며, 최신 사실 여부는 정보 출처를 확인해 주세요.','※ 既存の調査資料に基づく補足です。最新の事実は出典をご確認ください。');box.append(story,caveat);
  }else{
   const explain=document.createElement('p');explain.textContent=t('아이돌의 방문 스토리와 추가 성지순례 정보를 확인해 보세요.','推しの訪問エピソードや、聖地巡礼に役立つ詳しい情報をチェックしよう。');
   const preview=document.createElement('p');preview.className='oshi-p41-preview';preview.textContent=t('추가 자료가 등록되어 있는 장소입니다.','このスポットには追加情報があります。');
   const button=document.createElement('button');button.type='button';button.textContent=t('프리미엄 자세히 보기','プレミアムの詳細を見る');button.onclick=openPlan;box.append(explain,preview,button);
  }
  panel.append(box);
 }
 let last=null;
 function resolveDetail(){
  const root=el('detailRoot');const title=root?.querySelector('#oshiUnifiedName,#oshi-detail-title,#detailTitle');
  if(!title||typeof demoPlaces==='undefined')return null;
  const name=title.textContent.trim();
  return demoPlaces.find(p=>[p.ko,p.ja,p.nameKo,p.nameJa].includes(name))||null;
 }
 const baseWindowOpener=window.OSHI_STEP03_OPEN_DETAIL;
 if(typeof baseWindowOpener==='function')window.OSHI_STEP03_OPEN_DETAIL=function(p){
   last=p;const v=baseWindowOpener.apply(this,arguments);renderDetailPremium(p);return v;
 };
 // STEP 03 cards use a closure-local openDetail; observe the newly inserted existing dialog.
 const observer=new MutationObserver(mutations=>{
  if(mutations.some(m=>[...m.addedNodes].some(n=>n.nodeType===1&&(n.id==='detailRoot'||n.querySelector?.('#detailRoot'))))){
   queueMicrotask(()=>{const p=resolveDetail();if(p){last=p;renderDetailPremium(p)}});
  }
 });
 observer.observe(document.body,{subtree:true,childList:true});
 window.OSHI_P41_REFRESH_DETAIL=()=>{if(el('detailRoot')){const p=resolveDetail()||last;if(p){last=p;renderDetailPremium(p)}}};
 // Keep the same detail renderer for STEP 03 and STEP 06 (the latter calls global openDetail).
 window.addEventListener('oshi-premium-entitlement-changed',()=>{
  window.OSHI_P41_REFRESH_DETAIL();
  localizedExtras();
 });
 // Localizer overwrites data-o text; re-apply phase 4-1 titles after locale changes.
 el('langSwitch')?.addEventListener('click',()=>setTimeout(()=>{localizedExtras();if(last&&el('detailRoot'))renderDetailPremium(last)},40));
 // Existing pop-up opening code refreshes its content; preserve current selected days.
 el('oshiStartDemo')?.addEventListener('click',()=>setTimeout(()=>{localizedExtras();if(last&&el('detailRoot'))renderDetailPremium(last)},15));
 const show=typeof showPage==='function'?showPage:null;
 if(show)showPage=function(){const v=show.apply(this,arguments);if(arguments[0]==='course')setTimeout(localizedExtras,0);return v};
 localizedExtras();
})();

