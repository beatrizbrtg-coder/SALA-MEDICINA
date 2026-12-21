/* Sala de estudos Medicina: guarda o app no aparelho para abrir sem internet */
const C='sala-26a262fa';
const SHELL=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-maskable-512.png','./apple-touch-icon.png','./favicon-32.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('sala-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
const put=(req,res)=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(req,cp))}return res};
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);
  if(r.mode==='navigate'&&u.origin===location.origin){
    /* tenta a versão nova por até 3 s; sem internet, abre a guardada */
    e.respondWith(new Promise(ok=>{let done=false;const fb=()=>caches.match('./index.html').then(m=>{if(!done){done=true;ok(m||Response.error())}});
      const t=setTimeout(fb,3000);
      fetch(r).then(res=>{clearTimeout(t);if(!done&&res.ok){done=true;put('./index.html',res);ok(res)}else if(!done)fb()}).catch(()=>{clearTimeout(t);fb()})}));
    return;
  }
  if(u.origin===location.origin||/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(r).then(m=>{const net=fetch(r).then(res=>put(r,res)).catch(()=>m);return m||net}));
  }
});
