
(()=>{'use strict';
 const list=document.getElementById('spotList');
 let scheduled=false;
 function polish(){
  scheduled=false;
  if(list)for(const card of list.querySelectorAll('.spot-card')){
   const button=card.querySelector('.save-spot');
   if(!button||button.closest('.oshi-v83-card-head')||card.classList.contains('oshi-step03-card-reworked'))continue;
   const relation=card.querySelector('.oshi-relation-first');
   const oldKicker=card.querySelector('.spot-kicker');
   if(!relation&&!oldKicker)continue;
   // Place group and original button in their own real grid row, ABOVE member details.
   // Existing click handlers and selected state stay attached to the moved button.
   const heading=document.createElement('div');heading.className='oshi-v83-card-head';
   if(relation){
    const group=relation.querySelector(':scope > span:not(.oshi-relation-pill)');
    if(group){group.classList.add('oshi-v83-group-label');heading.appendChild(group)}
    else {const fallback=document.createElement('span');fallback.className='oshi-v83-group-label';fallback.textContent=card.dataset.oshiSpotId?.split('_')[0]||'';heading.append(fallback)}
    relation.before(heading);
   }else{
    const area=oldKicker.querySelector('.spot-area');
    if(area){area.classList.add('oshi-v83-group-label');heading.appendChild(area)}
    oldKicker.before(heading);
   }
   heading.appendChild(button);
  }
  const reserve=document.querySelector('#detailRoot #oshiV7Reservation');
  const title=reserve?.querySelector(':scope > strong');
  if(title&&!title.querySelector('.oshi-v83-reserve-icon')){
   const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','oshi-v83-reserve-icon');
   svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d','M7 3v4M17 3v4M4 9h16M5 5h14a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Z');
   svg.appendChild(path);title.prepend(svg);
  }
 }
 const schedule=()=>{if(!scheduled){scheduled=true;requestAnimationFrame(polish)}};
 if(list)new MutationObserver(ms=>{
  if(ms.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.matches?.('.spot-card,.save-spot')||n.querySelector?.('.spot-card,.save-spot')))))schedule();
 }).observe(list,{childList:true,subtree:true});
 new MutationObserver(ms=>{if(ms.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.id==='oshiV7Reservation'||n.querySelector?.('#oshiV7Reservation')))))schedule()}).observe(document.body,{childList:true,subtree:true});
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(schedule,100));
 schedule();
})();
