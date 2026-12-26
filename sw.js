/* Grow：圏外でもひらけるように、画面のファイルだけを端末に置く。記録や写真、Google とのやりとりには触らない */
const C='grow-shell-1',CORE=['./','manifest.webmanifest','icon-180.png','icon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('grow-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const put=async(k,r)=>{const c=await caches.open(C);await c.put(k,r)};
/* 画面：新しい物が先。4秒待ってだめなら、置いてある物 */
async function page(e){const old=await(await caches.open(C)).match('./');const net=fetch(e.request).then(async r=>{if(r.ok&&!r.redirected)await put('./',r.clone());return r});e.waitUntil(net.catch(()=>{}));if(!old)return net;
 return Promise.race([net.then(r=>r.ok?r:old).catch(()=>old),new Promise(a=>setTimeout(()=>a(old),4000))])}
/* 部品：版が同じなら置いてある物 */
async function part(e,u){const c=await caches.open(C),h=u.searchParams.has('v')&&await c.match(e.request);if(h)return h;try{const r=await fetch(e.request);if(r.ok){for(const k of await c.keys())if(new URL(k.url).pathname===u.pathname&&k.url!==e.request.url)await c.delete(k);await c.put(e.request,r.clone())}return r}catch(x){const o=await c.match(e.request,{ignoreSearch:true});if(o)return o;throw x}}
async function font(e){const c=await caches.open(C),h=await c.match(e.request);if(h)return h;const r=await fetch(e.request);if(r.ok||r.type==='opaque')await c.put(e.request,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET')return;const u=new URL(q.url);
 if(u.origin===location.origin){if(u.searchParams.has('reach')||u.pathname.endsWith('/sw.js'))return;const root=new URL('./',location.href).pathname;if(q.mode==='navigate'){if(u.pathname===root||u.pathname===root+'index.html')e.respondWith(page(e));return}if(u.pathname.startsWith(root))e.respondWith(part(e,u));return}
 if(u.host==='fonts.googleapis.com'&&!u.searchParams.has('text')||u.host==='fonts.gstatic.com'&&u.pathname.startsWith('/s/'))e.respondWith(font(e))});
