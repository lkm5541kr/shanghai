var C='shanghai-v13';
var FILES=['./','./index.html','./data.bin','./manifest.webmanifest','./icon-192.png','./icon-512.png','./og.jpg'];
self.addEventListener('install',function(e){
  e.waitUntil(caches.open(C).then(function(c){
    return Promise.all(FILES.map(function(u){return fetch(new Request(u,{cache:'reload'})).then(function(r){if(r.ok)return c.put(u,r);});}));
  }));
  self.skipWaiting();
});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==C;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
/* 인터넷이 되면 항상 새 파일(네트워크 우선), 안 되면 저장된 파일 */
self.addEventListener('fetch',function(e){
  var req=e.request;
  if(req.method!=='GET')return;
  var url=new URL(req.url);
  if(url.origin!==self.location.origin)return;
  var key=url.pathname.endsWith('/data.bin')?'./data.bin':(req.mode==='navigate'?'./index.html':req);
  e.respondWith(
    Promise.race([fetch(req.url,{cache:'no-store'}),new Promise(function(_,rej){setTimeout(function(){rej(new Error('timeout'));},5000);})]).then(function(res){
      if(!res||!res.ok)throw new Error('bad');
      if(res&&res.ok){var cp=res.clone();caches.open(C).then(function(c){c.put(key,cp);});}
      return res;
    }).catch(function(){
      return caches.match(key,{ignoreSearch:true}).then(function(hit){return hit||caches.match('./index.html');});
    })
  );
});
