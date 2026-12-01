
(function(){'use strict';
 const ja=()=>document.documentElement.lang==='ja';
 const t=(j,k)=>ja()?j:k;
 const places=()=>typeof demoPlaces!=='undefined'&&Array.isArray(demoPlaces)?demoPlaces:[];
 const fromTitle=()=>{const h=document.querySelector('#detailRoot #oshi-detail-title,#detailRoot #detailTitle,#detailRoot #oshiUnifiedName');if(!h)return null;const name=h.textContent.trim();return places().find(p=>[p.ja,p.ko,p.nameJa,p.nameKo].includes(name))||null};
 const valid=x=>typeof x==='string'&&/^https?:\/\//i.test(x);
 function improveDetail(){
  const root=document.getElementById('detailRoot');if(!root||root.dataset.oshiPhase3Ready)return;
  const p=fromTitle();if(!p)return;
  root.dataset.oshiPhase3Ready='1';
  const existing=root.querySelector('.oshi-original-source-block,.oshi-original-links,.oshi-original-program-url');
  const panel=root.querySelector('.oshi-detail-tabbody[data-panel="1"]')||root.querySelector('.oshi-unified-body [data-panel="0"] .oshi-unified-details')||root.querySelector('.detail-dialog');
  if(!panel)return;
  const sourceTitle=root.querySelector('.oshi-original-source-label');
  if(sourceTitle)sourceTitle.setAttribute('title',t('情報の出典','정보 출처'));
  if(existing&&!panel.querySelector('.oshi-phase3-source-heading')){const h=document.createElement('h3');h.className='oshi-phase3-source-heading';h.textContent='↗ '+t('情報の出典 · 元の情報を確認する','정보 출처 · 원본 출처 확인하기');panel.prepend(h);}
  // Do not copy or manufacture evidence: use only links already saved on the original place.
  if(!existing){
   const raw=(p.originalReferences||window.OSHI_ORIGINAL_REFERENCES?.[p.id]||[]);
   const refs=Array.isArray(raw)?raw.filter(x=>x&&valid(x.url)):[];
   if(!refs.length&&valid(p.source))refs.push({url:p.source,label:p.sourceName||t('元の情報を確認する','원본 출처 확인하기')});
   const block=document.createElement('section');block.className='oshi-phase3-source';
   const h=document.createElement('h3');h.textContent='↗ '+t('情報の出典','정보 출처');block.append(h);
   if(refs.length){refs.forEach(x=>{const a=document.createElement('a');a.href=x.url;a.target='_blank';a.rel='noopener noreferrer';a.textContent='↗ '+(x.label||t('元の情報を確認する','원본 출처 확인하기'));a.title=t('元の情報を確認する（外部サイト）','원본 출처 확인하기 (외부 사이트)');block.append(a)});
    const caveat=document.createElement('small');caveat.textContent=t('出典リンクは実際の訪問事実や店舗の営業状況を保証するものではありません。','출처 링크는 실제 방문 여부나 매장 운영 상태를 보장하지 않아요.');block.append(caveat);
   }else{const missing=document.createElement('small');missing.textContent=t('出典情報は準備中です','출처 정보 준비 중');block.append(missing)}
   panel.append(block);
  }
  if(root.dataset.oshiSavedView==='true'){
   root.querySelectorAll('.oshi-detail-heart,.oshi-detail-action,.detail-save,.oshi-unified-heart').forEach(b=>{b.hidden=true;b.style.setProperty('display','none','important')});
  }
 }
 function updateRouteHint(){
  const result=document.getElementById('courseResult');if(!result)return;
  const map=result.querySelector('.course-route-map,.oshi-course-map-fallback');
  if(!map)return;
  let note=result.querySelector('.oshi-phase3-map-help');
  if(!note){note=document.createElement('p');note.className='oshi-phase3-map-help';map.parentNode?.insertBefore(note,map)}
  const copy=t('おすすめの訪問順と移動ルートを地図で確認できます。','추천 방문 순서와 이동 경로를 지도에서 확인할 수 있어요.');if(note.textContent!==copy)note.textContent=copy;
 }
 // The original dialog implementation lives inside its STEP 03 closure; observe only additions,
 // not every attribute/text mutation, so source and map buttons keep their original click handlers.
 const observer=new MutationObserver(m=>{if(m.some(x=>[...x.addedNodes].some(n=>n.nodeType===1&&(n.id==='detailRoot'||n.querySelector?.('#detailRoot')))))queueMicrotask(improveDetail);
  if(m.some(x=>x.target?.id==='courseResult'||x.target?.closest?.('#courseResult')))queueMicrotask(updateRouteHint);
 });
 observer.observe(document.body,{subtree:true,childList:true});
 const old=window.OSHI_STEP03_OPEN_DETAIL;
 if(typeof old==='function')window.OSHI_STEP03_OPEN_DETAIL=function(p){const r=old(p);improveDetail();return r};
 updateRouteHint();
})();
