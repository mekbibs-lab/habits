// Keeps Habit Tracker working with no internet. Bump VERSION when you upload a new index.html.
var VERSION = "habits-v3";
var FILES = ["./", "index.html", "manifest.webmanifest", "apple-touch-icon.png"];
self.addEventListener("install", function(e){
  e.waitUntil(caches.open(VERSION).then(function(c){ return c.addAll(FILES); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener("activate", function(e){
  e.waitUntil(caches.keys().then(function(keys){
    return Promise.all(keys.filter(function(k){ return k !== VERSION; }).map(function(k){ return caches.delete(k); }));
  }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener("fetch", function(e){
  var req = e.request;
  if (req.method !== "GET" || new URL(req.url).origin !== location.origin) return;
  // Try the network for 3 s (to pick up updates), otherwise use the saved copy.
  e.respondWith(caches.open(VERSION).then(function(cache){
    var net = fetch(req).then(function(res){ if (res.ok) cache.put(req, res.clone()); return res; });
    var timeout = new Promise(function(resolve){ setTimeout(resolve, 3000); });
    return Promise.race([net, timeout]).then(function(res){
      return res || cache.match(req, { ignoreSearch:true }).then(function(hit){ return hit || net; });
    }).catch(function(){ return cache.match(req, { ignoreSearch:true }); });
  }));
});
