const CACHE='nihongo-talk-v17';
const FILES=['./','index.html','tts.js','kana.js','words.js','talk.js','talk-yt.js','talk-yt2.js','words2.js','furigana.js','fun.js','notes.js','manifest.json','icon-192.png','icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET')return;
  if(u.origin===location.origin&&/\/audio\/.+\.(mp3|wav)$/.test(u.pathname))return; // 음성 파일은 브라우저가 직접 받음(구간 요청 때문)
  if(u.origin===location.origin){
    // 앱 파일: 네트워크 먼저 (업데이트 바로 반영), 안 되면 캐시
    e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
  }else if(/fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    // 글꼴: 캐시 먼저
    e.respondWith(caches.match(e.request).then(m=>m||fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r})));
  }
});
