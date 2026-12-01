
/* Phase 5: UI-only localization. Never mutate original place/coupon/route data. */
(()=>{'use strict';
 const el=id=>document.getElementById(id);
 const ja=()=>document.documentElement.lang==='ja';
 const pairs={
  audience:['日本のK-POPファンのためのソウル聖地巡礼ガイド','일본인 K-POP 팬을 위한 서울 성지순례 가이드'],
  mapHint:['おすすめの訪問順と移動ルートを地図で確認できます。','추천 방문 순서와 이동 경로를 지도에서 확인할 수 있어요.'],
  saved:['保存済みコースのスポット','저장된 코스의 장소'],
  source:['情報の出典','정보 출처'],
  free:['無料','무료'],premium:['プレミアム','프리미엄']
 };
 function sync(){
  const sub=el('oshiHeroAudience');if(sub){const v=pairs.audience[ja()?0:1];if(sub.textContent!==v)sub.textContent=v}
  // UI progress badge and aria labels are synchronized without rerendering a step.
  const lang=el('langSwitch');if(lang)lang.setAttribute('aria-label',ja()?'言語を切り替える':'언어 전환');
  const couponNav=el('oshiCouponNav');if(couponNav)couponNav.setAttribute('title',ja()?'マイクーポン':'나의 쿠폰함');
  // Subtle accessible status for currently open details; preserve source text and links.
  const root=el('detailRoot');if(root){root.setAttribute('lang',ja()?'ja':'ko')}
  const plans=el('oshiPlansModal');if(plans)plans.setAttribute('lang',ja()?'ja':'ko');
 }
 el('langSwitch')?.addEventListener('click',()=>{queueMicrotask(sync);setTimeout(sync,90)});
 document.addEventListener('oshi-premium-entitlement-changed',sync);
 sync();
})();
