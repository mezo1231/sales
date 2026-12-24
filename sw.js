/* أوفلاين: بيحفظ الصفحة وملفات Firebase على الجهاز، وبيجيب النسخة الجديدة لما النت يرجع */
var CACHE="sales-v109";
var FILES=["./","index.html","manifest.json","icon-192.png","icon-512.png",
"https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js",
"https://www.gstatic.com/firebasejs/10.12.2/firebase-auth-compat.js",
"https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore-compat.js"];
self.addEventListener("install",function(e){
  e.waitUntil(caches.open(CACHE).then(function(c){return Promise.all(FILES.map(function(f){
    var rq=f.indexOf("http")===0?new Request(f,{mode:"no-cors"}):f;
    return c.add(rq).catch(function(){})}))}).then(function(){return self.skipWaiting()}))
});
self.addEventListener("activate",function(e){
  e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==CACHE}).map(function(k){return caches.delete(k)}))}).then(function(){return self.clients.claim()}))
});
self.addEventListener("fetch",function(e){
  var r=e.request;if(r.method!=="GET")return;
  var u=new URL(r.url);
  if(u.hostname==="www.gstatic.com"&&u.pathname.indexOf("/firebasejs/")===0){
    e.respondWith(caches.open(CACHE).then(function(c){return c.match(r.url).then(function(hit){
      return hit||fetch(r).then(function(x){if(x&&(x.ok||x.type==="opaque"))c.put(r.url,x.clone());return x})
    })}));return
  }
  if(u.origin!==location.origin)return;
  /* الشبكة الأول (3 ثواني) عشان التحديث يوصل فوراً، وبعدها النسخة المحفوظة للأوفلاين */
  e.respondWith(caches.open(CACHE).then(function(c){return new Promise(function(res){
    var done=false;
    function fromCache(){return c.match(r,{ignoreSearch:true}).then(function(h){return h||c.match("index.html")})}
    var t=setTimeout(function(){fromCache().then(function(h){if(h&&!done){done=true;res(h)}})},3000);
    fetch(r).then(function(x){clearTimeout(t);if(x&&x.ok)c.put(r,x.clone());if(!done){done=true;res(x)}})
    .catch(function(){clearTimeout(t);fromCache().then(function(h){if(!done){done=true;res(h)}})})
  })}))
});
