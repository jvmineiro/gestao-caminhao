const CACHE="caminhao-v3";
const FILES=["./","./index.html","./manifest.json","./firebase-config.js","./icons/icon-192.png","./icons/icon-512.png","./icons/apple-touch-icon.png"];
const FB=["app","auth","firestore"].map(n=>"https://www.gstatic.com/firebasejs/10.12.2/firebase-"+n+"-compat.js");
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES).then(()=>Promise.all(FB.map(u=>c.add(u).catch(()=>{}))))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  const u=new URL(e.request.url);
  if(e.request.method!=="GET")return;
  if(u.origin===location.origin){
    // Arquivos do próprio site: tenta a internet primeiro (pega sempre a versão nova) e usa o cache só sem conexão.
    e.respondWith(fetch(e.request,{cache:"no-cache"}).then(r=>{if(r&&r.ok){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})));
    return;
  }
  if(u.hostname==="www.gstatic.com"){
    // Bibliotecas do Firebase (versão fixa): cache primeiro.
    e.respondWith(caches.match(e.request,{ignoreVary:true}).then(hit=>hit||fetch(e.request).then(r=>{if(r&&(r.ok||r.type==="opaque")){const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c))}return r})));
  }
});