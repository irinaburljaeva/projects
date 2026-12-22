// Работа без интернета. При обновлении файлов увеличьте номер версии.
const V='play-it-5';
const FILES=['./','index.html','own.html','strangers.html','choir.html','manifest.webmanifest','songs/list.js','songs/slavsya/song.js',
 ...['up','low','bass','ura'].flatMap(n=>['songs/slavsya/'+n+'.mp3','songs/slavsya/'+n+'_s.mp3']),
 'icons/mascot.png','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
// хостинг может отвечать переадресацией, а такой ответ нельзя отдать как страницу
const clean=async n=>n.redirected?new Response(await n.blob(),{headers:n.headers}):n;
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(FILES.map(async f=>{const n=await fetch(f,{cache:'reload'});if(!n.ok)throw new Error(f);return c.put(f,await clean(n))}))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('play-it-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=='GET'||!/^https?:$/.test(u.protocol))return;
 const own=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
 e.respondWith(caches.open(V).then(async c=>{
  const hit=await c.match(r,{ignoreSearch:own});
  // страницы сначала берём с сайта, чтобы обновления были видны сразу; без связи — из памяти
  if(hit&&r.mode==='navigate'){try{const n=await Promise.race([fetch(r,{cache:'no-cache'}),new Promise((_,no)=>setTimeout(no,3000))]);if(n.ok){await c.put(r.url.split(/[?#]/)[0],n.clone());return n}}catch(e){}return hit}
  if(hit)return hit;
  const n=await fetch(r);if(n.ok||n.type==='opaque')c.put(r,n.clone()).catch(()=>{});return n}));
});
