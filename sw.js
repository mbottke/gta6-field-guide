/* GTA VI Field Guide offline cache. Written by pwa/publish.py for each guide version: do not edit by hand.
   Guide v2.16.11, sha256 051c27c737e70bd70df60cab63637e9e4aadeca34ac973eef455b99f8733acb3 */
'use strict';
const VERSION = '051c27c737e7';
const HTML_SHA256 = '051c27c737e70bd70df60cab63637e9e4aadeca34ac973eef455b99f8733acb3';
const CACHE = 'gta6fg-app-' + VERSION;
const ASSETS = ["icons/apple-touch-icon.png", "icons/favicon-32.png", "icons/icon-192.png", "icons/icon-512.png", "icons/maskable-512.png", "icons/splash-402x874-l.png", "icons/splash-402x874-p.png", "icons/splash-440x956-l.png", "icons/splash-440x956-p.png", "manifest.webmanifest"];
const BASE = new URL('./', self.location).href;
const BASE_PATH = new URL(BASE).pathname;

async function hex(buf) {
  const d = new Uint8Array(await crypto.subtle.digest('SHA-256', buf));
  let s = ''; for (const b of d) s += b.toString(16).padStart(2, '0'); return s;
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    // ?v= skips the Pages CDN copy of the last version; the hash check refuses a half-deployed one,
    // so the old version keeps working and the next update check tries again.
    const r = await fetch(BASE + 'index.html?v=' + VERSION, { cache: 'no-store' });
    if (!r.ok) throw new Error('guide HTTP ' + r.status);
    const buf = await r.arrayBuffer();
    if (await hex(buf) !== HTML_SHA256) throw new Error('guide bytes are not this version yet');
    const c = await caches.open(CACHE);
    await c.put(BASE, new Response(buf, { headers: { 'Content-Type': 'text/html; charset=utf-8' } }));
    await Promise.all(ASSETS.map(async (p) => {
      const a = await fetch(BASE + p + '?v=' + VERSION, { cache: 'no-store' });
      if (!a.ok) throw new Error(p + ' HTTP ' + a.status);
      await c.put(BASE + p, a);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('gta6fg-app-') && k !== CACHE) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || !q.url.startsWith(BASE)) return;
  const u = new URL(q.url);
  const page = q.mode === 'navigate' || u.pathname === BASE_PATH || u.pathname === BASE_PATH + 'index.html';
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = page ? await c.match(BASE) : await c.match(BASE + u.pathname.slice(BASE_PATH.length));
    return hit || fetch(q);
  })());
});
