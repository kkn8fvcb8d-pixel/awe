
(()=>{'use strict';
  const counters={'selection':'01 / 05','members':'02 / 05','spots':'03 / 05','favorites':'04 / 05','course':'04 / 05','oshiStep06':'05 / 05'};
  const ja=()=>document.documentElement.lang==='ja';
  const statusTranslations=new Map([
    ['このブラウザーにコースを保存しました。','이 브라우저에 코스를 저장했어요.'],
    ['이 브라우저에 코스를 저장했어요.','このブラウザーにコースを保存しました。']
  ]);
  // Saved messages may remain onscreen when the language changes. Re-translate only known notice text.
  function apply(){
    const nodes=[document.getElementById('oshiPremiumHint'),document.getElementById('oshiUnifiedToast')];
    for(const node of nodes){if(!node)continue;const msg=node.textContent.trim();
      if(statusTranslations.has(msg))node.textContent=ja()?'このブラウザーにコースを保存しました。':'이 브라우저에 코스를 저장했어요.';
    }
    const section=[document.querySelector('.selection-index'),document.querySelector('#members .selection-index')];
    section.forEach((node,i)=>{if(node){const prefix=String(i+1).padStart(2,'0');const span=node.querySelector('span');if(span){node.firstChild.textContent=prefix+' ';span.textContent='/ 05'}else node.textContent=prefix+' / 06'}});
    for(const [id,step] of Object.entries(counters)){
      const node=document.getElementById(id);
      if(!node)continue;
      const progress=node.querySelector('.flow-progress');
      if(progress && !progress.textContent.startsWith(step))progress.textContent=step+progress.textContent.replace(/^\s*\d{2}\s*\/\s*\d{2}/,'');
    }
  }
  const language=document.getElementById('langSwitch');
  language?.addEventListener('click',()=>{queueMicrotask(apply);requestAnimationFrame(apply)});
  document.querySelectorAll('[data-go]').forEach(b=>b.addEventListener('click',()=>queueMicrotask(apply)));
  apply();
})();
