
/* V6 UI: existing data, coupons, map links and selection storage remain authoritative. */
(()=>{'use strict';
 const schoolIds=new Set(['sk_jungang','jungang']);
 const coupons={tw_kimkyeongja:['TWICE','FREE DRINK','음료수 1캔 서비스','缶ドリンク1本無料'],tw_yongma:['TWICE','30% OFF','입장료 30% 할인','入場料30％OFF'],ive_003:['IVE','₩3,000 OFF','전 메뉴 3,000원 할인','全メニュー3,000ウォンOFF'],ive_002:['IVE','FREE SELF BAR','셀프바 1인 무료 제공','セルフバー1名分無料'],skz_011:['Stray Kids','FREE MENU','돼지고기튀김 1인분 무료','豚肉の唐揚げ（1人前）無料'],skz_002:['Stray Kids','FREE DRINK','사이다 또는 콜라 1캔 무료','サイダーまたはコーラ1缶無料'],skz_022:['Stray Kids','FREE RENTAL','볼링화 무료 대여(최대 2인)','ボウリングシューズ無料レンタル（最大2名）'],svt_009:['SEVENTEEN','FREE DRINK','에스프레소·아메리카노·티 중 1잔 무료','エスプレッソ・アメリカーノ・ティーのいずれか1杯無料'],svt_003:['SEVENTEEN','FREE DRINK','콜라 또는 사이다 1캔 무료','コーラまたはサイダー1缶無料'],svt_002:['SEVENTEEN','FREE MENU','볶음밥 1인분 무료','チャーハン（1人前）無料']};
 const ja=()=>document.documentElement.lang!=='ko';const msg=(j,k)=>ja()?j:k;
 const byId=id=>typeof demoPlaces!=='undefined'?demoPlaces.find(p=>p.id===id):null;
 const locName=p=>p.ko||p.nameKo||p.ja||p.nameJa||'';
 const names=p=>[p.ko,p.ja,p.nameKo,p.nameJa].filter(Boolean);
 const matchCard=card=>{if(typeof demoPlaces==='undefined')return null;const id=card.dataset.oshiSpotId;if(id){const found=demoPlaces.find(p=>p.id===id);if(found)return found}const n=card.querySelector('.spot-title,h3')?.textContent?.trim();return n?demoPlaces.find(p=>names(p).includes(n)):null};
 function locationLinks(p){
  if(!p)return null;const wrap=document.createElement('div');wrap.className='oshi-v6-map-links';
  const name=locName(p),address=p.address||p.addressKo||'';
  const coords=Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lng))&&p.lat!=null&&p.lng!=null;
  const target=(type,url)=>{const a=document.createElement('a');a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.className='v6-'+type;a.textContent=type==='kakao'?'KAKAO MAP':type==='naver'?'NAVER MAP':'Google Maps';a.title=msg('地図サービスで場所を確認','지도 앱에서 장소 확인');wrap.append(a)};
  target('kakao',coords?'https://map.kakao.com/link/map/'+encodeURIComponent(name)+','+p.lat+','+p.lng:'https://map.kakao.com/link/search/'+encodeURIComponent(name+' '+address));
  target('naver',window.OSHI_NAVER_PLACE_SEARCH.url(p));
  target('google','https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(coords?p.lat+','+p.lng:name+' '+address));
  return wrap;
 }
 function routeLinks(a,b,mode){if(!a||!b||!window.OSHI_MAP_LINKS)return null;
  const els=window.OSHI_MAP_LINKS.build(a,b,mode==='walk'?'walk':'transit',!ja());if(!els.length)return null;
  const wrap=document.createElement('div');wrap.className='oshi-v6-map-links';els.forEach((el,i)=>{el.classList.add(['v6-kakao','v6-naver','v6-google'][i]);wrap.append(el)});return wrap;
 }
 function selected(id){return typeof favorites!=='undefined'&&favorites.includes(id)}
 function reflectCard(card,p){const btn=card.querySelector('.save-spot');if(!btn)return;const on=selected(p.id);card.dataset.oshiSpotId=p.id;card.classList.toggle('oshi-v6-picked',on);const label=on?msg('♥ コースに追加済み','♥ 코스에 담았어요'):msg('♡ コースに追加','♡ 코스에 담기');if(btn.textContent!==label)btn.textContent=label;btn.setAttribute('aria-pressed',String(on));}
 function decorateCards(){const list=document.getElementById('spotList');if(!list)return;
  list.querySelectorAll('.spot-card').forEach(card=>{const p=matchCard(card);if(!p)return;
   if(schoolIds.has(p.id)){card.remove();return}reflectCard(card,p);
   const info=coupons[p.id],old=card.querySelector('.oshi-v6-coupon');if(!info){old?.remove();return}
   let box=old;if(!box){box=document.createElement('div');box.className='oshi-v6-coupon';const insert=card.querySelector('.spot-address');(insert||card.querySelector('.spot-meta')||card.querySelector('.spot-title'))?.insertAdjacentElement('afterend',box)}
   const state=window.OSHI_COUPON_DEMO?.getStatus(p.id)||'new';const title=msg('OSHIMICHI 限定特典','OSHIMICHI 특별 혜택');const benefit=ja()?info[3]:info[2];
   const stateText=state==='new'?msg('クーポンを受け取る','쿠폰 받기'):msg('マイクーポンを見る','나의 쿠폰함에서 확인하기');
   if(box.dataset.locale===(ja()?'ja':'ko')&&box.dataset.state===state)return;
   box.dataset.locale=ja()?'ja':'ko';box.dataset.state=state;box.replaceChildren();
   const copy=document.createElement('div');copy.className='oshi-v6-coupon-copy';const headline=document.createElement('small');headline.textContent='🎟 '+title+' · '+msg('デモ','시연용');const big=document.createElement('strong');big.textContent=info[1];const desc=document.createElement('small');desc.textContent=benefit;copy.append(headline,big,desc);
   const button=document.createElement('button');button.type='button';button.textContent=stateText;button.onclick=()=>{if(state==='new')window.OSHI_COUPON_DEMO?.openCoupon?.(p.id);else window.OSHI_COUPON_DEMO?.openWallet?.(state==='used'?'used':'issued')};box.append(copy,button);
  });
 }
 // Existing direct save handler only adds. Convert to reversible selection, no new storage keys.
 document.addEventListener('click',e=>{const btn=e.target.closest?.('#spotList .spot-card .save-spot');if(!btn)return;
  const card=btn.closest('.spot-card'),p=byId(card?.dataset.oshiSpotId);if(!p||btn.dataset.busy==='1')return;
  e.preventDefault();e.stopImmediatePropagation();btn.dataset.busy='1';
  if(selected(p.id))favorites=favorites.filter(id=>id!==p.id);else favorites.push(p.id);
  if(typeof save==='function')save();reflectCard(card,p);
  if(!selected(p.id)){ /* unselect: keep the button stable */ }else{window.OSHI_V81?.burst?.(btn);}
  card.classList.remove('oshi-v8-flash');void card.offsetWidth;card.classList.add('oshi-v8-flash');
  setTimeout(()=>card.classList.remove('oshi-v8-flash'),700);
  // Keep legacy dependent counters / map / course selections synchronized.
  setTimeout(()=>{if(typeof renderSpots==='function')renderSpots();setTimeout(()=>{decorateCards()},25);if(typeof renderFavorites==='function'&&document.getElementById('favoriteList'))renderFavorites()},670);
 },true);
 function decorateDetail(){const root=document.getElementById('detailRoot');if(!root)return;
  const h=root.querySelector('#oshi-detail-title,#oshiUnifiedName,#detailTitle');const text=h?.textContent?.trim();const p=text&&typeof demoPlaces!=='undefined'?demoPlaces.find(x=>names(x).includes(text)):null;
  if(!p)return;
  let tools=root.querySelector('.oshi-v6-detail-course');const entry=root.querySelector('.oshi-detail-panel,.detail-dialog,.oshi-unified-dialog')||root.firstElementChild;if(!entry)return;
  if(!tools){tools=document.createElement('div');tools.className='oshi-v6-detail-course';const close=entry.querySelector('.detail-close,.oshi-detail-close');if(close)close.insertAdjacentElement('afterend',tools);else entry.prepend(tools)}
  // Do not duplicate native save action. Move it into the top-row wrapper if available.
  const native=root.querySelector('.oshi-detail-heart,.oshi-original-fav,.detail-save,.oshi-unified-heart');
  if(native&&!native.hidden&&getComputedStyle(native).display!=='none'&&native.parentElement!==tools)tools.append(native);
  if(native&&native.parentElement===tools){const on=selected(p.id);native.title=on?msg('コースから削除','코스에서 제외'):msg('コースに追加','코스에 담기');native.setAttribute('aria-label',native.title)}
  // Remove only the source-check date rows, not real visit dates.
  root.querySelectorAll('.oshi-detail-rows>*,.detail-grid>div').forEach(row=>{const head=row.querySelector('b,strong')?.textContent?.trim()||'';if(/^(出典確認日|출처 확인일|最終確認日|마지막 확인일)$/.test(head))row.remove()});
  if(!root.querySelector('.oshi-v6-detail-links')){const wrap=locationLinks(p);wrap.classList.add('oshi-v6-detail-links');wrap.querySelectorAll('a[href]').forEach(link=>{const host=new URL(link.href).hostname;if(Array.from(root.querySelectorAll('a[href]')).some(old=>{try{return new URL(old.href).hostname===host}catch(e){return false}}))link.remove()});if(!wrap.children.length)return;const target=root.querySelector('.place-actions,.oshi-detail-bottom,.oshi-detail-rows')||entry;target.append(wrap)}
 }
 function decoratePopup(){/* Intentionally compact: external-map shortcuts remain in the map tab and route views. */}
 function decorateRoutes(){const out=document.getElementById('step06Contents');if(out){out.querySelectorAll('.step06-stop').forEach(el=>{if(/중앙고등학교|中央高等学校/.test(el.textContent)&&!el.querySelector('.oshi-v6-removed')){const warn=document.createElement('p');warn.className='oshi-v6-removed';warn.textContent=msg('このスポットは現在提供していません。コースを編集してください。','현재 제공하지 않는 장소입니다. 코스를 수정해 주세요.');el.append(warn)}const txt=el.textContent;const p=typeof demoPlaces!=='undefined'?demoPlaces.find(x=>names(x).some(n=>n&&txt.includes(n))):null;if(!p||el.querySelector('.oshi-v6-map-links'))return;const links=locationLinks(p);links.querySelectorAll('a').forEach(a=>{if(Array.from(el.querySelectorAll('a[href]')).some(b=>{try{return new URL(b.href).hostname===new URL(a.href).hostname}catch(e){return false}}))a.remove()});if(links.children.length)el.append(links)})}}
 function retranslate(){const make=document.getElementById('createCourse');const auto=document.getElementById('oshiAutoBuild');
   for(const [button,kind] of [[make,'direct'],[auto,'auto']]){if(!button)continue;let hint=document.getElementById(kind==='direct'?'oshiV6DirectHint':'oshiV6AutoHint');if(!hint){hint=document.createElement('p');hint.id=kind==='direct'?'oshiV6DirectHint':'oshiV6AutoHint';hint.className='oshi-v6-mode-hint';button.parentElement?.insertAdjacentElement('beforebegin',hint)}const txt=kind==='direct'?msg('行きたいスポットを自分で選ぶと、効率的な訪問順を提案します。','가고 싶은 장소를 직접 선택하면 효율적인 방문 순서를 추천해 드려요.'):msg('どこから巡ればよいか迷ったら、旅行条件に合った聖地巡礼コースを提案します。','어디부터 방문해야 할지 고민된다면, 여행 조건에 맞는 성지순례 코스를 추천받아 보세요.');if(hint.textContent!==txt)hint.textContent=txt}
 const n=document.getElementById('oshiPhase2Selected');if(n)n.hidden=true;const mapDesc=document.querySelector('#spotMapDesc,#spotDesc');if(mapDesc)mapDesc.textContent=msg('位置情報を使って近くの聖地を探し、行きたいスポットをコースに追加しましょう。','위치 정보를 이용해 가까운 성지를 찾고, 가고 싶은 장소를 코스에 담아 보세요.');
   // Existing user-visible labels only; never touch IDs, localStorage or venue source strings.
   const map={'お気に入り':msg('コースに追加したスポット','코스에 담은 장소'),'즐겨찾기':msg('コースに追加したスポット','코스에 담은 장소')};
   document.querySelectorAll('#navFavorites .oshi-quick-text').forEach(el=>{const val=msg('コースに追加したスポット','코스에 담은 장소');if(el.textContent!==val)el.textContent=val});
   const desc=document.querySelector('#courseModeDescription,.oshi-course-mode-desc');if(desc){desc.textContent=msg('行きたいスポットを自分で選ぶと、効率的な訪問順を提案します。','가고 싶은 장소를 직접 선택하면 효율적인 방문 순서를 추천해 드려요.')}
 }
 let scheduled=false;const refresh=()=>{if(scheduled)return;scheduled=true;requestAnimationFrame(()=>{scheduled=false;decorateCards();decorateDetail();decoratePopup();decorateRoutes();retranslate()})};
 // Updates when original STEP 03 renderer and coupon controller replace content.
 const obs=new MutationObserver(mutations=>{let relevant=false;for(const m of mutations){if(m.type==='childList'&&m.addedNodes.length){if(m.target.closest?.('#spotList,#detailRoot,#step06Contents,.leaflet-popup')||Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.id==='detailRoot'||n.id==='spotList'||n.id==='step06Contents'||n.classList?.contains('spot-card')||n.classList?.contains('leaflet-popup')))){relevant=true;break}}}if(relevant)refresh()});
 obs.observe(document.body,{subtree:true,childList:true});
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(refresh,80));
 // Map selection is a visual focus, not an edit to the saved course selection.
 if(typeof updateMap==='function'){const original=updateMap;updateMap=function(...args){const result=original.apply(this,args);try{if(typeof markers!=='undefined')markers.forEach(marker=>{marker.on('popupopen',()=>{document.querySelectorAll('#spotList .spot-card').forEach(el=>el.classList.toggle('oshi-v6-mapfocus',el.dataset.oshiSpotId===marker.placeId))});marker.on('popupclose',()=>{document.querySelectorAll('#spotList .spot-card.oshi-v6-mapfocus').forEach(el=>el.classList.remove('oshi-v6-mapfocus'))})})}catch(e){}return result};}
 if(typeof renderSpots==='function'){const oldRender=renderSpots;renderSpots=function(...args){const value=oldRender.apply(this,args);queueMicrotask(decorateCards);return value}}
 const oldFilter=typeof filteredPlaces==='function'?filteredPlaces:null;
 if(oldFilter){filteredPlaces=function(...args){return oldFilter.apply(this,args).filter(p=>!schoolIds.has(p.id))}}
 if(typeof demoPlaces!=='undefined')for(let i=demoPlaces.length-1;i>=0;i--)if(schoolIds.has(demoPlaces[i].id))demoPlaces.splice(i,1);
 // Retain historical entry but identify it as no longer provided.
 const historical=document.getElementById('step06Contents');if(historical)for(const el of historical.querySelectorAll('.step06-stop'))if(/중앙고등학교|中央高等学校/.test(el.textContent)&&!el.querySelector('.oshi-v6-removed')){const x=document.createElement('p');x.className='oshi-v6-removed';x.textContent=msg('このスポットは現在提供していません。保存済みコースから編集できます。','현재 제공하지 않는 장소입니다. 저장된 코스에서 수정할 수 있어요.');el.append(x)}
 refresh();
 window.OSHI_V6_REFRESH=refresh;
})();
