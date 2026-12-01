
/* A7: shared external routing URLs; no API keys and no claims of live travel time. */
window.OSHI_MAP_LINKS=(function(){
 const good=p=>p&&Number.isFinite(Number(p.lat))&&Number.isFinite(Number(p.lng));
 const name=p=>String(p.ko||p.nameKo||p.name||p.ja||p.nameJa||'장소').replace(/[,/]/g,' ');
 const point=p=>encodeURIComponent(name(p))+','+Number(p.lat)+','+Number(p.lng);
 const naverPlaceName=p=>String(p&&((p.ko||p.nameKo||p.nameKoOfficial||p.officialKo)||'')||'').trim();
 const naverPlaceUrl=p=>'https://map.naver.com/p/search/'+encodeURIComponent(naverPlaceName(p));
 window.OSHI_NAVER_PLACE_SEARCH={name:naverPlaceName,url:naverPlaceUrl};

 function kakao(a,b,mode){return 'https://map.kakao.com/link/by/'+(mode==='walk'?'walk':'traffic')+'/'+point(a)+'/'+point(b)}
 function naver(a,b,mode){const q=new URLSearchParams({slat:String(a.lat),slng:String(a.lng),sname:name(a),dlat:String(b.lat),dlng:String(b.lng),dname:name(b),pathType:mode==='walk'?'2':'1'});return 'https://map.naver.com/p/directions?'+q.toString()}
 function googleTransit(a,b){return 'https://www.google.com/maps/dir/?'+new URLSearchParams({api:'1',origin:a.lat+','+a.lng,destination:b.lat+','+b.lng,travelmode:'transit'}).toString()}
 function anchor(href,label,title){const a=document.createElement('a');a.href=href;a.target='_blank';a.rel='noopener noreferrer';a.textContent=label;a.title=title||label;a.className='oshi-a7-map-link';return a}
 function build(a,b,mode,isKo){if(!good(a)||!good(b))return [];
 const kind=mode==='walk'?(isKo?'도보':'徒歩'):(isKo?'대중교통':'公共交通');
 return [anchor(kakao(a,b,mode),`KAKAO MAP · ${kind}`),anchor(naver(a,b,mode),`NAVER MAP · ${kind}`,isKo?'네이버 지도에서 출발·도착지가 입력됐는지 확인해 주세요.':'NAVERマップで出発地・目的地が設定されているか確認してください。'),anchor(googleTransit(a,b),isKo?'Google 지도 · 대중교통':'Google マップ · 公共交通')];}
 function places(p,isKo){if(!good(p))return [];return [anchor(naverPlaceUrl(p),isKo?'↗ 네이버 지도 장소':'↗ NAVER MAP 場所'),anchor('https://map.kakao.com/link/map/'+point(p),isKo?'↗ 카카오맵 장소':'↗ KAKAO MAP 場所')];}
 return {kakao,naver,googleTransit,build,places};
})();
