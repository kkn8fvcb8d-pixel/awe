
(()=>{'use strict';
 const rootId='detailRoot';const ja=()=>document.documentElement.lang==='ja';const txt=(ko,jp)=>ja()?jp:ko;
 const chatSvg='<svg class="oshi-v81-chat-icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5 8.3 8.3 0 0 1-3.4-.8L4 20l1.7-4.7A7.5 7.5 0 1 1 20 11.5Z"/></svg>';
 function isChosen(root){if(!root)return false;const heading=root.querySelector('#oshi-detail-title,#oshiUnifiedName,#detailTitle')?.textContent?.trim();if(heading&&typeof demoPlaces!=='undefined'&&typeof favorites!=='undefined'){const place=demoPlaces.find(p=>[p.ko,p.ja,p.nameKo,p.nameJa].includes(heading));if(place)return favorites.includes(place.id)}const n=root.querySelector('.oshi-detail-heart,.oshi-unified-heart,.detail-save,.oshi-original-fav');return n&&(n.classList.contains('oshi-saved')||n.classList.contains('is-saved')||n.getAttribute('aria-pressed')==='true'||/^♥/.test(n.textContent.trim()))}
 function renderHeart(button){if(!button)return;const chosen=!!isChosen(button.closest('#detailRoot'));button.classList.toggle('oshi-v81-picked',chosen);const label=(chosen?'♥ '+txt('코스에 담았어요','コースに追加済み'):'♡ '+txt('코스에 담기','コースに追加'));if(button.textContent!==label)button.textContent=label;button.title=txt(chosen?'코스에서 제외':'코스에 담기',chosen?'コースから削除':'コースに追加');button.setAttribute('aria-label',button.title);button.setAttribute('aria-pressed',String(chosen))}
 function tidy(){const root=document.getElementById(rootId);if(!root)return;
  const panel=root.querySelector('.oshi-detail-panel,.oshi-unified-dialog,.detail-dialog');if(!panel)return;
  const hero=panel.querySelector('.oshi-detail-hero,.oshi-editorial-hero') || panel.querySelector('.detail-photo,.spot-photo,.detail-image') || panel.querySelector('img')?.parentElement || panel;
  if(!hero)return;
  const save=panel.querySelector('.oshi-detail-heart,.oshi-unified-heart,.detail-save,.oshi-original-fav');
  const close=panel.querySelector('.oshi-detail-close,.oshi-unified-close,.detail-close');
  const bar=panel.querySelector('.oshi-coupon-detail-bar');
  const course=panel.querySelector('.oshi-v6-detail-course');
  let closeSlot=hero.querySelector(':scope > .oshi-v81-close-slot');if(!closeSlot){closeSlot=document.createElement('div');closeSlot.className='oshi-v81-close-slot';hero.append(closeSlot)}
  if(close&&close.parentElement!==closeSlot)closeSlot.append(close);
  let actions=hero.querySelector(':scope > .oshi-v81-actions');if(!actions){actions=document.createElement('div');actions.className='oshi-v81-actions';hero.append(actions)}
  // Existing course and coupon buttons retain their existing listeners. No clones.
  if(course&&course.parentElement!==actions)actions.append(course);
  if(bar&&bar.parentElement!==actions)actions.append(bar);
  if(save){if(course&&save.parentElement!==course)course.append(save);else if(!course&&save.parentElement!==actions)actions.prepend(save);renderHeart(save)}
  const review=panel.querySelector('#oshiV7Review');if(review){const heading=review.querySelector('h3');if(heading&&!heading.querySelector('.oshi-v81-chat-icon')){heading.textContent=heading.textContent.replace(/^\s*☏\s*/,'');heading.insertAdjacentHTML('afterbegin',chatSvg)}const note=review.querySelector('small');if(note)note.textContent=txt('※ 시연용 후기 · 이 브라우저에만 저장됩니다.','※ デモ用レビュー・このブラウザにのみ保存されます。');const write=review.querySelector('.oshi-v8-review-write');if(write){write.textContent=txt('후기 작성','レビューを書く');write.setAttribute('aria-label',write.textContent)}}
  // Leave no empty spacer above the hero; current photo is untouched.
  panel.classList.add('oshi-v81-tidy');
 }
 function burst(el){if(!el||matchMedia('(prefers-reduced-motion: reduce)').matches)return;const r=el.getBoundingClientRect();if(!r.width||!r.height)return;el.classList.remove('oshi-v81-pop');void el.offsetWidth;el.classList.add('oshi-v81-pop');setTimeout(()=>el.classList.remove('oshi-v81-pop'),770);
  const centerX=Math.min(innerWidth-25,Math.max(25,r.left+r.width/2));const centerY=Math.max(24,r.top+r.height/2);const colors=['#c74780','#e58aaf','#db6397','#f2b9d0','#bd427a','#df7ca6','#d45b91'];
  for(let i=0;i<7;i++){const a=(210+i*20)*Math.PI/180, dist=20+(i%3)*10;const heart=document.createElement('span');heart.className='oshi-v81-float';heart.textContent=i%3===0?'♡':'♥';heart.setAttribute('aria-hidden','true');heart.style.setProperty('--x',centerX+'px');heart.style.setProperty('--y',centerY+'px');heart.style.setProperty('--dx',Math.max(-centerX+16,Math.min(innerWidth-centerX-16,Math.cos(a)*dist))+'px');heart.style.setProperty('--dy',(Math.sin(a)*dist)+'px');heart.style.setProperty('--size',(11+i%3*4)+'px');heart.style.setProperty('--color',colors[i]);heart.style.setProperty('--rot',(i%2?-22:20)+'deg');document.body.append(heart);setTimeout(()=>heart.remove(),780)}
 }
 // Existing save handlers own the data and existing animations. Only provide the new, message-free visual effect.
 document.addEventListener('click',e=>{const btn=e.target.closest?.('#spotList .save-spot,#detailRoot .oshi-detail-heart,#detailRoot .oshi-unified-heart,#detailRoot .detail-save,#detailRoot .oshi-original-fav,.oshi-map-compact .save-spot');if(!btn)return;if(!btn.closest('#detailRoot')&&btn.closest('.oshi-v8-locked'))return;
  const isDetail=!!btn.closest('#detailRoot');const root=document.getElementById('detailRoot');const prev=isDetail?!!isChosen(root):btn.getAttribute('aria-pressed')==='true';
  // V8 owns spot-card click, keep its event uninterrupted; schedule effect after the state update.
  requestAnimationFrame(()=>{if(isDetail){tidy();const current=root?.querySelector('.oshi-detail-heart,.oshi-unified-heart,.detail-save,.oshi-original-fav');if(current){renderHeart(current);if(!prev)burst(current)}}else{const card=btn.closest('.spot-card');const now=btn.getAttribute('aria-pressed')==='true';if(!prev||now&&!prev){burst(btn)}if(card)card.classList.add('oshi-v8-flash')}});
 },true);
 // Hide course-only legacy success toasts; not coupon or saving feedback.
 const toastPattern=/^(?:[+✓♡♥]\s*)?(?:코스에 담았어요!|コースに追加しました！|お気に入りに追加しました！)$/;
 function removeOnlyCourseToast(){document.querySelectorAll('.oshi-phase1-toast,.oshi-phase3-notice,.oshi-save-notice,.oshi-toast').forEach(el=>{if(toastPattern.test((el.textContent||'').trim()))el.remove()})}
 let pending=false;function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;tidy();removeOnlyCourseToast()})}
 const observer=new MutationObserver(muts=>{if(muts.some(m=>{const parent=m.target?.nodeType===3?m.target.parentElement:m.target;if(parent?.closest?.('#detailRoot .oshi-detail-heart,#detailRoot .oshi-unified-heart,#detailRoot .detail-save,#detailRoot .oshi-original-fav'))return true;return Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.id==='detailRoot'||n.id==='oshiV7Review'||n.classList?.contains('oshi-coupon-detail-bar')||n.classList?.contains('oshi-v6-detail-course')||n.classList?.contains('oshi-v7-review')||n.classList?.contains('oshi-phase1-toast')||n.classList?.contains('oshi-phase3-notice')))}))schedule()});observer.observe(document.body,{childList:true,subtree:true,characterData:true});
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(tidy,120));schedule();
 window.OSHI_V81={tidy,burst};
})();
