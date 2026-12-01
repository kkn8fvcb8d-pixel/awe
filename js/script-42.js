
/* Phase 4-2 — local demo coupons, keyed ONLY to original verified place IDs. */
(()=>{'use strict';
 const KEY='oshimichi-demo-coupons-v1';
 const defs=Object.freeze({
  tw_kimkyeongja:{group:'TWICE',ko:'음료수 1캔 서비스 쿠폰',ja:'缶ドリンク1本無料クーポン',value:'FREE DRINK'},
  tw_yongma:{group:'TWICE',ko:'입장료 30% 할인 쿠폰',ja:'入場料30％OFFクーポン',value:'30% OFF'},
  ive_003:{group:'IVE',ko:'전 메뉴 3,000원 할인 쿠폰',ja:'全メニュー3,000ウォンOFFクーポン',value:'₩3,000 OFF'},
  ive_002:{group:'IVE',ko:'셀프바 1인 무료 제공 쿠폰',ja:'セルフバー1名分無料クーポン',value:'FREE SELF BAR'},
  skz_011:{group:'Stray Kids',ko:'돼지고기튀김 1인분 무료 쿠폰',ja:'豚肉の唐揚げ（1人前）無料クーポン',value:'FREE MENU'},
  skz_002:{group:'Stray Kids',ko:'사이다 또는 콜라 1캔 무료 쿠폰',ja:'サイダーまたはコーラ1缶無料クーポン',value:'FREE DRINK'},
  skz_022:{group:'Stray Kids',ko:'볼링화 무료 대여 쿠폰(최대 2인)',ja:'ボウリングシューズ無料レンタルクーポン（最大2名）',value:'FREE RENTAL'},
  svt_009:{group:'SEVENTEEN',ko:'에스프레소, 아메리카노, 티 중 1잔 무료 쿠폰',ja:'エスプレッソ・アメリカーノ・ティーのいずれか1杯無料クーポン',value:'FREE DRINK'},
  svt_003:{group:'SEVENTEEN',ko:'콜라 또는 사이다 1캔 무료 쿠폰',ja:'コーラまたはサイダー1缶無料クーポン',value:'FREE DRINK'},
  svt_002:{group:'SEVENTEEN',ko:'볶음밥 1인분 무료 쿠폰',ja:'チャーハン（1人前）無料クーポン',value:'FREE MENU'}
 });
 const $=id=>document.getElementById(id),ko=()=>document.documentElement.lang==='ko'||(typeof language!=='undefined'&&language==='ko');
 const tr=(k,j)=>ko()?k:j;
 const warning=()=>tr('※ 본 쿠폰은 프로젝트 시연용이며 실제 매장에서 사용할 수 없습니다.','※ 本クーポンはプロジェクトのデモ用です。実際の店舗ではご利用いただけません。');
 function places(){return typeof demoPlaces!=='undefined'&&Array.isArray(demoPlaces)?demoPlaces:[]}
 function place(id){return places().find(p=>p.id===id)||null}
 function name(p){return ko()?(p.nameKo||p.ko):(p.nameJa||p.ja)}
 function clean(raw){try{const o=JSON.parse(raw||'{}');const r={};if(o&&typeof o==='object')Object.keys(defs).forEach(id=>{if(o[id]==='issued'||o[id]==='used')r[id]=o[id]});return r}catch(_){return {}}}
 function states(){try{return clean(localStorage.getItem(KEY))}catch(_){return {}}}
 function put(o){try{localStorage.setItem(KEY,JSON.stringify(o));return true}catch(e){return false}}
 function status(id){return states()[id]||'new'}
 function label(id){return defs[id]?(ko()?defs[id].ko:defs[id].ja):''}
 function eligible(id){return Boolean(defs[id]&&place(id))}
 function availableCount(){return Object.values(states()).filter(s=>s==='issued').length}
 function badge(){const x=$('oshiCouponCount');if(x){const n=availableCount();x.textContent=n;x.hidden=!n}const n=$('oshiCouponNav');if(n){n.setAttribute('aria-label',tr('나의 쿠폰함','マイクーポン')+(availableCount()?' ('+availableCount()+')':''));n.querySelector('.oshi-quick-text').textContent=tr('나의 쿠폰함','マイクーポン')}}
 function html(str){const d=document.createElement('div');d.textContent=str||'';return d.innerHTML}
 function b(txt,cls,fn){const x=document.createElement('button');x.type='button';x.className=cls;x.textContent=txt;if(fn)x.addEventListener('click',fn);return x}
 function ticket(id,small){const d=defs[id],p=place(id);const el=document.createElement('div');el.className='oshi-coupon-ticket';const kicker=document.createElement('div');kicker.className='oshi-coupon-kicker';kicker.textContent='✦ OSHIMICHI SPECIAL COUPON · '+d.group;const placeEl=document.createElement('div');placeEl.className='oshi-coupon-place';placeEl.textContent=name(p);const val=document.createElement('div');val.className='oshi-coupon-value';val.textContent=d.value;const benefit=document.createElement('div');benefit.className='oshi-coupon-benefit';benefit.textContent=label(id);el.append(kicker,placeEl,val,benefit);return el}
 let shade=null,dialog=null,backTo=null,tab='issued',lastDetail=null,returnToCoupon=false;
 function ensureOverlay(){if(shade)return;shade=document.createElement('div');shade.className='oshi-coupon-shade';shade.id='oshiCouponOverlay';shade.hidden=true;shade.innerHTML='<div class="oshi-coupon-dialog" role="dialog" aria-modal="true" aria-labelledby="oshiCouponDialogTitle"></div>';document.body.append(shade);dialog=shade.firstElementChild;shade.addEventListener('click',e=>{if(e.target===shade)closeOverlay()});}
 function closeOverlay(){if(!shade)return;shade.hidden=true;dialog.replaceChildren();returnToCoupon=false;if(backTo?.isConnected){backTo.focus({preventScroll:true})}backTo=null}
 function openOverlay(title,wide){ensureOverlay();shade.hidden=false;dialog.classList.toggle('wide',!!wide);dialog.replaceChildren();const head=document.createElement('div');head.className='oshi-coupon-heading';const h=document.createElement('h2');h.id='oshiCouponDialogTitle';h.textContent=title;head.append(h,b('×','oshi-coupon-x',closeOverlay));dialog.append(head);dialog.scrollTop=0;const focus=dialog.querySelector('.oshi-coupon-x');focus?.focus({preventScroll:true});return dialog}
 function issue(id){if(!eligible(id)||status(id)!=='new')return false;const st=states();st[id]='issued';if(!put(st))return false;badge();refreshDetails();refreshCards();return true}
 function markUsed(id){if(status(id)!=='issued')return false;const st=states();st[id]='used';if(!put(st))return false;badge();refreshDetails();refreshCards();return true}
 function openCoupon(id){if(!eligible(id))return;const panel=openOverlay('OSHIMICHI SPECIAL COUPON');panel.append(ticket(id));const note=document.createElement('p');note.className='oshi-coupon-note';note.textContent=warning();panel.append(note);const actions=document.createElement('div');actions.className='oshi-coupon-actions';panel.append(actions);
 function renderAction(success){actions.replaceChildren();const s=status(id);if(s==='new'){actions.append(b(tr('쿠폰 받기','クーポンを受け取る'),'oshi-coupon-primary',()=>{if(issue(id)){renderAction(true)}else{message.textContent=tr('저장할 수 없어요. 브라우저 저장소를 확인해 주세요.','保存できません。ブラウザーの保存設定をご確認ください。')}}))}else{const btn=b(s==='used'?tr('사용 완료','利用済み'):tr('✓ 발급 완료','✓ 受け取り済み'),'oshi-coupon-secondary');btn.disabled=true;actions.append(btn)}if(s!=='new')actions.append(b(tr('나의 쿠폰함 확인하기','マイクーポンを見る'),'oshi-coupon-primary',()=>{closeOverlay();openWallet()}));actions.append(b(tr('닫기','閉じる'),'oshi-coupon-secondary',closeOverlay));if(success)message.textContent=tr('쿠폰을 받았어요! 나의 쿠폰함에서 확인할 수 있습니다.','クーポンを受け取りました！マイクーポンで確認できます。')}
 const message=document.createElement('p');message.setAttribute('role','status');message.className='oshi-coupon-note';panel.insertBefore(message,actions);renderAction(false);
 }
 function openWallet(selectedTab){tab=selectedTab||'issued';returnToCoupon=false;const panel=openOverlay(tr('나의 쿠폰함','マイクーポン'),true);const summary=document.createElement('p');summary.className='oshi-coupon-note';summary.textContent=tr('사용 가능한 쿠폰 ','利用可能なクーポン ')+availableCount();panel.append(summary);const tabs=document.createElement('div');tabs.className='oshi-coupon-tabs';const list=document.createElement('div');list.className='oshi-coupon-list';panel.append(tabs,list);
 function paint(){tabs.replaceChildren();for(const [key,txt] of [['issued',tr('사용 가능','利用可能')],['used',tr('사용 완료','利用済み')]]){const x=b(txt,'',()=>{tab=key;paint()});x.setAttribute('aria-selected',String(tab===key));tabs.append(x)}list.replaceChildren();summary.textContent=tr('사용 가능한 쿠폰 ','利用可能なクーポン ')+availableCount();const st=states();const ids=Object.keys(defs).filter(id=>eligible(id)&&st[id]===tab);if(!ids.length){const empty=document.createElement('div');empty.className='oshi-coupon-empty';empty.textContent=tab==='used'?tr('사용 완료된 쿠폰이 없어요.','利用済みのクーポンはありません。'):tr('아직 받은 쿠폰이 없어요. 성지순례 장소에서 특별한 쿠폰 혜택을 찾아보세요!','まだクーポンを受け取っていません。聖地巡礼スポットでお得なクーポンを探してみましょう！');list.append(empty);return}
 for(const id of ids){const item=document.createElement('article');item.className='oshi-coupon-item'+(tab==='used'?' used':'');const state=document.createElement('div');state.className='oshi-coupon-kicker';state.textContent=tab==='used'?tr('✓ 사용 완료','✓ 利用済み'):tr('✓ 사용 가능','✓ 利用可能');item.append(state,ticket(id));const n=document.createElement('p');n.className='oshi-coupon-note';n.textContent=warning();item.append(n);const actions=document.createElement('div');actions.className='oshi-coupon-actions';if(tab==='issued')actions.append(b(tr('쿠폰 사용','クーポンを使う'),'oshi-coupon-primary',()=>confirmUse(id)));actions.append(b(tr('장소 상세정보 보기','スポットの詳細を見る')+' ↗','oshi-coupon-secondary',()=>detailFromWallet(id)));item.append(actions);list.append(item)}
 }
 paint();}
 function confirmUse(id){if(status(id)!=='issued')return;const panel=openOverlay(tr('쿠폰 사용 확인','クーポン利用確認'));const d=document.createElement('div');d.className='oshi-coupon-confirm';const h=document.createElement('h3');h.textContent=tr('쿠폰을 사용 완료 처리할까요?','クーポンを利用済みにしますか？');const p=document.createElement('p');p.textContent=tr('시연용 쿠폰입니다. 사용 완료 처리하면 사용 가능 목록에서 제외됩니다.','デモ用クーポンです。利用済みにすると、利用可能なクーポンの一覧から除外されます。');const actions=document.createElement('div');actions.className='oshi-coupon-actions';actions.append(b(tr('취소','キャンセル'),'oshi-coupon-secondary',()=>openWallet('issued')),b(tr('사용 완료 처리','利用済みにする'),'oshi-coupon-primary',()=>{markUsed(id);openWallet('issued')}));d.append(h,p,actions);panel.append(d)}
 function detailFromWallet(id){const p=place(id);if(!p)return;closeOverlay();returnToCoupon=true;
   const opener=window.OSHI_STEP03_OPEN_DETAIL;
   if(typeof opener==='function'){opener(p)}else if(typeof openDetail==='function'){openDetail(p)}else{returnToCoupon=false;openWallet(tab)}
   if(!document.getElementById('detailRoot')){returnToCoupon=false;openWallet(tab)}
 }
 function getDetailPlace(root){const h=root.querySelector('#oshi-detail-title,#oshiUnifiedName,#detailTitle');if(!h)return null;const n=h.textContent.trim();return places().find(p=>[p.ko,p.ja,p.nameKo,p.nameJa].includes(n))||null}
 function decorateDetail(){const root=$('detailRoot');if(!root)return;const p=getDetailPlace(root);if(!p||!eligible(p.id))return;const prior=root.querySelector('.oshi-coupon-detail-bar');if(prior){if(prior.dataset.id===p.id){prior.querySelector('button').textContent='🎟 '+tr('쿠폰','クーポン');return}prior.remove()}
 const dialogEl=root.querySelector('.oshi-detail-panel,.detail-dialog,.oshi-unified-dialog')||root.firstElementChild;if(!dialogEl)return;const bar=document.createElement('div');bar.className='oshi-coupon-detail-bar';bar.dataset.id=p.id;const btn=b('🎟 '+tr('쿠폰','クーポン'),'oshi-coupon-detail-btn',()=>{backTo=btn;openCoupon(p.id)});bar.append(btn);dialogEl.prepend(bar);
 }
 function refreshDetails(){decorateDetail()}
 function refreshCards(){const list=$('spotList');if(!list)return;list.querySelectorAll('.spot-card').forEach(card=>{const title=card.querySelector('.spot-title,h3');const n=title?.textContent.trim();const p=n&&places().find(x=>[x.ko,x.ja,x.nameKo,x.nameJa].includes(n));const old=card.querySelector('.oshi-coupon-spot-tag');if(!p||!eligible(p.id)){old?.remove();return}if(old){const text='🎟 '+tr('쿠폰 혜택','クーポン特典');if(old.textContent!==text)old.textContent=text;return}const mark=document.createElement('span');mark.className='oshi-coupon-spot-tag';mark.textContent='🎟 '+tr('쿠폰 혜택','クーポン特典');const area=card.querySelector('.spot-kicker');if(area)area.insertAdjacentElement('afterend',mark);else card.prepend(mark)})}
 const nav=$('navCourse')?.parentElement;if(nav&&!$('oshiCouponNav')){const btn=document.createElement('button');btn.type='button';btn.id='oshiCouponNav';btn.className='oshi-quick-link oshi-coupon-nav';btn.innerHTML='<span aria-hidden="true">🎟</span> <span class="oshi-quick-text"></span><span id="oshiCouponCount" class="oshi-coupon-count" hidden></span>';btn.addEventListener('click',()=>{backTo=btn;openWallet()});nav.append(btn)}
 // Capture locale changes through existing switch without modifying its event wiring.
 $('langSwitch')?.addEventListener('click',()=>setTimeout(()=>{badge();refreshCards();refreshDetails();if(shade&&!shade.hidden){const active=dialog.querySelector('.oshi-coupon-ticket');const id=active&&Object.keys(defs).find(k=>active.textContent.includes(defs[k].value));if(id)openCoupon(id);else openWallet(tab)}},70));
 const obs=new MutationObserver(mutations=>{let detail=false,cards=false,removed=false;for(const m of mutations){if(m.target?.id==='spotList'||m.target?.closest?.('#spotList'))cards=true;for(const n of m.addedNodes){if(n.nodeType===1){if(n.id==='detailRoot'||n.querySelector?.('#detailRoot'))detail=true;if(n.id==='spotList'||n.classList?.contains('spot-card'))cards=true}}for(const n of m.removedNodes){if(n.nodeType===1&&(n.id==='detailRoot'))removed=true}}
 if(detail)queueMicrotask(decorateDetail);if(cards)queueMicrotask(refreshCards);if(removed&&returnToCoupon){queueMicrotask(()=>{if(returnToCoupon&&!document.getElementById('detailRoot')){returnToCoupon=false;openWallet(tab)}})}});
 obs.observe(document.body,{subtree:true,childList:true});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&shade&&!shade.hidden){e.stopPropagation();closeOverlay()}});
 // If language changes or details render in-place without replacing the modal, reevaluate on detail click.
 document.addEventListener('click',e=>{if(e.target.closest?.('#detailRoot')&&!e.target.closest('.oshi-coupon-detail-btn'))setTimeout(decorateDetail,0)},true);
 badge();refreshCards();window.OSHI_COUPON_DEMO={getStatus:status,availableCount,openWallet,openCoupon,getDefinition:id=>defs[id]||null};
})();
