
/* A3: one schedule interpreter shared by FREE and PREMIUM; no source records mutated. */
window.OSHI_BUSINESS_HOURS=(()=>{
 const days=['일','월','화','수','목','금','토'];
 const jpDays=['日','月','火','水','木','金','土'];
 const text=(ja,ko)=>document.documentElement.lang==='ja'?ja:ko;
 function info(p){
  const raw=String(p.hoursKo||p.hoursJa||p.hours||'').trim();
  const off=String(p.offKo||p.offJa||p.weeklyOffKo||p.weeklyOffJa||'').trim();
  const category=String(p.category||'').toLowerCase();
  const applicable=!['public','outdoor','exterior','landmark','park'].includes(category)&&!['public','exterior'].includes(p.status);
  const known24=/24\s*시간|24\s*時間|24\s*hours?|24h/i.test(raw);
  const match=[...raw.matchAll(/(\d{1,2}):(\d{2})/g)].map(m=>Number(m[1])*60+Number(m[2]));
  let opening=null;
  if(known24)opening=[0,1440];
  else if(match.length>=2){const start=match[0],end=match[1];if(start<1440&&end<=1440)opening=[start,end<=start?end+1440:end]}
  else if(Array.isArray(p.opening)&&p.opening.length===2){let a=Number(p.opening[0])*60,b=Number(p.opening[1])*60;if(Number.isFinite(a)&&Number.isFinite(b))opening=[a,b<=a?b+1440:b]}
  const offDays=new Set((Array.isArray(p.closedWeekdays)?p.closedWeekdays:[]).map(Number));
  for(let i=0;i<7;i++){
   // Weekly closure notations, e.g. 매주 수요일 / 毎週水曜日 / 매주 월·화요일.
   const isWeekly=/매주|毎週|정기휴무|定休日|휴무|休業/.test(off);
   const koDay=days[i],jaDay=jpDays[i];
   if(isWeekly&&(new RegExp('(?:매주|요일|휴무|정기휴무|[\\s,·/])'+koDay+'(?:요일|[\\s,·/]|$)').test(off)||new RegExp('(?:毎週|定休日|[\\s,・/])'+jaDay+'(?:曜日|曜|[\\s,・/]|$)').test(off)))offDays.add(i);
   if(isWeekly&&(off.includes(koDay+'요일')||off.includes(jaDay+'曜日')))offDays.add(i);
  }
  const noClosed=/^(?:X|x|없음|なし|無休|연중무휴|年中無休|해당없음|없다|-)$/i.test(off);
  const offUnknown=!off||(!noClosed&&!offDays.size&&/확인|未定|要確認|변동|不定|문의|별도/.test(off));
  return {opening,offDays,offUnknown,applicable,raw};
 }
 function assess(p,dayIndex,arrival,stay){
  const x=info(p),spent=Math.max(0,Number(stay)||0),t=Number(arrival)||0;
  if(!x.applicable)return {status:'notApplicable',message:''};
  if(x.offDays.has(dayIndex))return {status:'closedDay',message:text('定休日のため訪問できません','정기휴무일이라 방문할 수 없어요')};
  if(!x.opening)return {status:'unknown',message:text('営業時間要確認','영업시간 확인 필요')};
  const [open,close]=x.opening;
  // Overnight businesses may continue from the previous day's opening.
  const available=[[-1440+open,-1440+close],[open,close],[1440+open,1440+close]];
  const inHours=available.some(([a,b])=>t>=a&&t+spent<=b);
  if(inHours)return {status:'open',message:''};
  const next=available.find(([a,b])=>a>=t&&a+spent<=b);
  return {status:'outside',message:text('この時間は営業時間外です','이 시간은 영업시간 외예요'),nextOpen:next?.[0]};
 }
 return {info,assess,text};
})();
