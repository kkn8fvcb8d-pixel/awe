
(()=>{
'use strict';
const genderRoot=document.getElementById('genderPick');
const note=document.getElementById('oshiSupportedArtistNote');
if(!genderRoot||!note)return;
const genderButtons=Array.from(genderRoot.querySelectorAll('[data-gender]'));
const groupButtons=Array.from(document.querySelectorAll('#selection button.group[data-name]'));
const male=new Set(['Stray Kids','SEVENTEEN']);
let filter='all';
const selectedByGroup=new Map();
const activeGroups=new Set();
const selectedNotice=document.createElement('p');selectedNotice.id='oshiPhase2Selected';selectedNotice.className='oshi-phase2-selected';selectedNotice.hidden=true;/* V6: selection counts removed from UI; selection state logic unchanged. */
const locale=()=>document.documentElement.lang==='ko'?'ko':'ja';
const i18n={ja:{all:'すべて',girls:'女性アイドル',boys:'男性アイドル',head:'現在、4組のアイドルの聖地巡礼に対応しています♡',foot:'今後、さらに多くのアーティストを順次追加予定です！'},ko:{all:'전체',girls:'여자 아이돌',boys:'남자 아이돌',head:'현재 4팀의 성지순례를 지원하고 있어요 ♡',foot:'더 많은 아티스트가 순차적으로 추가될 예정이에요!'}};
function capture(){
 if(typeof selectedGroup==='undefined'||!selectedGroup||typeof selectedMembers==='undefined')return;
 const copy=new Set(selectedMembers);
 if(copy.size){selectedByGroup.set(selectedGroup,copy);activeGroups.add(selectedGroup)}
 else{selectedByGroup.delete(selectedGroup);activeGroups.delete(selectedGroup)}
}
function markCards(){groupButtons.forEach(b=>{
 const isActive=activeGroups.has(b.dataset.name);
 b.setAttribute('aria-pressed',String(isActive));
 b.setAttribute('aria-label',b.dataset.name+(isActive?(locale()==='ja'?' 選択済み':' 선택됨'):''));
 });
 const count=Array.from(selectedByGroup.values()).reduce((sum,m)=>sum+(m.has('ALL')?1:m.size),0);
 selectedNotice.hidden=!activeGroups.size;
 selectedNotice.textContent=locale()==='ja'?`選択中：${activeGroups.size}組 · ${count}件のメンバー選択`:`선택 중: ${activeGroups.size}팀 · 멤버 선택 ${count}개`;
}
function apply(){
 const txt=i18n[locale()];
 genderRoot.setAttribute('aria-label',locale()==='ja'?'アイドルを絞り込む':'아이돌 필터');
 genderButtons.forEach(b=>{const k=b.dataset.gender;b.textContent=txt[k];const active=k===filter;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active))});
 groupButtons.forEach(b=>{const grp=b.dataset.name;const category=male.has(grp)?'boys':'girls';b.classList.toggle('oshi-filter-hide',filter!=='all'&&filter!==category)});
 note.classList.toggle('oshi-note-collapsed',filter!=='all');
 note.setAttribute('aria-hidden',String(filter!=='all'));
 const head=document.getElementById('oshiSupportedHead');if(head)head.textContent=txt.head;
 const foot=document.getElementById('oshiSupportedFoot');if(foot)foot.textContent=txt.foot;
 markCards();
}
genderButtons.forEach(b=>b.addEventListener('click',()=>{filter=b.dataset.gender;apply()}));
// Original group event runs first in its target phase. Save old selection beforehand,
// then restore the selected members for the newly opened group afterward.
groupButtons.forEach(b=>{
 b.addEventListener('click',capture,true);
 b.addEventListener('click',()=>{
   const members=selectedByGroup.get(b.dataset.name);
   if(members&&typeof selectedMembers!=='undefined'){
     selectedMembers.clear();members.forEach(v=>selectedMembers.add(v));
     if(typeof selectedMember!=='undefined')selectedMember=selectedMembers.has('ALL')?'ALL':(selectedMembers.values().next().value||null);
     if(typeof renderMembers==='function')renderMembers();
   }
   markCards();
 });
});
const memberGrid=document.getElementById('memberGrid');
memberGrid?.addEventListener('click',e=>{
 const button=e.target.closest('button.member-card');
 if(!button)return;
 // The first member card is the group-local ALL option. Selecting it starts
 // an exclusive group-wide view; a previous group's ALL must not leak into it.
 // Individual-member picks still support intentional cross-group combinations.
 const wholeGroup=button.querySelector('.number')?.textContent?.trim()==='♡';
 queueMicrotask(()=>{
  if(wholeGroup&&selectedMembers.has('ALL')&&selectedGroup){
   for(const group of [...selectedByGroup.keys()])if(group!==selectedGroup)selectedByGroup.delete(group);
   for(const group of [...activeGroups])if(group!==selectedGroup)activeGroups.delete(group);
  }
  capture();markCards();
 });
});
['memberNext','memberBack'].forEach(id=>document.getElementById(id)?.addEventListener('click',capture,true));
// Preserve the existing spot renderer, filters and map handling: only expand the
// chosen groups and member selections when looking for matching places.
if(typeof filteredPlaces==='function'){
 const originalFilter=filteredPlaces;
 filteredPlaces=function(){
  capture();
  if(activeGroups.size===0)return originalFilter();
  const search=document.getElementById('spotSearch')?.value?.trim()?.toLowerCase()||'';
  const aliases=window.OSHI_B1_SEARCH_ALIASES;
  const matching=(p)=>{
    // Enforce the group allowlist first, then evaluate members within that group.
    if(!activeGroups.has(p.group))return false;
    const members=selectedByGroup.get(p.group);
    if(!members||members.size===0)return false;
    const memberOK=members.has('ALL')||(p.group==='TWICE'?(Array.isArray(p.members)&&p.members.some(m=>members.has(m))):(p.member==='ALL'||members.has(p.member)||(Array.isArray(p.members)&&p.members.some(m=>members.has(m)))));
    if(!memberOK)return false;
    return !search||[p.ja,p.ko,p.areaJa,p.areaKo,p.address,p.addressJa,p.addressKo,p.districtJa,p.districtKo,p.member,...(typeof aliases==='function'?aliases(p):[])].some(x=>String(x||'').toLowerCase().includes(search));
  };
  const spots=demoPlaces.filter(matching);
  if(typeof userPosition!=='undefined'&&userPosition&&typeof haversine==='function')spots.sort((a,b)=>(Number.isFinite(a.lat)&&Number.isFinite(a.lng)?haversine(userPosition,a):Infinity)-(Number.isFinite(b.lat)&&Number.isFinite(b.lng)?haversine(userPosition,b):Infinity));
  return Array.from(new Map(spots.map(p=>[p.id,p])).values());
 };
}
// The normal start button always returns to the all-groups filter.
document.getElementById('start')?.addEventListener('click',()=>{
 // A new journey starts with fresh active idol/member criteria. Do not touch saved routes, favorites or coupons.
 selectedByGroup.clear();activeGroups.clear();
 if(typeof selectedMembers!=='undefined')selectedMembers.clear();
 if(typeof selectedGroup!=='undefined')selectedGroup='';
 if(typeof selectedMember!=='undefined')selectedMember=null;
 filter='all';apply();
});
// Existing navigation wrapper is preserved, but update the selected state after returning.
const selection=document.getElementById('selection');
new MutationObserver(()=>{if(selection.classList.contains('active')){capture();apply()}}).observe(selection,{attributes:true,attributeFilter:['class']});
const sw=document.getElementById('langSwitch');sw?.addEventListener('click',()=>queueMicrotask(apply));
new MutationObserver(apply).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
window.OSHI_PHASE2_SELECTIONS=()=>Array.from(selectedByGroup,([group,ids])=>({group,members:[...ids]}));
apply();
})();
