
(function(){
 const select=document.getElementById('originSelect');
 const cfg=document.querySelector('#course .course-config');
 if(!select||!cfg)return;
 const gpsOption=select.querySelector('option[value="current"]');
 const placeholder=select.querySelector('option[value=""]');
 const create=document.getElementById('createCourse');
 const languageButton=document.getElementById('langSwitch');
 const ko=()=>document.documentElement.lang==='ko';
 const phrase=(kr,jp)=>ko()?kr:jp;
 const hasGps=()=>window.OSHI_GPS_VERIFIED===true&&typeof userPosition!=='undefined'&&userPosition&&Number.isFinite(userPosition.lat)&&Number.isFinite(userPosition.lng);
 const status=document.createElement('div');status.className='oshi-origin-feedback';status.setAttribute('role','status');status.setAttribute('aria-live','polite');
 const glyph=document.createElement('span');glyph.className='oshi-origin-glyph';glyph.setAttribute('aria-hidden','true');glyph.textContent='⌖';
 const copy=document.createElement('span');copy.className='oshi-origin-copy';
 const message=document.createElement('span');message.className='oshi-origin-message';
 const explanation=document.createElement('span');explanation.className='oshi-origin-explanation';
 copy.append(message,explanation);
 const refresh=document.createElement('button');refresh.type='button';
 status.append(glyph,copy,refresh);
 // Position the existing GPS button directly below departure selection, not after the full settings grid.
 const originLabel=select.closest('label');
 if(originLabel)select.insertAdjacentElement('afterend',status);
 const initiallyUnselected=!select.value;
 if(placeholder)placeholder.remove();
 if(initiallyUnselected)select.value='current';
 let gpsError='';
 function update(){
  if(gpsOption)gpsOption.textContent=phrase('현재 위치(GPS)','現在地（GPS）');
  refresh.textContent=phrase('위치 확인','現在地を確認');
  status.hidden=select.value!=='current';
  if(select.value==='current'){
   if(hasGps()){
    status.dataset.mode='gps';
    message.textContent=phrase('✓ 현재 위치 확인 완료','✓ 現在地の確認が完了しました');
    explanation.textContent=phrase('GPS 출발 위치가 설정되었어요.','GPSの出発地点を設定しました。');
   }else if(refresh.disabled){
    status.dataset.mode='loading';
    message.textContent=phrase('현재 위치를 확인하고 있어요.','現在地を確認しています。');
    explanation.textContent=phrase('잠시만 확인해 주세요.','位置情報を取得しています。');
   }else if(gpsError){
    status.dataset.mode='error';
    message.textContent=phrase('위치를 확인할 수 없어요. 다시 시도하거나 출발 지역을 선택해 주세요.','現在地を確認できません。再試行するか出発エリアを選択してください。');
    explanation.textContent='';
   }else{
    status.dataset.mode='warn';
    message.textContent=phrase('현재 위치 미확인','現在地未確認');
    explanation.textContent=phrase('GPS로 출발 위치를 설정해 보세요.','GPSで出発地点を設定しましょう。');
   }
  }else{status.dataset.mode='area';message.textContent='';explanation.textContent=''}
 }
 refresh.addEventListener('click',()=>{
  if(hasGps()){gpsError='';select.value='current';update();select.dispatchEvent(new Event('change',{bubbles:true}));return}
  if(!window.isSecureContext){gpsError=phrase('GPS는 HTTPS 또는 localhost 환경에서만 사용할 수 있어요. 지역을 선택해 주세요.','GPSはHTTPSまたはlocalhostでのみ使えます。地域を選択してください。');update();return}
  if(!navigator.geolocation){gpsError=phrase('이 브라우저에서는 GPS를 사용할 수 없어요.','このブラウザではGPSを使用できません。');update();return}
  gpsError='';refresh.disabled=true;update();
  navigator.geolocation.getCurrentPosition(position=>{
   userPosition={lat:position.coords.latitude,lng:position.coords.longitude};window.OSHI_GPS_VERIFIED=true;
   select.value='current';refresh.disabled=false;update();
   window.dispatchEvent(new Event('oshi-gps-updated'));
   select.dispatchEvent(new Event('change',{bubbles:true}));
  },error=>{
   refresh.disabled=false;gpsError=error.code===1?phrase('위치 권한이 거부됐어요. 브라우저 설정을 변경하거나 지역을 선택해 주세요.','位置情報が拒否されました。ブラウザ設定を変更するか地域を選択してください。'):phrase('위치를 확인할 수 없어요. 지역을 선택해 주세요.','位置を取得できませんでした。地域を選択してください。');
   update();
  },{enableHighAccuracy:true,timeout:12000,maximumAge:60000});
 });
 select.addEventListener('change',()=>{gpsError='';update()});
 window.addEventListener('oshi-gps-updated',()=>{if(hasGps()&&!select.value)select.value='current';update()});
 // Validate the departure right beside the clicked button: silently scrolling to
 // a distant GPS status used to make the action appear completely unresponsive.
 // Never invent a GPS location or silently use city hall as the departure.
 const createMessage=document.createElement('p');
 createMessage.id='oshiCreateCourseMessage';
 createMessage.className='oshi-course-create-message';
 createMessage.setAttribute('role','status');
 createMessage.setAttribute('aria-live','polite');
 createMessage.hidden=true;
 if(create){
  create.insertAdjacentElement('afterend',createMessage);
  create.setAttribute('aria-describedby','oshiCreateCourseMessage');
 }
 function clearCreateMessage(){createMessage.hidden=true;createMessage.textContent='';select.removeAttribute('aria-invalid')}
 function explainCreateMessage(){
  const gpsMissing=select.value==='current'&&!hasGps();
  createMessage.textContent=gpsMissing
   ?phrase('현재 위치가 확인되지 않았어요. GPS 위치를 확인하거나 출발 지역을 선택해 주세요.','現在地を取得できていません。GPSを確認するか、出発エリアを選んでください。')
   :phrase('출발 위치를 먼저 선택해 주세요. 위의 출발 위치에서 지역을 고르거나 GPS 위치를 확인하면 코스를 만들 수 있어요.','先に出発地点を選んでください。出発地点からエリアを選ぶか、GPSで現在地を確認するとコースを作れます。');
  createMessage.hidden=false;
  select.setAttribute('aria-invalid','true');
  createMessage.scrollIntoView({block:'nearest',behavior:'smooth'});
 }
 // Existing FREE create handler must still run for a valid region.
 if(create)create.addEventListener('click',event=>{
  if(!select.value||(select.value==='current'&&!hasGps())){
   event.preventDefault();event.stopImmediatePropagation();update();explainCreateMessage();
  }else clearCreateMessage();
 },true);
 select.addEventListener('change',clearCreateMessage);
 if(languageButton)languageButton.addEventListener('click',()=>queueMicrotask(()=>{
  if(!createMessage.hidden)explainCreateMessage();
 }));
 // Steps and language can change without any new GPS reading.
 if(typeof showPage==='function'){
  const old=showPage;
  showPage=function(){const result=old.apply(this,arguments);if(arguments[0]==='course'){if(hasGps()&&!select.value)select.value='current';update()}return result};
 }
 if(languageButton)languageButton.addEventListener('click',()=>queueMicrotask(update));
 if(gpsOption){
  const normalizeGpsLabel=()=>{const wanted=phrase('현재 위치(GPS)','現在地（GPS）');if(gpsOption.textContent!==wanted)gpsOption.textContent=wanted};
  new MutationObserver(normalizeGpsLabel).observe(gpsOption,{childList:true,subtree:true,characterData:true});
 }
 update();
})();
