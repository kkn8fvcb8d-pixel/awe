
(()=>{
 const jp=()=>document.documentElement.lang==='ja';
 const msg=(ja,ko)=>jp()?ja:ko;
 const favList=()=>typeof favorites!=='undefined'&&Array.isArray(favorites)?favorites:[];
 const counter=document.createElement('div');counter.id='oshiPhase1Count';counter.setAttribute('aria-live','polite');
 const next=document.getElementById('toCourse');if(next?.parentElement)next.parentElement.insertBefore(counter,next);
 const setText=(el,ja,ko)=>{if(el&&el.textContent!==msg(ja,ko))el.textContent=msg(ja,ko)};
 const count=()=>{
   const n=favList().length;
   counter.textContent=msg(`${n}か所のスポットをコースに追加しました！`,`${n}개의 장소를 코스에 담았어요!`);
   setText(next,'選んだスポットでコースを作成 →','선택한 장소로 코스 만들기 →');
   document.querySelectorAll('#navFavorites .oshi-quick-text').forEach(el=>setText(el,'コースに追加したスポット','코스에 담은 장소'));
   const nav=document.getElementById('navFavorites');if(nav)nav.setAttribute('aria-label',msg('コースに追加したスポット','코스에 담은 장소'));
   document.querySelectorAll('#spotList .save-spot').forEach((b,i)=>{
     const id=b.closest('.spot-card')?.dataset.oshiSpotId;const spot=id&&typeof demoPlaces!=='undefined'?demoPlaces.find(p=>p.id===id):(typeof filteredPlaces==='function'?filteredPlaces()[i]:null);
     const saved=spot?favList().includes(spot.id):/追加済|담았|✓/.test(b.textContent);
     b.setAttribute('aria-pressed',String(saved));
     setText(b,saved?'♥ コースに追加済み':'♡ コースに追加',saved?'♥ 코스에 담았어요':'♡ 코스에 담기');
   });
   document.querySelectorAll('#favoriteList .fav-name').forEach(b=>{if(b.textContent.startsWith('♥ '))b.textContent=b.textContent.slice(2)});
   const title=document.querySelector('#favorites [data-x="favTitle"]');if(title)title.innerHTML=msg('コースに追加した<em>スポット</em>','코스에 담은 <em>장소</em>');
 };
 let updating=false;
 const observer=new MutationObserver(()=>{if(updating)return;updating=true;try{count()}finally{updating=false}});
 ['spotList','favoriteList','langSwitch'].forEach(id=>{const el=document.getElementById(id);if(el)observer.observe(el,{childList:true,subtree:true})});
 document.getElementById('langSwitch')?.addEventListener('click',()=>queueMicrotask(count));
 document.getElementById('toCourse')?.addEventListener('click',()=>queueMicrotask(count));
 document.getElementById('spotList')?.addEventListener('click',()=>setTimeout(count,0));
 document.getElementById('favoriteList')?.addEventListener('click',()=>setTimeout(count,0));
 // Unified detailed view buttons are created dynamically; keep existing click handlers.
 document.addEventListener('click',e=>{
  const btn=e.target.closest?.('.oshi-unified-heart,.oshi-detail-heart,.oshi-original-fav');
  if(!btn)return;
  setTimeout(()=>{const saved=btn.classList.contains('oshi-saved')||btn.classList.contains('is-saved')||btn.getAttribute('aria-pressed')==='true';
   btn.textContent=saved?'✓':'＋';btn.setAttribute('aria-label',saved?msg('コースに追加済み','코스에 담았어요'):msg('コースに追加','코스에 담기'));count();},0);
 });
 const syncDetail=()=>document.querySelectorAll('.oshi-unified-heart,.oshi-original-fav').forEach(btn=>{
  if(btn.dataset.oshiCourseIcon==='1')return;btn.dataset.oshiCourseIcon='1';
  const saved=btn.classList.contains('oshi-saved')||btn.classList.contains('is-saved')||btn.getAttribute('aria-pressed')==='true';btn.textContent=saved?'✓':'＋';btn.setAttribute('aria-label',saved?msg('コースに追加済み','코스에 담았어요'):msg('コースに追加','코스에 담기'));
 });
 const detailObserver=new MutationObserver(syncDetail);detailObserver.observe(document.body,{childList:true,subtree:true});syncDetail();
 // Travel-only totals are calculated from already rendered leg buffers, not venue duration.
 const addTotals=(container,selector,isPremium)=>{
  if(!container || !container.querySelector(selector))return;
  const legs=isPremium?document.querySelectorAll('#oshiAutoResult .oshi-itinerary-leg'):document.querySelectorAll('#courseResult .oshi-route-leg');
  let minutes=0;
  if(isPremium && typeof window.OSHI_PREMIUM_TRAVEL_TOTAL==='number')minutes=window.OSHI_PREMIUM_TRAVEL_TOTAL;
  else if(isPremium){const tip=container.querySelector('.oshi-premium-status');const hit=tip?.textContent?.match(/(?:移動余裕（概算）|이동 여유\(추정\)):\s*(\d+)/);minutes=hit?Number(hit[1]):NaN}
  else {const times=Array.from(legs).map(x=>{const match=x.querySelector('.oshi-leg-details')?.textContent.match(/(?:移動余裕|이동 여유)\s*(\d+)\s*(?:分|분)/);return match?Number(match[1]):NaN});minutes=times.every(Number.isFinite)?times.reduce((a,b)=>a+b,0):NaN}
  let total=container.querySelector('.oshi-phase1-total');if(!total){total=document.createElement('div');total.className='oshi-phase1-total';container.append(total)}
  total.textContent=Number.isFinite(minutes)?msg(`推定移動時間（合計）：${minutes}分`,`전체 예상 이동 시간: ${minutes}분`):msg('合計移動時間は経路サービスでご確認ください。','전체 이동 시간은 길찾기 서비스에서 확인해 주세요.');
  let note=container.querySelector('.oshi-phase1-travel-note');if(!note){note=document.createElement('p');note.className='oshi-phase1-travel-note';container.append(note)}
  note.textContent=msg('※ 表示される移動時間はスポット間の目安です。実際の交通状況によって異なる場合があります。各スポットでの滞在時間は含まれていません。','※ 예상 이동 시간은 장소 간 이동에 필요한 시간이며, 실제 교통 상황에 따라 달라질 수 있습니다. 장소별 체류 시간은 포함되지 않습니다.');
 };
 const courseEl=document.getElementById('courseResult'),premEl=document.getElementById('oshiAutoResult');
 let lock=false;
 const schedule=()=>{if(lock)return;lock=true;requestAnimationFrame(()=>{lock=false;addTotals(courseEl,'.oshi-improved-course',false);addTotals(premEl,'.oshi-itinerary',true)})};
 if(courseEl)new MutationObserver(schedule).observe(courseEl,{childList:true,subtree:false});
 if(premEl)new MutationObserver(schedule).observe(premEl,{childList:true,subtree:false});
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(schedule,0));
 count();
})();
