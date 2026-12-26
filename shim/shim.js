// Runs inside a game's frame before any of the game's own code. See sw.js.
(() => {
  'use strict';
  const Q = new URLSearchParams(location.search), W = window, D = document;
  W.__TV_BASE = new URL(W.__TV_ROOT || './', location.href).href;
  // ---- a blank pretend storage, so the channel never reads or writes a real saved game
  const boxed = () => {
    const m = new Map();
    const api = { getItem: k => m.has(String(k)) ? m.get(String(k)) : null, setItem: (k, v) => { m.set(String(k), String(v)); }, removeItem: k => { m.delete(String(k)); }, clear: () => m.clear(), key: i => [...m.keys()][i] ?? null };
    return new Proxy(api, {
      get: (t, k) => k === 'length' ? m.size : k in t ? t[k] : typeof k === 'string' && m.has(k) ? m.get(k) : undefined,
      set: (t, k, v) => { m.set(String(k), String(v)); return true; }, has: (t, k) => k in t || m.has(k),
      deleteProperty: (t, k) => { m.delete(k); return true; }, ownKeys: () => [...m.keys()],
      getOwnPropertyDescriptor: (t, k) => m.has(k) ? { value: m.get(k), enumerable: true, configurable: true, writable: true } : undefined,
    });
  };
  const def = (o, k, d) => { try { Object.defineProperty(o, k, { configurable: true, ...d }); } catch (e) {} };
  const ls = boxed(), ss = boxed();
  def(W, 'localStorage', { get: () => ls }); def(W, 'sessionStorage', { get: () => ss });
  if (W.IDBFactory) for (const f of ['open', 'deleteDatabase']) { const o = IDBFactory.prototype[f]; IDBFactory.prototype[f] = function (n, ...a) { return o.call(this, 'channel-woe:' + n, ...a); }; }
  if (navigator.serviceWorker) def(navigator, 'serviceWorker', { value: { register: () => new Promise(() => {}), ready: new Promise(() => {}), controller: null, addEventListener() {}, getRegistrations: async () => [], getRegistration: async () => undefined } });
  // ---- nothing pops up, leaves the page or takes the screen
  W.alert = () => {}; W.confirm = () => true; W.prompt = () => null; W.open = () => null;
  def(Element.prototype, 'requestFullscreen', { value: async () => {} });
  let locked = null; def(D, 'pointerLockElement', { get: () => locked });
  Element.prototype.requestPointerLock = async function () { locked = this; D.dispatchEvent(new Event('pointerlockchange')); };
  D.exitPointerLock = () => { locked = null; D.dispatchEvent(new Event('pointerlockchange')); };
  if (navigator.vibrate) def(navigator, 'vibrate', { value: () => true });
  // ---- silence
  const AN = W.AudioNode && AudioNode.prototype, gates = new WeakMap(), all = new Set(); let loud = false;
  if (AN) { const con = AN.connect; AN.connect = function (to, ...a) {
    if (W.AudioDestinationNode && to instanceof AudioDestinationNode) { const c = to.context; let g = gates.get(c); if (!g) { g = c.createGain(); g.gain.value = loud ? 1 : 0; con.call(g, to); gates.set(c, g); all.add(g); } con.call(this, g); return to; }
    return con.call(this, to, ...a); }; }
  const vol = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'muted'), play = HTMLMediaElement.prototype.play, media = new Set();
  HTMLMediaElement.prototype.play = function () { media.add(this); if (!loud) vol.set.call(this, true); return this instanceof HTMLAudioElement ? Promise.resolve(play.call(this)).catch(() => {}) : play.call(this); };
  const setLoud = on => { loud = on; all.forEach(g => { g.gain.value = on ? 1 : 0; }); media.forEach(m => vol.set.call(m, !on)); };
  // ---- sound files are left out of this copy: give a moment of silence for each
  const AUD = /\.(mp3|ogg|oga|m4a|wav|aac|flac|voice)(\?|#|$)/i, WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';
  const quietBytes = () => Uint8Array.from(atob(WAV.split(',')[1]), c => c.charCodeAt(0));
  const realFetch = W.fetch;
  const pack = W.__TV_PACK, packs = {}, urls = new Map(), HERE = new URL('.', new URL(W.__TV_ROOT || './', location.href)).href;
  const plainURL = u => typeof u === 'string' && u.startsWith('tv:') ? HERE + u.slice(3) : u;
  const packed = u => { if (!pack || u == null) return null; u = plainURL(u); let h; try { h = new URL(String(u && u.url || u), D.baseURI).href; } catch (e) { return null; } if (!h.startsWith(HERE)) return null; const k = decodeURIComponent(h.slice(HERE.length).split(/[?#]/)[0]); return pack.files[k] ? k : null; };
  const used = W.__TV_USED = new Set(), slice = async k => { used.add(k); if (pack.files[k][0] === 's') return cut(pack.files[k]); const [n, at, len] = pack.files[k]; const b = await (packs[n] ||= (async () => { for (let i = 0; ; i++) try { const r = await realFetch.call(W, HERE + pack.packs[n]); if (!r.ok) throw Error('pack ' + r.status); return await r.blob(); } catch (e) { if (i > 2) { delete packs[n]; throw e; } await new Promise(r => setTimeout(r, 800)); } })()); const type = TYPES[k.split('.').pop().toLowerCase()] || 'application/octet-stream', part = b.slice(at, at + len, type); return pack.files[k][3] ? new Blob([await new Response(part.stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()], { type }) : part; };
  // small pictures share a big one: open it once, cut out what's wanted, let it go when nothing has asked for a while
  const open = {}, cut = async ([, n, x, y, w, h, clear]) => {
    const o = open[n] ||= { p: (async () => { for (let i = 0; ; i++) try { const r = await realFetch.call(W, HERE + pack.sheets[n]); if (!r.ok) throw Error('sheet ' + r.status); return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }); } catch (e) { if (i > 2) { delete open[n]; throw e; } await new Promise(r => setTimeout(r, 800)); } })(), busy: 0 };
    o.busy++; clearTimeout(o.t);
    try { const b = await o.p, c = new OffscreenCanvas(w, h); c.getContext('2d').drawImage(b, -x, -y); return await c.convertToBlob(clear ? { type: 'image/webp', quality: .96 } : { type: 'image/jpeg', quality: .95 }); }
    finally { if (!--o.busy) o.t = setTimeout(() => { if (o.busy) return; delete open[n]; o.p.then(b => b.close()); }, 6000); }
  };
  const TYPES = { webp: 'image/webp', avif: 'image/avif', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', svg: 'image/svg+xml', gif: 'image/gif', json: 'application/json', glb: 'model/gltf-binary', woff2: 'font/woff2', txt: 'text/plain', js: 'text/javascript', css: 'text/css' };
  const blobURL = k => { if (!urls.has(k)) urls.set(k, slice(k).then(b => URL.createObjectURL(b))); return urls.get(k); };
  // things a game has already made in memory are read straight from there: a strict page won't let a game fetch them by address
  const made = new Map(), mk = URL.createObjectURL, rv = URL.revokeObjectURL;
  URL.createObjectURL = function (b) { const u = mk.call(URL, b); if (b instanceof Blob) made.set(u, b); return u; };
  URL.revokeObjectURL = function (u) { setTimeout(() => made.delete(u), 3000); return rv.call(URL, u); };
  const inHand = s => { if (s.startsWith('blob:')) return made.get(s.split('#')[0]); if (!s.startsWith('data:')) return null; const i = s.indexOf(','), h = s.slice(5, i), b = s.slice(i + 1); try { return new Blob([/;base64$/i.test(h) ? Uint8Array.from(atob(decodeURIComponent(b).replace(/\s/g, '')), c => c.charCodeAt(0)) : decodeURIComponent(b)], { type: h.replace(/;base64$/i, '') }); } catch (e) { return null; } };
  const answer = b => new Response(b, { headers: { 'content-type': b.type || 'application/octet-stream', 'content-length': String(b.size) } });
  W.fetch = function (u, o) { const s = String(u && u.url || u); const near = inHand(s); if (near) return Promise.resolve(answer(near)); if (AUD.test(s) && !s.startsWith('data:')) return Promise.resolve(new Response(quietBytes(), { headers: { 'content-type': 'audio/wav' } })); const k = packed(u); return k ? slice(k).then(b => new Response(b, { headers: { 'content-type': b.type, 'content-length': String(b.size) } })) : realFetch.apply(this, arguments); };
  if (pack) {
    // the older way of asking for a file, answered from the pack
    const XO = XMLHttpRequest.prototype.open, XS = XMLHttpRequest.prototype.send;
    XMLHttpRequest.prototype.open = function (m, u, ...a) { const k = packed(u), n = k ? null : inHand(String(u)); this.__k = k ? () => slice(k) : n ? async () => n : null; return XO.call(this, m, this.__k ? HERE + 'pack.js' : u, ...(this.__k ? [true] : a)); };
    XMLHttpRequest.prototype.send = function (b) {
      if (!this.__k) return XS.call(this, b); const x = this, put = (k, v) => Object.defineProperty(x, k, { configurable: true, get: () => v }), end = n => { x.dispatchEvent(new ProgressEvent(n)); x.dispatchEvent(new ProgressEvent('loadend')); };
      this.__k().then(async f => { const t = x.responseType, r = answer(f), v = t === 'arraybuffer' ? await r.arrayBuffer() : t === 'blob' ? f : t === 'json' ? await r.json() : await r.text(); put('status', 200); put('statusText', 'OK'); put('readyState', 4); put('response', v); if (typeof v === 'string') put('responseText', v); x.dispatchEvent(new Event('readystatechange')); x.dispatchEvent(new ProgressEvent('progress', { lengthComputable: true, loaded: f.size, total: f.size })); end('load'); }).catch(() => end('error'));
    };
    const isrc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    const put = (el, v) => { const k = packed(v); if (!k) return false; el.__want = k; blobURL(k).then(x => { if (el.__want === k) isrc.set.call(el, x); }, () => el.dispatchEvent(new Event('error'))); return true; };
    def(HTMLImageElement.prototype, 'src', { get() { return this.__want ? HERE + this.__want : isrc.get.call(this); }, set(v) { this.__want = null; if (!put(this, v)) isrc.set.call(this, v); } });
    const first = v => packed(String(v).trim().split(/[\s,]/)[0]);
    for (const C of [HTMLImageElement, HTMLSourceElement]) { const d = Object.getOwnPropertyDescriptor(C.prototype, 'srcset'); def(C.prototype, 'srcset', { get: d.get, set(v) { if (!first(v)) d.set.call(this, v); } }); }
    const SA = Element.prototype.setAttribute; Element.prototype.setAttribute = function (n, v) { if (n === 'srcset' && first(v)) return; if (this instanceof HTMLImageElement && n.toLowerCase() === 'src') { this.src = v; return; } return SA.call(this, n, v); };
    const dec = HTMLImageElement.prototype.decode; HTMLImageElement.prototype.decode = async function () { if (this.__want) { await blobURL(this.__want); await 0; } return dec.call(this); };
    // pictures written straight into the page, and pictures behind things in styles
    const URLS = /url\(\s*(["']?)([^"')]+)\1\s*\)/g, has = t => { let y = false; if (t && t.includes('url(')) t.replace(URLS, (m, q, u) => { if (u.startsWith('tv:') || packed(u)) y = true; }); return y; };
    const swap = async t => { const jobs = {}; t.replace(URLS, (m, q, u) => { const k = packed(u); if (k) jobs[u] = blobURL(k).catch(() => 'data:,'); else if (u.startsWith('tv:')) jobs[u] = plainURL(u); }); for (const u in jobs) jobs[u] = await jobs[u]; return t.replace(URLS, (m, q, u) => jobs[u] ? `url("${jobs[u]}")` : m); };
    const mark = h => typeof h === 'string' && h.includes('<img') ? h.replace(/\ssrcset=(["'])(.*?)\1/gi, (m, q, u) => first(u) ? '' : m).replace(/(<img\b[^>]*?\s)src=(["'])(.*?)\2/gi, (m, a, q, u) => packed(u.replace(/&amp;/g, '&')) ? `${a}data-tv-src=${q}${u}${q}` : m) : h;
    for (const [o, k] of [[Element.prototype, 'innerHTML'], [Element.prototype, 'outerHTML'], [W.ShadowRoot && ShadowRoot.prototype, 'innerHTML']]) { const d = o && Object.getOwnPropertyDescriptor(o, k); if (d) def(o, k, { get: d.get, set(v) { d.set.call(this, mark(v)); } }); }
    const IA = Element.prototype.insertAdjacentHTML; Element.prototype.insertAdjacentHTML = function (w, h) { return IA.call(this, w, mark(h)); };
    const fix = el => { if (el instanceof HTMLImageElement) { const d = el.getAttribute('data-tv-src'), a = d || el.getAttribute('src'); if (d) el.removeAttribute('data-tv-src'); if (a && !a.startsWith('blob:') && packed(a)) put(el, a); } const st = el.getAttribute && el.getAttribute('style'); if (has(st)) swap(st).then(n => { if (el.getAttribute('style') === st) SA.call(el, 'style', n); }); if (el instanceof HTMLStyleElement && has(el.textContent)) { const c = el.textContent; swap(c).then(n => { if (el.textContent === c) el.textContent = n; }); } };
    addEventListener('DOMContentLoaded', () => D.querySelectorAll('style').forEach(fix));
    new MutationObserver(l => { for (const m of l) if (m.type === 'attributes') fix(m.target); else for (const n of m.addedNodes) if (n.nodeType === 1) { fix(n); n.querySelectorAll('img,[style*="url("],style').forEach(fix); } }).observe(D, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'src'] });
  }
  { const msrc = Object.getOwnPropertyDescriptor(HTMLMediaElement.prototype, 'src'); def(HTMLMediaElement.prototype, 'src', { get() { return msrc.get.call(this); }, set(v) { msrc.set.call(this, AUD.test(v) && !/^(data|blob):/.test(v) ? WAV : v); } });
    const RA = W.Audio; if (RA) { W.Audio = function (u) { const a = new RA(); if (u) a.src = u; return a; }; W.Audio.prototype = RA.prototype; } }
  // ---- a sensible picture size: crisp, never wasteful. The channel lowers dpr if the game runs slowly.
  const dpr = Math.min(W.devicePixelRatio || 1, +(Q.get('dpr') || 1.5)); def(W, 'devicePixelRatio', { get: () => dpr });

  // ---- the kit the adapters use
  // Everything a game says goes out through here, with its name on it, whatever address the channel is at.
  let lastSaid = ['', 0]; const REAL = W.parent, inside = REAL !== W, post = m => { try { if (m && m.app === 'watch') { m = { ...m, game: W.__TV_GAME }; const k = JSON.stringify(m), t = performance.now(); if (k === lastSaid[0] && t - lastSaid[1] < 400) return; lastSaid = [k, t]; } REAL.postMessage(m, '*'); } catch (e) {} };
  if (inside) { const own = { postMessage: post, location: { origin: location.origin, href: location.href }, get frames() { return REAL.frames; } }; // a game's page inside the game's own page may still look up at what that page offers
    const stand = new Proxy(own, { get: (t, k) => { if (k in t) return t[k]; try { return REAL[k]; } catch (e) {} }, has: () => true }); try { W.parent = stand; } catch (e) {} def(W, 'parent', { value: stand, writable: true });
    // and what the channel says comes in as if from this page's own address, which is what the games listen for
    addEventListener('message', e => { const m = e.data; if (!m || e.__ok) return;
      // a page inside a game's own page: what that page says must seem to come from the parent this page can see
      if (m.app !== 'watch') { if (e.source !== REAL || typeof m !== 'object') return; e.stopImmediatePropagation(); const c = new MessageEvent('message', { data: m, origin: e.origin }); Object.defineProperty(c, 'source', { value: W.parent }); c.__ok = 1; W.dispatchEvent(c); return; }
      const mine = e.source === REAL || [...D.querySelectorAll('iframe')].some(f => f.contentWindow === e.source);
      if (!mine) { if (e.isTrusted) e.stopImmediatePropagation(); return; } 
      e.stopImmediatePropagation(); const c = new MessageEvent('message', { data: m, origin: location.origin }), from = e.source === REAL ? W.parent : e.source; Object.defineProperty(c, 'source', { value: from }); c.__ok = 1; W.dispatchEvent(c); }, true); }
  const say = (event, more) => { if (inside) post({ app: 'watch', event, ...more }); };
  let paused = false, began = false, over = false, style = Q.get('style') || '', actor = null;
  const raw = ms => new Promise(r => setTimeout(r, ms));
  const TV = W.TV = {
    Q, store: ls, get style() { return style; }, get paused() { return paused; },
    wait: async ms => { const end = performance.now() + ms; let left = ms; while (left > 0) { await raw(Math.min(left, 250)); if (!paused) left -= 250; } },
    until: async (fn, ms = 20000, step = 120) => { const t = performance.now(); for (;;) { let v; try { v = fn(); } catch (e) {} if (v) return v; if (performance.now() - t > ms) return null; await raw(step); } },
    $: s => D.querySelector(s), $$: s => [...D.querySelectorAll(s)],
    seen: el => !!el && el.getClientRects().length > 0 && getComputedStyle(el).visibility !== 'hidden',
    text: (sel, re) => [...D.querySelectorAll(sel)].find(e => re.test(e.textContent) && TV.seen(e)),
    async click(s, ms = 8000) { const el = typeof s === 'string' ? await TV.until(() => { const e = D.querySelector(s); return TV.seen(e) && e; }, ms) : s; if (!el) return false; TV.press(el); return true; },
    press(el) { const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; TV.ptr('pointerdown', x, y, el); TV.ptr('pointerup', x, y, el); (el.click ? el.click() : TV.ptr('click', x, y, el)); },
    ptr(type, x, y, el, o = {}) { el = el || D.elementFromPoint(x, y) || D.body; const down = /down|move/.test(type), i = { bubbles: true, cancelable: true, composed: true, view: W, clientX: x, clientY: y, screenX: x, screenY: y, button: 0, buttons: down && o.held !== false ? 1 : 0, pointerId: 1, isPrimary: true, pointerType: 'mouse', ...o };
      el.dispatchEvent(new PointerEvent(type, i)); const m = { pointerdown: 'mousedown', pointerup: 'mouseup', pointermove: 'mousemove' }[type]; if (m) el.dispatchEvent(new MouseEvent(m, i)); },
    tapAt(x, y, el) { TV.ptr('pointerdown', x, y, el); TV.ptr('pointerup', x, y, el); (el || D.elementFromPoint(x, y) || D.body).dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: W, clientX: x, clientY: y })); },
    async drag(x0, y0, x1, y1, ms = 1200, el, o) { el = el || D.elementFromPoint(x0, y0); TV.ptr('pointerdown', x0, y0, el, o); const n = Math.max(6, ms / 16 | 0); for (let i = 1; i <= n; i++) { const k = i / n, s = k * k * (3 - 2 * k); TV.ptr('pointermove', x0 + (x1 - x0) * s, y0 + (y1 - y0) * s, el, { movementX: (x1 - x0) / n, movementY: (y1 - y0) / n, ...o }); await raw(16); } TV.ptr('pointerup', x1, y1, el, o); },
    keyEv(type, code, to) { const L = /^Key(.)$/.exec(code), N = /^Digit(.)$/.exec(code), key = L ? L[1].toLowerCase() : N ? N[1] : code === 'Space' ? ' ' : code.replace(/(Shift|Control|Alt)(Left|Right)/, '$1'), kc = L ? L[1].charCodeAt(0) : N ? N[1].charCodeAt(0) : { Space: 32, Enter: 13, Escape: 27, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, ShiftLeft: 16, Tab: 9 }[code] || 0;
      const e = new KeyboardEvent(type, { bubbles: true, cancelable: true, composed: true, code, key, keyCode: kc, which: kc, shiftKey: held.has('ShiftLeft') }); (to || D.activeElement || D.body || W).dispatchEvent(e); },
    down(c) { if (!held.has(c)) { held.add(c); TV.keyEv('keydown', c); } }, up(c) { if (held.has(c)) { held.delete(c); TV.keyEv('keyup', c); } },
    async key(c, ms = 90) { TV.down(c); await TV.wait(ms); TV.up(c); }, letGo() { [...held].forEach(TV.up); },
    css(t) { const s = D.createElement('style'); s.textContent = t; (D.head || D.documentElement).append(s); return s; },
    ready(seconds) { if (!began) { began = true; say('ready', { style, seconds }); } }, chapter(title) { say('chapter', { title }); },
    ended() { if (!over) { over = true; TV.letGo(); say('ended'); } }, failed(reason) { over = true; say('failed', { reason: String(reason).slice(0, 200) }); },
    rnd: (a, b) => a + Math.random() * (b - a), pick: a => a[Math.random() * a.length | 0],
    // cut to the next place behind a short fade
    async fade(fn, ms = 450) { let v = D.getElementById('tv-fade'); if (!v) { v = D.createElement('div'); v.id = 'tv-fade'; v.style.cssText = 'position:fixed;inset:0;background:#000;opacity:0;z-index:2147483647;pointer-events:none;transition:opacity .45s'; D.documentElement.append(v); await raw(30); } v.style.opacity = 1; await raw(ms + 60); try { await fn(); } finally { await raw(220); v.style.opacity = 0; await raw(ms); } },
    adapter(a) { actor = a; if (a.css) TV.css(a.css); if (a.store) for (const k in a.store) ls.setItem(k, typeof a.store[k] === 'string' ? a.store[k] : JSON.stringify(a.store[k])); },
  };
  const held = new Set();
  addEventListener('message', e => { const m = e.data; if (!m || m.app !== 'watch' || !m.do) return; if (m.do === 'pause') paused = true; if (m.do === 'play') paused = false; if (m.do === 'sound') setLoud(!!m.on); });
  addEventListener('beforeunload', e => { e.stopImmediatePropagation(); }, true);
  addEventListener('error', e => { if (e.message) say('error', { message: String(e.message).slice(0, 160) }); });
  // tell the channel how smoothly it runs
  let n = 0, last = performance.now(); const beat = t => { n++; if (t - last > 3000) { say('fps', { fps: Math.round(n * 1000 / (t - last)) }); n = 0; last = t; } requestAnimationFrame(beat); }; requestAnimationFrame(beat);
  addEventListener('DOMContentLoaded', async () => {
    if (!actor) return;
    try {
      const ids = Object.keys(actor.styles); if (!actor.styles[style]) style = TV.pick(ids);
      if (actor.start) await actor.start(TV, style);
      const go = actor.styles[style]; await (go.run || go)(TV); TV.ended();
    } catch (x) { console.error(x); began ? TV.ended() : TV.failed(x && x.message || x); }
  });
})();
