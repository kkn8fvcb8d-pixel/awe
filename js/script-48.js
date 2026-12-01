
(()=>{'use strict';
 const ja=()=>document.documentElement.lang==='ja';
 const text=(ko,jp)=>ja()?jp:ko;
 const labels=on=>(on?('♥ '+text('코스에 담았어요','コースに追加済み')):('♡ '+text('코스에 담기','コースに追加')));
 function fixCard(button){const card=button.closest('.spot-card');if(!card)return;
  const id=card.dataset.oshiSpotId;let on=button.getAttribute('aria-pressed')==='true';
  try{if(id&&typeof favorites!=='undefined')on=favorites.includes(id)}catch(e){}
  const label=labels(on);if(button.textContent!==label)button.textContent=label;
  button.setAttribute('aria-pressed',String(on));button.classList.toggle('oshi-v81-picked',on);
 }
 function fixPopup(popup){
  // The map popup only needs in-map select and detail actions. Never remove the source evidence links.
  popup.querySelectorAll('.oshi-v6-map-links,.oshi-v6-detail-links').forEach(n=>n.remove());
  const btn=popup.querySelector('.oshi-map-compact-favorite');if(!btn)return;
  const title=popup.querySelector('.oshi-map-compact-title')?.textContent.trim();
  let p=null;try{if(typeof demoPlaces!=='undefined')p=demoPlaces.find(x=>[x.ko,x.ja,x.nameKo,x.nameJa].includes(title))}catch(e){}
  let on=btn.getAttribute('aria-pressed')==='true';if(p){try{on=typeof favorites!=='undefined'&&favorites.includes(p.id)}catch(e){}}
  const label=labels(on);if(btn.textContent!==label)btn.textContent=label;
  btn.setAttribute('aria-pressed',String(on));
  const detail=popup.querySelector('.oshi-map-compact-detail');if(detail)detail.textContent=text('상세보기','詳細を見る');
 }
 function trimDetail(){const root=document.getElementById('detailRoot');if(!root)return;
  // Existing V6 shortcuts should live in the original location tab, not below the review.
  // Keep the actual URLs and all route/map functionality unchanged.
  const location=root.querySelector('.oshi-unified-body [data-panel="1"]');
  if(!location)return;
  for(const links of root.querySelectorAll('.oshi-v6-detail-links')){
   if(links.parentElement!==location){location.append(links);links.classList.add('oshi-v82-location-links')}
  }
 }
 let busy=false;
 function sync(){if(busy)return;busy=true;requestAnimationFrame(()=>{busy=false;
  document.querySelectorAll('#spotList .spot-card .save-spot').forEach(fixCard);
  document.querySelectorAll('#spotMap .oshi-map-compact').forEach(fixPopup);
  trimDetail();
 })}
 const observer=new MutationObserver(ms=>{
  if(ms.some(m=>m.type==='childList'&&Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.matches?.('.spot-card,.oshi-map-compact,#oshiV7Review,.save-spot')||n.querySelector?.('.spot-card,.oshi-map-compact,#oshiV7Review,.save-spot')))))sync();
 });observer.observe(document.body,{childList:true,subtree:true});
 document.addEventListener('click',e=>{if(e.target.closest?.('#spotList .save-spot,#spotMap .oshi-map-compact-favorite,#detailRoot .oshi-detail-heart,#detailRoot .oshi-unified-heart,#detailRoot .detail-save,#detailRoot .oshi-original-fav'))setTimeout(sync,35)},true);
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(sync,110));
 sync();window.OSHI_V82={sync};
})();
