/* システム練成ツール オフライン用 Service Worker
   ツールを更新したら VERSION の数字を上げてから再公開してください(端末のキャッシュが入れ替わります) */
const VERSION="v111",CACHE="sys-training-"+VERSION,FILES=["./","index.html","manifest.webmanifest","icon-192.png","icon-512.png","icon-maskable-512.png","apple-touch-icon.png","oka.mp3"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith("sys-training-")&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{if(e.request.method!=="GET")return;
 if(new URL(e.request.url).pathname.endsWith("/oka.mp3")&&e.request.headers.has("range")){
  e.respondWith(caches.open(CACHE).then(async c=>{
   const full=await c.match("oka.mp3");
   if(!full)return fetch(e.request);
   const data=await full.arrayBuffer(),size=data.byteLength,m=/^bytes=(\d*)-(\d*)$/.exec(e.request.headers.get("range")||"");
   if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
   const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
   if(start>=size||start>end)return new Response(null,{status:416,headers:{"Content-Range":"bytes */"+size}});
   return new Response(data.slice(start,end+1),{status:206,headers:{"Content-Type":"audio/mpeg","Content-Length":String(end-start+1),"Content-Range":"bytes "+start+"-"+end+"/"+size,"Accept-Ranges":"bytes"}});
  }));return;
 }
 if(e.request.mode==="navigate"){e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put("index.html",copy)));}return r;}).catch(()=>caches.match("index.html")));return;}
 e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request).catch(()=>e.request.mode==="navigate"?caches.match("index.html"):undefined)))});
