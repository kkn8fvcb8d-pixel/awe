
(function(){
  'use strict';
  const copy={
    ja:{head:'現在、4組のアーティストの聖地巡礼に対応しています ♡',foot:'今後も対応アーティストを順次追加する予定です。',soon:'COMING SOON · 新しいアーティストを追加予定'},
    ko:{head:'현재 4팀의 성지순례를 지원하고 있어요 ♡',foot:'새로운 아티스트도 순차적으로 추가할 예정입니다.',soon:'COMING SOON · 새로운 아티스트 추가 예정'}
  };
  function update(){
    const current=document.documentElement.lang.toLowerCase().startsWith('ko')?'ko':'ja';
    const t=copy[current];
    for(const [id,val] of [['oshiSupportedHead',t.head],['oshiSupportedFoot',t.foot],['oshiComingFoot',t.soon]]){
      const el=document.getElementById(id);if(el)el.textContent=val;
    }
  }
  update();
  new MutationObserver(update).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
  document.getElementById('langSwitch')?.addEventListener('click',()=>requestAnimationFrame(update));
})();
