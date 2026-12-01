
/* Phase 7 — existing site APIs and datasets remain authoritative. Demo-only browser storage. */
(()=>{'use strict';
 const $=id=>document.getElementById(id);
 const ko=()=>document.documentElement.lang==='ko';
 const txt=(kr,jp)=>ko()?kr:jp;
 const LS_REV='oshimichi-demo-reviews-v1',LS_REQUEST='oshimichi-demo-artist-requests-v1';
 const read=(key,def)=>{try{const x=JSON.parse(localStorage.getItem(key)||'null');return x===null?def:x}catch(_){return def}};
 const write=(key,x)=>{try{localStorage.setItem(key,JSON.stringify(x));return true}catch(_){return false}};
 const allPlaces=()=>typeof demoPlaces!=='undefined'&&Array.isArray(demoPlaces)?demoPlaces:[];
 const place=id=>allPlaces().find(p=>p.id===id);
 const name=p=>ko()?(p.ko||p.nameKo||p.ja):(p.ja||p.nameJa||p.ko);
 // Localized review of the nine existing descriptions still containing Korean clauses in JA mode.
 // Keep official titles/proper names and all original Korean/source records unchanged.
 const improvedJapanese={
  tw_yongma:'「OOH-AHH하게」MVの撮影関連スポットとして紹介されています。撮影・貸切時には入場が制限される場合があります。',
  sk_namsan:'[未来日記_ep06] Dingo Music · 検証が必要：タワー本体が映る正確な場面。展望台料金の記録：大人29,000ウォン、子ども23,000ウォン。\nhttps://www.nseoultower.co.kr/',
  skz_011:'SKZ CODE Ep.73（走れハニ #1） · 予約関連情報：CatchTable。\n「全知的おせっかい視点」第344回（2025.04.26）に登場した飲食店ですが、出演者はZEROBASEONEであり、Stray Kidsではありません。',
  skz_019:'スターアベニューのStray Kidsハンドプリントに関するブログ資料。メンバー本人の訪問有無、および2026年の改装後にハンドプリントを見られるかは要確認。公式所在地はロッテ免税店明洞本店（乙支路30）と記載されています。',
  skz_020:'RACHA LOG Ep.15 · 検証が必要：店舗の看板（入口に赤いテント）。予約可否は店舗に要確認。',
  skz_021:'SKZ CODE Ep.37（SKZ サウナ #1）／Ep.38（SKZ サウナ #2）。料金の記録：日中は大人12,000ウォン（平日）・13,000ウォン（祝日・金～日）、子ども10,000・11,000ウォン。夜間は大人15,000・16,000ウォン。館内着2,000ウォン。Instagramの関連情報あり。',
  ive_003:'「全知的おせっかい視点」第194回（2022.04.09） · 原資料に記録あり · Instagram · ピラティスのレッスン後に立ち寄ったブランチカフェ。',
  ive_004:'［IVE LOG］ガウル FALL LOG · 訪問した支店の確認が必要。順番待ち関連情報：CatchTable。映像内で店舗名は明言されていません（道山店はCreatripの記事に基づく情報）。',
  ive_005:'ウォニョンのInstagram（関連記事） · 原資料に記録あり · 予約関連情報：CatchTable。ソン・ジョンウォンシェフ、ミシュラン1つ星に関する記載。'
 };
 for(const p of allPlaces())if(Object.prototype.hasOwnProperty.call(improvedJapanese,p.id))p.descriptionJa=improvedJapanese[p.id];

 const esc=s=>{const el=document.createElement('div');el.textContent=String(s??'');return el.innerHTML};
 let detailId=null,editing=null,modal=null,modalView='',currentCoupon='';
 const reviewItems=id=>{const d=read(LS_REV,{});return Array.isArray(d[id])?d[id]:[]};
 function getDetailId(root){const title=root.querySelector('#oshi-detail-title,#oshiUnifiedName,#detailTitle');const n=title?.textContent.trim();return allPlaces().find(p=>[p.ko,p.ja,p.nameKo,p.nameJa].includes(n))?.id||null}
 function reviewUI(id){
  const section=document.createElement('section');section.className='oshi-v7-review oshi-v8-review';section.dataset.spot=id;section.id='oshiV7Review';
  const header=document.createElement('div');header.className='oshi-v8-review-head';
  const heading=document.createElement('h3');const writeButton=document.createElement('button');writeButton.type='button';writeButton.className='oshi-v8-review-write';
  header.append(heading,writeButton);section.append(header);
  const list=document.createElement('div');list.className='oshi-v7-review-list';section.append(list);
  const more=document.createElement('button');more.type='button';more.className='oshi-v8-review-more';more.hidden=true;section.append(more);
  const form=document.createElement('form');form.noValidate=true;form.hidden=true;form.className='oshi-v8-review-form';
  const labelNick=document.createElement('label');labelNick.textContent=txt('닉네임','ニックネーム');const nick=document.createElement('input');nick.maxLength=35;nick.required=true;labelNick.append(nick);
  const labelStars=document.createElement('label');labelStars.textContent=txt('별점','評価');const stars=document.createElement('input');stars.type='hidden';stars.value='5';const starRow=document.createElement('div');starRow.className='oshi-v8-review-stars';starRow.setAttribute('role','group');starRow.setAttribute('aria-label',txt('별점','評価'));labelStars.append(starRow,stars);
  function paintStars(){const value=Number(stars.value);starRow.replaceChildren();for(let i=1;i<=5;i++){const b=document.createElement('button');b.type='button';b.className='oshi-v8-star';b.textContent=i<=value?'★':'☆';b.setAttribute('aria-label',txt(i+'점',i+'点'));b.setAttribute('aria-pressed',String(i===value));b.onclick=()=>{stars.value=String(i);paintStars()};starRow.append(b)}}
  const labelText=document.createElement('label');labelText.textContent=txt('방문 후기를 남겨주세요','訪問した感想をお聞かせください');const body=document.createElement('textarea');body.maxLength=1500;body.rows=3;body.required=true;labelText.append(body);
  const controls=document.createElement('div');controls.className='oshi-v7-review-btns';const send=document.createElement('button');send.type='submit';send.className='oshi-v7-primary';const cancel=document.createElement('button');cancel.type='button';controls.append(send,cancel);
  const status=document.createElement('div');status.setAttribute('role','status');form.append(labelNick,labelStars,labelText,controls,status);
  const note=document.createElement('small');note.textContent=txt('※ 현재 후기는 이 브라우저에만 저장되는 시연용 기능입니다.','※ 現在、このレビュー機能はデモ用です。投稿内容はこのブラウザにのみ保存されます。');section.append(form,note);
  let editing=null,expanded=false;
  function close(){form.hidden=true;editing=null;form.reset();stars.value='5';paintStars();status.textContent=''}
  function open(item){editing=item?.id||null;nick.value=item?.nick||'';body.value=item?.text||'';stars.value=String(item?.stars||5);form.hidden=false;paintStars();send.textContent=editing?txt('수정 저장','編集を保存'):txt('후기 등록','投稿する');nick.focus({preventScroll:true})}
  writeButton.textContent=txt('✎ 후기 작성','✎ レビューを書く');writeButton.onclick=()=>form.hidden?open(null):close();cancel.textContent=txt('취소','キャンセル');cancel.onclick=close;
  form.addEventListener('submit',e=>{e.preventDefault();const n=nick.value.trim(),v=body.value.trim();if(!n||!v){status.textContent=txt('닉네임과 후기를 입력해 주세요.','ニックネームとレビューを入力してください。');return}const store=read(LS_REV,{}),rows=Array.isArray(store[id])?store[id]:[];
   if(editing){const old=rows.find(r=>r.id===editing);if(old){old.nick=n;old.text=v;old.stars=Number(stars.value)}}else rows.push({id:'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),nick:n,text:v,stars:Number(stars.value),date:new Date().toISOString().slice(0,10)});
   store[id]=rows;if(!write(LS_REV,store)){status.textContent=txt('브라우저 저장소에 저장하지 못했어요.','ブラウザに保存できませんでした。');return}close();paint()});
  more.onclick=()=>{expanded=!expanded;paint()};
  function paint(){list.replaceChildren();const rows=reviewItems(id);heading.textContent='☏ '+txt('성지순례 후기','聖地巡礼レビュー')+' · '+rows.length;
   if(!rows.length){const p=document.createElement('p');p.textContent=txt('첫 번째 후기를 남겨보세요 ♡','最初のレビューを書いてみませんか？♡');list.append(p)}
   for(const r of (expanded?rows:rows.slice(-2)).slice().reverse()){const art=document.createElement('article');art.className='oshi-v7-review-entry';const title=document.createElement('strong');title.textContent=r.nick+' · '+'★'.repeat(Math.max(1,Math.min(5,Number(r.stars)||1)));const date=document.createElement('small');date.textContent=r.date||'';const desc=document.createElement('p');desc.textContent=r.text;const actions=document.createElement('div');actions.className='oshi-v7-review-btns';const edit=document.createElement('button');edit.type='button';edit.textContent=txt('후기 수정','編集する');edit.onclick=()=>open(r);const del=document.createElement('button');del.type='button';del.textContent=txt('후기 삭제','削除する');del.onclick=()=>{if(!confirm(txt('이 후기를 삭제할까요?','このレビューを削除しますか？')))return;const data=read(LS_REV,{});data[id]=(data[id]||[]).filter(x=>x.id!==r.id);if(write(LS_REV,data))paint()};actions.append(edit,del);art.append(title,date,desc,actions);list.append(art)}
   more.hidden=rows.length<=2;more.textContent=expanded?txt('최근 후기만 보기','最近のレビューのみ表示'):txt('전체 후기 보기','すべてのレビューを見る')}
  paintStars();paint();return section;
 }
 // Only link verified official booking/contact pages, never a generic site's home page as a booking link.
 const confirmedContacts={
  svt_009:{type:'phone',phone:'02-556-8700',source:'https://www.wolfgangssteakhouse.co.kr/page/location'}
 };
 function reservationUI(p){const cat=String(p.category||p.type||p.categoryKo||p.categoryJa||'').toLowerCase();const isFood=/식당|음식|restaurant|cafe|카페|焼肉|レストラン|飲食|중식|한식|일식/.test(cat)||['svt_009','svt_003','svt_002','skz_011','skz_002','ive_002'].includes(p.id);if(!isFood)return null;
  const box=document.createElement('section');box.className='oshi-v7-reserve';const title=document.createElement('strong');title.textContent=txt('예약 및 방문 안내','予約・来店案内');box.append(title);
  const known=confirmedContacts[p.id];if(known?.type==='phone'){const p1=document.createElement('p');p1.textContent=txt('공식 매장 안내에 등록된 문의 번호입니다. 예약 가능 여부를 직접 확인해 주세요.','公式店舗案内に掲載されている電話番号です。予約の可否は直接ご確認ください。');const call=document.createElement('a');call.href='tel:'+known.phone.replace(/[^0-9+]/g,'');call.textContent=txt('전화로 문의하기','電話で問い合わせる')+' · '+known.phone;const source=document.createElement('a');source.href=known.source;source.target='_blank';source.rel='noopener noreferrer';source.textContent=txt('공식 매장 안내','公式店舗案内');box.append(p1,call,document.createTextNode(' · '),source)}else{const p1=document.createElement('p');p1.textContent=txt('예약 가능 여부는 매장에 직접 확인해 주세요.','予約の可否については、店舗に直接ご確認ください。');box.append(p1);const phone=String(p.phone||'').trim();if(/^\+?[0-9() -]{8,24}$/.test(phone)){const call=document.createElement('a');call.href='tel:'+phone.replace(/[^0-9+]/g,'');call.textContent=txt('등록된 매장 번호로 문의하기','登録されている店舗番号に問い合わせる')+' · '+phone;box.append(call)}}return box}
 function updateDetail(){const root=$('detailRoot');if(!root){detailId=null;return}const id=getDetailId(root);if(!id)return;if(detailId!==id)editing=null;detailId=id;
  const panel=root.querySelector('.oshi-detail-panel,.detail-dialog,.oshi-unified-dialog')||root.firstElementChild;if(!panel)return;
  const prior=root.querySelector('#oshiV7Review');if(!prior||prior.dataset.spot!==id){prior?.remove();const p=place(id);if(!p)return;const reservation=reservationUI(p);root.querySelector('#oshiV7Reservation')?.remove();if(reservation){reservation.id='oshiV7Reservation';panel.append(reservation)}panel.append(reviewUI(id))}
 }
 function refreshLocale(){const info=$('oshiV7ComingTitle'),foot=$('oshiV7ComingText'),button=$('oshiV7RequestOpen');if(info)info.textContent=txt('새로운 아티스트 추가 예정','新しいアーティストを追加予定');if(foot)foot.textContent=txt('더 많은 최애의 성지를 만나보세요!','もっとたくさんの推しの聖地へ！');if(button)button.textContent=txt('아티스트 추가 요청','アーティスト追加リクエスト');if($('detailRoot')){const current=detailId;const review=$('oshiV7Review');review?.remove();$('oshiV7Reservation')?.remove();detailId=null;updateDetail();detailId=current}if(modal&&!modal.hidden){const prev=[...modal.querySelectorAll('input,textarea')].map(e=>e.value);showRequest();[...modal.querySelectorAll('input,textarea')].forEach((e,i)=>{e.value=prev[i]||''})}}
 function showRequest(){modal?.remove();modal=document.createElement('div');modal.className='oshi-v7-modal-shade';modal.id='oshiV7RequestShade';modal.innerHTML='<div class="oshi-v7-modal" role="dialog" aria-modal="true"><h3></h3><form><label><span></span><input required maxlength="90"></label><label><span></span><textarea maxlength="700"></textarea></label><label><span></span><textarea maxlength="900"></textarea></label><small></small><div class="oshi-v7-modal-actions"><button type="submit" class="oshi-v7-primary"></button><button type="button" class="oshi-v7-dismiss"></button></div><p role="status"></p></form></div>';document.body.append(modal);
  const dlg=modal.firstElementChild;dlg.querySelector('h3').textContent=txt('아티스트 추가 요청','アーティスト追加リクエスト');const labels=dlg.querySelectorAll('label span');[txt('아티스트 또는 그룹명','アーティスト・グループ名'),txt('추가 희망 이유 (선택)','リクエスト理由（任意）'),txt('알고 있는 장소 또는 출처 (선택)','関連スポット・出典（任意）')].forEach((s,i)=>labels[i].textContent=s);
  dlg.querySelector('small').textContent=txt('※ 이 요청은 현재 브라우저에만 저장되며 운영자에게 전송되지 않습니다.','※ リクエストはこのブラウザにのみ保存され、運営者には送信されません。');dlg.querySelector('[type="submit"]').textContent=txt('요청 저장','リクエストを保存');dlg.querySelector('.oshi-v7-dismiss').textContent=txt('닫기','閉じる');dlg.querySelector('.oshi-v7-dismiss').onclick=()=>modal.remove();modal.addEventListener('click',e=>{if(e.target===modal)modal.remove()});dlg.querySelector('form').addEventListener('submit',e=>{e.preventDefault();const fields=dlg.querySelectorAll('input,textarea');const name=fields[0].value.trim();if(!name)return;const data=read(LS_REQUEST,[]);if(!Array.isArray(data))return;data.push({name,reason:fields[1].value.trim(),source:fields[2].value.trim(),date:new Date().toISOString()});dlg.querySelector('[role="status"]').textContent=write(LS_REQUEST,data)?txt('이 브라우저에 요청을 저장했어요.','このブラウザにリクエストを保存しました。'):txt('저장하지 못했어요.','保存できませんでした。')});dlg.querySelector('input').focus({preventScroll:true})
 }
 $('oshiV7RequestOpen')?.addEventListener('click',showRequest);
 // Stored course conditions: offer a safe route back to original editable options without rewriting saved data.
 function setupEdit(){const page=$('oshiStep06');if(!page)return;let panel=$('oshiV7Rebook');if(!panel){panel=document.createElement('section');panel.id='oshiV7Rebook';panel.className='oshi-v7-rebook oshi-rebook-v2';$('step06Contents')?.insertAdjacentElement('beforebegin',panel)}
  const origin=$('originSelect'),manual=$('manualArea'),transport=$('modeSelect')||$('travelMode');
  const previousOpen=panel.dataset.ready==='true'&&panel.dataset.expanded==='true';panel.dataset.ready='true';panel.dataset.expanded=String(previousOpen);
  panel.replaceChildren();const header=document.createElement('button');header.type='button';header.className='oshi-rebook-toggle';header.setAttribute('aria-expanded',String(previousOpen));
  const headTitle=document.createElement('strong');headTitle.textContent='⚙ '+txt('코스 조건 변경','コース条件の変更');const chevron=document.createElement('span');chevron.className='oshi-rebook-chevron';chevron.textContent='⌄';header.append(headTitle,chevron);panel.append(header);
  const badgeRow=document.createElement('div');badgeRow.className='oshi-rebook-badges';
  const tag=(icon,title,value)=>{const badge=document.createElement('span');badge.className='oshi-rebook-badge';badge.textContent=icon+' '+title+' · '+(value||'—');badgeRow.append(badge)};
  tag('⌖',txt('출발 위치','出発地点'),origin?.selectedOptions?.[0]?.textContent);tag('▤',txt('방문 지역','訪問エリア'),manual?.selectedOptions?.[0]?.textContent);tag('🚇',txt('이동 수단','移動手段'),transport?.selectedOptions?.[0]?.textContent);panel.append(badgeRow);
  const content=document.createElement('div');content.className='oshi-rebook-collapse';content.hidden=!previousOpen;
  const controls=document.createElement('div');controls.className='oshi-v7-rebook-controls oshi-rebook-fields';
  const makeSelect=(source,labelText,icon)=>{if(!source)return null;const label=document.createElement('label');label.className='oshi-rebook-field';const title=document.createElement('span');title.textContent=icon+' '+labelText;const sel=document.createElement('select');for(const src of source.options){const op=document.createElement('option');op.value=src.value;op.textContent=src.textContent;sel.append(op)}sel.value=source.value;label.append(title,sel);controls.append(label);return sel};
  const newOrigin=makeSelect(origin,txt('출발 위치 변경','出発地点を変更'),'⌖');const newArea=makeSelect(manual,txt('선택 지역 변경','エリアを変更'),'▤');
  const actions=document.createElement('div');actions.className='oshi-rebook-actions';const edit=document.createElement('button');edit.type='button';edit.className='oshi-rebook-primary';edit.textContent='↻ '+txt('다시 추천받기','コースを再提案する');edit.onclick=()=>{if(newOrigin&&origin){origin.value=newOrigin.value;origin.dispatchEvent(new Event('change',{bubbles:true}))}if(newArea&&manual){manual.value=newArea.value;manual.dispatchEvent(new Event('change',{bubbles:true}))}$('step06Edit')?.click()};
  const back=document.createElement('button');back.type='button';back.className='oshi-rebook-secondary';back.textContent=txt('기존 코스 유지','元のコースを維持する');back.onclick=()=>{if(newOrigin&&origin)newOrigin.value=origin.value;if(newArea&&manual)newArea.value=manual.value;content.hidden=true;header.setAttribute('aria-expanded','false');panel.dataset.expanded='false'};
  actions.append(edit,back);const note=document.createElement('small');note.className='oshi-rebook-footnote';note.textContent=txt('기존에 저장한 코스는 그대로 유지돼요.','保存済みのコースはそのまま残ります。');content.append(controls,actions,note);panel.append(content);
  header.onclick=()=>{const open=content.hidden;content.hidden=!open;header.setAttribute('aria-expanded',String(open));panel.dataset.expanded=String(open)};
 }
 // Improve detail button without replacing existing detail handler. Existing buttons remain authoritative.
 function cards(){const list=$('spotList');if(!list)return;for(const card of list.querySelectorAll('.spot-card')){const existing=card.querySelector('.oshi-v7-detail-action');if(existing)continue;const native=Array.from(card.querySelectorAll('button')).find(b=>/詳細|상세|더 보기/.test(b.textContent)&&!b.classList.contains('save-spot'));
   if(!native)continue;native.classList.add('oshi-v7-detail-action');native.textContent=txt('장소 상세정보 보기 ↗','スポットの詳細を見る ↗');native.style.minHeight='44px';native.style.width='100%';}
 }
 // Show existing, locally defined coupon benefits on both direct and automatic course results.
 function routeCoupons(){const api=window.OSHI_COUPON_DEMO;if(!api?.getDefinition)return;
  // Only decorate result/confirmed-route cards; never touch STEP 03 promotional coupons.
  for(const rootId of ['courseResult','step06Contents']){const root=$(rootId);if(!root)continue;
   for(const el of root.querySelectorAll('.oshi-course-spot,.course-item,.step06-stop')){
    const heading=el.querySelector('.oshi-course-spot-name,.course-main > b,.course-main > strong,.step06-stop > div > b');
    const displayName=heading?.textContent?.trim();
    if(!displayName)continue;
    const p=allPlaces().find(x=>api.getDefinition(x.id)&&[x.ko,x.ja,x.nameKo,x.nameJa].some(n=>n&&n===displayName));
    let tag=el.querySelector('.oshi-v7-route-coupon');
    if(!p){tag?.remove();continue;}
    const data=api.getDefinition(p.id);if(!data)continue;
    if(!tag){tag=document.createElement('div');tag.className='oshi-v7-route-coupon';}
    tag.dataset.placeId=p.id;
    // Keep all existing route details, markers, controls and direction links untouched.
    let label=tag.querySelector('.oshi-v7-route-coupon-label');
    if(!label){label=document.createElement('span');label.className='oshi-v7-route-coupon-label';tag.append(label);}
    label.textContent='🎟 '+data.value+' · '+(ko()?data.ko:data.ja);
    let demo=tag.querySelector('.oshi-v7-route-coupon-demo');
    if(!demo){demo=document.createElement('small');demo.className='oshi-v7-route-coupon-demo';tag.append(demo);}
    demo.textContent=txt('시연용','デモ用');
    let btn=tag.querySelector('button');
    if(!btn){btn=document.createElement('button');btn.type='button';tag.append(btn);}
    btn.textContent=txt('쿠폰 보기','クーポンを見る');
    btn.onclick=()=>api.openCoupon(p.id);
    const holder=el.querySelector('.course-main')||(el.classList.contains('step06-stop')?el.querySelector(':scope > div:not(.step06-number)'):null);
    if(holder&&tag.parentElement!==holder)holder.append(tag);
   }
  }
 }
 // Queue observation only for new nodes so it never loops on its own DOM edits.
 let pending=false;function schedule(){if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;cards();updateDetail();routeCoupons()})}
 const observer=new MutationObserver(ms=>{if(ms.some(m=>Array.from(m.addedNodes).some(n=>n.nodeType===1&&(n.id==='detailRoot'||n.classList?.contains('spot-card')||n.classList?.contains('oshi-course-spot')||n.classList?.contains('course-item')||n.classList?.contains('step06-stop')||n.querySelector?.('#detailRoot,.spot-card,.oshi-course-spot,.course-item,.step06-stop')))))schedule()});observer.observe(document.body,{subtree:true,childList:true});
 $('langSwitch')?.addEventListener('click',()=>setTimeout(()=>{refreshLocale();cards();setupEdit()},130));
 $('step06Edit')?.addEventListener('click',()=>setTimeout(setupEdit,40));
 $('step06Back')?.addEventListener('click',()=>setTimeout(setupEdit,40));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&modal){modal.remove();modal=null}});
 refreshLocale();setupEdit();schedule();routeCoupons();
 window.OSHI_V7={getReviewCount:id=>reviewItems(id).length,openArtistRequest:showRequest};
})();

