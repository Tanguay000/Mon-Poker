var C='mon-poker-v18';
var F=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./strategie.js','./strategie.css','./solver.js','./solver.css','./compteur.js'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F);}).then(function(){return self.skipWaiting();}));});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!==C;}).map(function(x){return caches.delete(x);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  if(e.request.method!=='GET')return;
  e.respondWith(new Promise(function(res){
    var done=false;
    function give(r){if(!done){done=true;clearTimeout(t);res(r);}}
    var t=setTimeout(function(){caches.match(e.request).then(function(m){if(m)give(m);});},3000);
    fetch(e.request,{cache:'no-cache'}).then(function(r){
      if(r&&r.ok){var cp=r.clone();caches.open(C).then(function(c){c.put(e.request,cp);});}
      give(r);
    }).catch(function(){caches.match(e.request).then(function(m){give(m||Response.error());});});
  }));
});
