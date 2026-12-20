var C="inv-v34";
self.addEventListener("install",function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(["./", "index.html", "style.css", "install.js", "data.js", "app.js", "config.js", "manifest.webmanifest", "icon-192.png", "apple-touch-icon.png"])}));self.skipWaiting()});
self.addEventListener("activate",function(e){e.waitUntil(caches.keys().then(function(k){return Promise.all(k.filter(function(x){return x!=C}).map(function(x){return caches.delete(x)}))}));self.clients.claim()});
self.addEventListener("fetch",function(e){var r=e.request,u=new URL(r.url);if(r.method!="GET")return;
if(u.origin==location.origin||u.hostname=="www.gstatic.com"){e.respondWith(fetch(r).then(function(x){var y=x.clone();caches.open(C).then(function(c){c.put(r,y)});return x}).catch(function(){return caches.match(r)}))}});
