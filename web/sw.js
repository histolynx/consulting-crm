// Minimal service worker: makes HIVE installable as an app and shows a friendly page if the local server is down.
// Always network-first: data is live from the local API, never served stale from cache.
// The offline page polls the server and reloads itself when it answers (after a reboot the window often opens
// before the server has started).
const OFFLINE = `<!doctype html><meta charset="utf-8"><title>HIVE</title>
<body style="margin:0;height:100vh;display:grid;place-items:center;background:#0d0f12;color:#e8e6e1;font:15px Segoe UI,sans-serif;text-align:center">
<div><h2>Waiting for the hive…</h2>
<p style="color:#8b93a1">The local HIVE server isn't answering yet. This page reloads by itself as soon as it does.<br>
If it stays here, double-click <code>restart-hive.cmd</code> in the HIVE folder.</p>
<p id="n" style="color:#8b93a1;font-size:13px"></p>
<button onclick="location.reload()" style="background:#f5a524;border:0;padding:8px 18px;border-radius:8px;font-weight:600;cursor:pointer">Retry now</button></div>
<script>let n=0;const poll=()=>fetch('/api/health',{headers:{'X-Hive':'1'},cache:'no-store'}).then(r=>r.ok?location.reload():later(),later);
function later(){n++;document.getElementById('n').textContent='Checked '+n+' time'+(n===1?'':'s');setTimeout(poll,3000)}setTimeout(poll,2000)</script>`;

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open('hive-shell-v1').then((c) => c.addAll(['/icons/icon-192.png'])));
  self.skipWaiting();
});
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  if (e.request.mode !== 'navigate') return; // API/static requests go straight to the network
  e.respondWith(fetch(e.request).catch(() => new Response(OFFLINE, { headers: { 'Content-Type': 'text/html' } })));
});
