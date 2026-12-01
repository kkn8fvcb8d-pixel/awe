
(function(){
 const refresh=()=>{
  const ja=document.documentElement.lang==='ja';
  for(const [id,kind] of [['oshiSaveFree','free'],['oshiSavePremium','premium']]){
   const btn=document.getElementById(id);if(!btn)continue;
   btn.textContent=kind==='free'?(ja?'♡ 基本コースをマイコースに保存':'♡ 기본 코스를 나의 코스에 저장'):(ja?'✦ おまかせコースをマイコースに保存':'✦ 추천 코스를 나의 코스에 저장');
   let note=document.getElementById(id+'Note');if(!note){note=document.createElement('p');note.id=id+'Note';note.className='oshi-shared-save-note';btn.parentElement.insertAdjacentElement('afterend',note)}
   note.textContent=ja?'ここで保存すると、訪問順の確定と同じSTEP 05の「マイコース」に保存されます。同じ内容は重複保存しません。以前の保存リストは引き続き参照できます。':'이 버튼과 방문 순서 확정은 모두 STEP 06 ‘나의 코스’에 저장해요. 같은 내용은 중복 저장하지 않으며 기존 저장 목록도 계속 열 수 있어요.';
  }
 };
 document.getElementById('langSwitch')?.addEventListener('click',()=>setTimeout(refresh,10));
 window.addEventListener('pageshow',refresh);
 refresh();
})();
