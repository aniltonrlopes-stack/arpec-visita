const CACHE='arpec-visita-v7';
const ARQ=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(ARQ)));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('arpec-visita-v')&&x!==CACHE).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener('fetch',e=>{
  const url=new URL(e.request.url);
  // recebe o arquivo compartilhado pelo WhatsApp ("Compartilhar" → Visita ArPec)
  if(e.request.method==='POST'&&url.pathname.endsWith('/receber')){
    e.respondWith((async()=>{
      try{const fd=await e.request.formData();const f=fd.get('arquivo');
        if(f){const c=await caches.open('arpec-visita-share');await c.put(new URL('share-file',self.registration.scope).href,new Response(f));}}catch(err){}
      return Response.redirect(new URL('index.html?recebido=1',self.registration.scope).href,303);
    })());
    return;
  }
  if(e.request.method!=='GET')return;
  e.respondWith(fetch(e.request).then(r=>{const c=r.clone();caches.open(CACHE).then(x=>x.put(e.request,c));return r;}).catch(()=>caches.match(e.request).then(r=>r||caches.match('./index.html'))));
});
