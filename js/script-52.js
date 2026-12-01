
(()=>{'use strict';
 const KEY='oshi-premium-demo-v1',modal=document.getElementById('oshiPlansModal');if(!modal)return;
 const $=id=>document.getElementById(id);
 const ko=()=>typeof language!=='undefined'?language==='ko':document.documentElement.lang==='ko';
 const t=(kr,jp)=>ko()?kr:jp;
 const record=()=>{try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch(_){return null}};
 let wasActive=!!(record()&&Number(record()?.expiry)>Date.now());
 function dateTime(value){return new Date(value).toLocaleString(ko()?'ko-KR':'ja-JP',{year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'})}
 function remaining(ms){const mins=Math.max(0,Math.ceil(ms/60000)),d=Math.floor(mins/1440),h=Math.floor((mins%1440)/60),m=mins%60;
   return ko()?`${d?d+'일 ':''}${h}시간 ${m}분`:`${d?d+'日 ':''}${h}時間 ${m}分`}
 function safe(text){return String(text).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
 const benefitItems=[
  ['프리미엄 성지순례 장소 추가 공개','プレミアム限定の聖地巡礼スポットを追加公開'],
  ['특별한 방문 스토리 및 사진 열람','特別な訪問エピソードや写真をチェック'],
  ['프리미엄 장소 위치 및 방문 정보 확인','プレミアムスポットの位置・訪問情報を見る'],
  ['프리미엄 장소를 포함한 맞춤 코스 생성','プレミアムスポットも含めたコース作成'],
  ['이용 기간 내 추가되는 프리미엄 장소 열람','利用期間中に新たに追加されるプレミアムスポットも閲覧可能']
 ];
 const comparisons=[
  ['기본 성지순례 장소 열람','基本の聖地巡礼スポットを閲覧',true],['직접 코스 만들기','自分でコースを作成',true],
  ['맞춤 성지순례 자동추천','おまかせコース自動提案',true],['지도 및 길찾기','地図・経路検索',true],
  ['나의 코스 저장','マイコース保存',true],['제휴 쿠폰 이용','提携クーポン利用',true],
  ['성지순례 후기','聖地巡礼レビュー',true],['예약 및 방문 안내','予約・訪問案内',true],
  ['프리미엄 장소 열람','プレミアム限定スポットの閲覧',false]
 ];
 function render(){
  const r=record(),active=!!r&&Number(r.expiry)>Date.now();
  const title=$('oshiPlansTitle'),intro=modal.querySelector('[data-o="planIntro"]');
  const badge=modal.querySelector('.oshi-pass-badge');if(badge)badge.textContent='♛ OSHIMICHI PREMIUM';
  if(title)title.textContent=t('최애의 특별한 발자취 ♡','推しの特別な足跡をたどろう ♡');
  if(intro)intro.textContent=t('오시미치 프리미엄에서만 공개되는 특별한 성지를 만나보세요.','OSHIMICHIプレミアム限定の特別な聖地をチェックしましょう。');
  for(const btn of modal.querySelectorAll('[data-plan]')){
   const n=Number(btn.dataset.plan),one=n===1;
   // Existing course controller owns the plan selection and aria-pressed state.
   btn.querySelector('strong').textContent=one?t('1일 이용권','1日パス'):t('3일 이용권','3日パス');
   btn.querySelector('.oshi-pass-price').textContent=one?t('5,000원','5,000ウォン'):t('13,000원','13,000ウォン');
   btn.querySelector('small').textContent=one?t('하루 성지순례 여행','日帰り聖地巡礼の旅'):t('여유로운 서울 여행','ゆったり楽しむソウル旅行');
   const em=btn.querySelector('em');if(em)em.textContent=t('2,000원 절약 · 약 13% 할인','2,000ウォンお得 · 約13%割引');
  }
  const detail=$('oshiPlanDetail');if(detail)detail.innerHTML='<strong>'+t('프리미엄 주요 혜택','プレミアム特典')+'</strong>'+benefitItems.map(b=>'<div class="oshi-pass-benefit-row"><span>✦</span><span>'+safe(t(...b))+'</span></div>').join('');
  const countsRoot=$('oshiPassCounts');if(countsRoot){countsRoot.replaceChildren();countsRoot.hidden=true;}
  const compare=$('oshiP41Comparison');if(compare)compare.innerHTML='<strong>FREE / PREMIUM</strong><table><thead><tr><th>'+t('이용 기능','利用できる機能')+'</th><th>FREE</th><th>PREMIUM</th></tr></thead><tbody>'+comparisons.map(([kr,jp,free])=>'<tr><td>'+safe(t(kr,jp))+'</td><td>'+(free?'✓':'—')+'</td><td>✓</td></tr>').join('')+'</tbody></table>';
  const status=$('oshiPassStatus');if(status){status.hidden=!active;if(active){
   const days=Number(r.days),name=days===1?t('1일 이용권','1日パス'):days===3?t('3일 이용권','3日パス'):t('기존 시연 이용권','以前のデモパス');
   const start=Number(r.startedAt)>0?Number(r.startedAt):NaN;
   status.innerHTML='<strong>♛ '+t('프리미엄 이용 중','プレミアム利用中')+'</strong><div>'+t('이용권','パス')+': '+safe(name)+'</div>'+(Number.isFinite(start)?'<div>'+t('시작','開始')+': '+dateTime(start)+'</div>':'<div>'+t('시작 시각: 기존 기록에 없음','開始日時: 旧データになし')+'</div>')+'<div>'+t('종료','終了')+': '+dateTime(Number(r.expiry))+'</div><div>'+t('남은 시간','残り時間')+': '+remaining(Number(r.expiry)-Date.now())+'</div>';
  }}
  const start=$('oshiStartDemo'),chosen=modal.querySelector('[data-plan][aria-pressed="true"]')?.dataset.plan==='3'?3:1;
  if(start)start.textContent='♛ '+(chosen===1?t('5,000원 · 1일권 체험하기','5,000ウォン・1日パスを体験する'):t('13,000원 · 3일권 체험하기','13,000ウォン・3日パスを体験する'));
  const reset=$('oshiP41Reset');if(reset)reset.textContent=t('무료로 계속 이용하기','無料で利用を続ける');
  const note=modal.querySelector('[data-o="planDisclaimer"]');if(note)note.textContent=t('※ 본 기능은 프로토타입 시연용이며 실제 결제가 진행되지 않습니다.','※ 本機能はプロトタイプのデモ用です。実際の決済は行われません。');
  const entry=$('oshiViewPlans');if(entry){entry.classList.toggle('oshi-pass-on',active);entry.textContent=active?t('♛ PREMIUM 이용 중','♛ PREMIUM 利用中'):t('✦ PREMIUM 콘텐츠 안내','✦ PREMIUMコンテンツ')}
 }
 window.OSHI_PREMIUM_UI_RENDER=render;
 const reset=$('oshiP41Reset');if(reset)reset.addEventListener('click',()=>{
  try{localStorage.removeItem(KEY)}catch(_){};
  wasActive=false;window.dispatchEvent(new Event('oshi-premium-entitlement-changed'));modal.setAttribute('aria-hidden','true');$('oshiViewPlans')?.focus();render();
 });
 // No renewal on reload. Dispatch once when an active pass reaches its stored expiry.
 setInterval(()=>{const r=record(),active=!!r&&Number(r.expiry)>Date.now();if(wasActive&&!active){window.dispatchEvent(new Event('oshi-premium-entitlement-changed'))}wasActive=active;
  if(modal.getAttribute('aria-hidden')==='false'||(document.getElementById('oshiViewPlans')?.classList.contains('oshi-pass-on')!==active))render();
 },30000);
 window.addEventListener('oshi-premium-entitlement-changed',()=>{wasActive=!!(record()&&Number(record()?.expiry)>Date.now());render()});
 modal.querySelectorAll('[data-plan]').forEach(btn=>btn.addEventListener('click',()=>queueMicrotask(render)));
 document.addEventListener('visibilitychange',()=>{if(!document.hidden){const r=record(),active=!!r&&Number(r.expiry)>Date.now();if(wasActive&&!active)window.dispatchEvent(new Event('oshi-premium-entitlement-changed'));wasActive=active;render()}});
 window.addEventListener('pageshow',()=>{const r=record(),active=!!r&&Number(r.expiry)>Date.now();if(wasActive&&!active)window.dispatchEvent(new Event('oshi-premium-entitlement-changed'));wasActive=active;render()});
 $('langSwitch')?.addEventListener('click',()=>setTimeout(render,120));
 $('oshiViewPlans')?.addEventListener('click',()=>queueMicrotask(render));
 render();
})();
