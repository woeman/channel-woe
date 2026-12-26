// Channel Woe: the menu, the running order and the changeovers.
import { Screen, STYLES as S } from './screen.js';
const $ = i => document.getElementById(i), W = self.WOE, ART = self.WOE_ART, Q = new URLSearchParams(location.search);
const sleep = ms => new Promise(r => setTimeout(r, ms)), pick = a => a[Math.random() * a.length | 0], shuffle = a => { a = [...a]; for (let i = a.length; i > 1;) { const j = Math.random() * i-- | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const kept = { get(k, d) { try { return JSON.parse(localStorage.getItem('channel-woe:' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('channel-woe:' + k, JSON.stringify(v)); } catch { } } };

// each channel's own terminal: the hand it draws in, and its phosphor
const T = (style, ink, paper, hot) => ({ style: S[style], tone: { ink, paper, hot } });
const LOOK = {
  mix: T('letters', '#ffb040', '#0e0702', '#fff1cf'), permafrost: T('engrave', '#e8dcc0', '#14202b', '#ff5a3c'), vassalia: T('contour', '#ffc861', '#0a1420', '#fff3d0'), yew: T('engrave', '#d8c27a', '#10140a', '#fff6d2'),
  farmhammer: T('dots', '#ff7a2e', '#130605', '#ffe3a0'), minuit: T('dither', '#8fb7ff', '#060a1c', '#ffd98a'), weefling: T('ridges', '#46f0d0', '#02141a', '#eafff6'), glowstead: T('letters', '#a6ff5c', '#071004', '#fbffd0'),
  mise: T('dots', '#ffb46a', '#160a08', '#fff0dc'), gullane: T('contour', '#7dff9b', '#04130b', '#f4ffd8'), mahjong: T('signs', '#7ff0b2', '#03120d', '#fff0c0'), soosh: T('mosaic', '#ff9d8a', '#12080c', '#ffffff'),
  kaizen: T('signs', '#ff6a55', '#0b1030', '#fff2dc'), ozbot: T('mosaic', '#ffd25a', '#0b0a14', '#ffffff'), mountainside: T('contour', '#ffa46a', '#100b16', '#fff0d8'), kurrajong: T('ridges', '#ffae5c', '#150804', '#fff0c8'),
  wollongong: T('dither', '#c9f27a', '#0a1208', '#fffde0'), nhuum: T('contour', '#c79bff', '#0a0616', '#f6ecff'), lull: T('dots', '#7fe0ff', '#041018', '#ffffff'), agora: T('engrave', '#ff9a5a', '#120509', '#ffe9b8'), orbit: T('letters', '#7fd0ff', '#030812', '#ffffff'),
  pharmageddon: T('mosaic', '#ff6ad0', '#10041a', '#ffffff'), planets: T('contour', '#ff8ad8', '#07040f', '#ffffff'), skate: T('dither', '#ffb05c', '#140a10', '#fff4d8'), ski: T('ridges', '#cfe6ff', '#070d1a', '#ffffff'), sea: T('engrave', '#7fd6e8', '#03101a', '#fdf6d8'), dragon: T('contour', '#ff8f5a', '#12070e', '#fff0c0'),
  space: T('ridges', '#b6a2ff', '#05040f', '#ffffff'), warlock: T('letters', '#c48bff', '#0b0416', '#fff0ff'), horse: T('dots', '#ff8a3c', '#120604', '#ffe9b0'), car: T('dither', '#7fe8d0', '#04100f', '#fff4d0'),
  ads: T('dots', '#ffcf5a', '#1a0d06', '#fff6dc'), comics: T('dither', '#fff0d0', '#1a0c0a', '#ff7a4a'), gallery: T('engrave', '#ffd9a0', '#0d0a10', '#ffffff'),
};
const CH = [
  { id: 'mix', name: 'Everything', line: 'All of it, all night, in no sensible order' },
  ...W.games.map(g => ({ id: g.id, name: g.name, line: g.line, g })),
  { id: 'ads', name: 'The ad break', line: 'A word from businesses that no longer exist' },
  { id: 'comics', name: 'The funnies', line: 'Hell, high water and quarterly targets' },
  { id: 'gallery', name: 'The gallery', line: 'Paintings from every world, hung in the dark' },
].map((c, i) => ({ ...c, no: String(i).padStart(2, '0'), look: LOOK[c.id] || LOOK.mix }));

// ---- pictures
const sheets = new Map(); // a few pictures share each sheet
async function sheet(name) {
  if (!sheets.has(name)) { sheets.set(name, fetch('art/' + name + (self.WOE_EXT || '.avif')).then(r => { if (!r.ok) throw new Error('picture sheet ' + r.status); return r.blob(); }).catch(e => { sheets.delete(name); throw e; })); const old = [...sheets.keys()].filter(k => !k.startsWith('menu')); if (old.length > 5) sheets.delete(old[0]); }
  return sheets.get(name);
}
const picture = async e => createImageBitmap(await sheet(e[0]), e[1], e[2], e[3], e[4]);

// ---- the running order. Every game keeps its place, so it shows a different run each time it comes round.
const shown = kept.get('turns', {});
function run(g, long) {
  const n = shown[g.id] = (shown[g.id] ?? -1) + 1; kept.set('turns', shown); return { k: 'game', g, s: g.styles[n % g.styles.length], long };
}
function* mix() {
  let comics = [], walls = [], first = true;
  for (;;) {
    const big = shuffle(W.games.filter(g => g.wow > 2)), small = shuffle(W.games.filter(g => g.wow < 3)), lap = [];
    if (first) for (const id of ['minuit', 'permafrost']) { const i = big.findIndex(g => g.id === id); if (i >= 0) big.unshift(...big.splice(i, 1)); } first = false;
    while (big.length || small.length) { if (big.length) lap.push(big.shift()); if (small.length) lap.push(small.shift()); }
    for (let i = 0; i < lap.length; i++) {
      yield run(lap[i]);
      if (i % 5 === 2) { if (!comics.length) comics = shuffle(ART.comics); yield { k: 'stills', kind: 'comics', ...comics.pop(), max: 8 }; }
      if (i % 5 === 4) { if (!walls.length) walls = shuffle(ART.gallery); yield { k: 'stills', kind: 'gallery', ...walls.pop(), max: 7 }; }
    }
  }
}
function* order(c) {
  if (c.id === 'mix') return yield* mix();
  if (c.g) for (;;) yield run(c.g, true);
  for (;;) for (const s of shuffle(c.id === 'ads' ? [{ t: 'The ad break', s: '', p: null }] : ART[c.id])) yield { k: 'stills', kind: c.id, ...s };
}
let adAt = kept.get('ad', 0); const nextAd = () => { const a = ART.ads[adAt++ % ART.ads.length]; kept.set('ad', adAt % ART.ads.length); return a; };

// ---- the set
let tube, at = 0, on = null, tuned = 0, paused = false, frame = null, sharp = kept.get('sharp', 1.5);
const live = n => n === tuned, body = document.body;
async function hold(ms, n) { let left = ms; while (left > 0 && live(n) && !skipping) { await sleep(Math.min(120, left)); if (!paused && !document.hidden) left -= 120; } }
let skipping = false;

const adMove = () => { const s = Math.random() < .5 ? 1 : -1; return { whole: 1, zoom: [.97, 1.035], pan: [0, 0, 0, 0], secs: 14, telly: .75, dir: s }; };
async function poster(n, ms) { const img = await picture(nextAd()); if (!live(n)) return; tube.show(img, { ...LOOK.ads, tone: LOOK.ads.tone, colour: [0, 1], edge: -1, bloom: 1.1, ...adMove() }, 700); await hold(ms, n); }
async function card(ch, title, n, ms) {
  const img = await picture(pick(ART.menu[ch.id] || ART.menu.mix)); if (!live(n)) return; tube.fuzz(.8);
  tube.show(img, { ...ch.look, tone: ch.look.tone, colour: [0, .95], edge: .34, wait: 1.1, bloom: 2.6, telly: .8, zoom: [1.08, 1.2], pan: [-.3, 0, .3, .1], secs: 14 }, 350); tube.shade = .55;
  paint(ch.look); $('cardName').textContent = ch.name; $('cardRun').textContent = title || ''; body.dataset.card = 1; await hold(ms, n);
}
const uncard = () => { delete body.dataset.card; tube.shade = 0; };
const paint = l => { const r = document.documentElement.style; r.setProperty('--ink', l.tone.ink); r.setProperty('--paper', l.tone.paper); r.setProperty('--hot', l.tone.hot); };

function open(p) { // starts a game out of sight and reports what it says
  close(); const f = document.createElement('iframe'), st = { ready: false, over: false, failed: '', heard: 0, chapter: 0, slow: 0, born: performance.now() };
  f.allow = 'autoplay'; f.tabIndex = -1; f.title = p.g.name + ' playing itself'; f.src = 'play/' + p.g.id + '/' + W.address(p.g, p.s[0], sharp); $('set').append(f); frame = { f, st, p };
  return frame;
}
function close() { if (!frame) return; const f = frame.f; frame = null; f.src = 'about:blank'; f.remove(); }
const tell = d => { try { frame?.f.contentWindow.postMessage({ app: 'watch', do: d }, '*'); } catch { } };
addEventListener('message', e => {
  if (!frame || e.source !== frame.f.contentWindow || !e.data || e.data.app !== 'watch') return; const st = frame.st, m = e.data; st.heard = performance.now();
  if (m.event === 'ready') st.ready = true; if (m.event === 'chapter') st.chapter = performance.now(); if (m.event === 'ended') st.over = true; if (m.event === 'failed') { st.failed = m.reason || 'stopped'; st.over = true; }
  if (m.event === 'fps' && st.ready) st.slow = m.fps < 20 ? st.slow + 1 : 0; if (Q.has('log')) console.log('watch', JSON.stringify(m));
});

async function game(p, n, c, cold) {
  const ch = CH.find(x => x.id === p.g.id), box = open(p), st = box.st, up = () => st.ready || st.over;
  if (!cold) { await poster(n, 7000); if (live(n) && !skipping && c.id === 'mix') await poster(n, 7000); }
  skipping = false; if (!live(n)) return; await card(ch, p.s[1], n, up() ? 4200 : 5200);
  while (live(n) && !up() && !skipping && performance.now() - st.born < 130000) { uncard(); await poster(n, 6500); }
  if (!live(n)) return; if (!st.ready || st.over || skipping) { console.warn('Channel Woe: passed over', p.g.id, p.s[0], st.failed || 'no picture'); skipping = false; close(); return; }
  if (!body.dataset.card) await card(ch, p.s[1], n, 2600); if (!live(n)) return;
  tell('play'); tube.fuzz(1); body.dataset.play = 1; await sleep(700); uncard(); tube.stop(); label(ch, p.s[1]);
  // in the mix a long run gives way at a chapter break; on its own channel it plays right through
  const full = (p.s[2] * 1.3 + 1) * 60000, turn = p.long ? full : Math.min(full, [0, 4, 7, 15][p.g.wow] * 60000); let seen = 0, last = performance.now();
  while (live(n) && !st.over && !skipping) {
    await sleep(500); const t = performance.now(), d = t - last; last = t; if (document.hidden || paused) { st.heard = t; continue; } seen += Math.min(d, 2000);
    if (st.heard && t - st.heard > 45000) { console.warn('Channel Woe: stalled', p.g.id); break; }
    if (st.slow > 6 && sharp > .75) { sharp = Math.max(.75, sharp - .25); kept.set('sharp', sharp); st.slow = -20; }
    if (seen > full || (seen > turn && (t - st.chapter < 700 || seen > turn + 120000))) break;
  }
  if (st.over && !skipping && live(n)) await hold(3500, n);
  skipping = false; if (!live(n)) return; tube.start(); tube.fuzz(1); tube.show(await picture(nextAd()), { ...LOOK.ads, tone: LOOK.ads.tone, colour: [0, 1], edge: -1, bloom: 1.1, ...adMove() }, 1); delete body.dataset.play; close();
}
async function stills(p, n) {
  const c = CH.find(x => x.id === p.kind); if (p.kind !== 'ads') { await card(c, p.s ? p.t + ': ' + p.s : p.t, n, 3800); skipping = false; if (!live(n)) return; } uncard(); label(c, p.s || p.t);
  if (p.kind === 'ads') { for (let i = 0; i < 40 && live(n); i++) { await poster(n, 9000); skipping = false; } return; }
  const list = p.max && p.p.length > p.max ? (p.kind === 'comics' && p.t !== 'Oddly Enough' ? p.p.slice(0, p.max) : shuffle(p.p).slice(0, p.max)) : p.p, strip = p.t === 'Oddly Enough';
  for (const e of list) {
    let img; try { img = await picture(e); } catch (x) { console.warn(x); continue; } if (!live(n)) return; const whole = strip || e[3] / e[4] < 1.25 ? 1 : 0, s = Math.random() < .5 ? 1 : -1;
    tube.show(img, { ...c.look, tone: c.look.tone, colour: [0, 1], edge: -1, bloom: 1.8, telly: strip ? .3 : .12, whole, zoom: whole ? [1, 1.03] : Math.random() < .5 ? [1.02, 1.16] : [1.16, 1.03], pan: whole ? [0, 0, 0, 0] : [-.5 * s, -.3, .5 * s, .3], secs: strip ? 14 : 11 }, 1100);
    await hold(strip ? 11000 : 8500, n); if (skipping) { skipping = false; break; }
  }
}
async function tune(i) {
  at = i; const c = CH[i], n = ++tuned; on = c; body.dataset.on = 1; skipping = false; setPause(false); close(); delete body.dataset.play; uncard(); tube.start(); awake(); label(c, ''); hud();
  let cold = true, bad = 0; for (const p of order(c)) {
    if (!live(n)) return; try { if (p.k === 'game') await game(p, n, c, cold); else await stills(p, n); bad = 0; } catch (e) { console.warn('Channel Woe:', e); if (++bad > 5) await sleep(4000); await sleep(300); } cold = false;
  }
}
const label = (c, run) => { $('no').textContent = c.no; $('who').textContent = c.name; $('what').textContent = run; paint(c.look); };
function setPause(v) { paused = v; tell(v ? 'pause' : 'play'); $('bPause').textContent = v ? 'Play' : 'Pause'; }
// a new version of the page restarts it: carry on with the channel that was on
setInterval(() => { if (on && !document.hidden) kept.set('on', { id: on.id, t: Date.now() }); }, 3000);
let lock; async function awake() { try { lock = await navigator.wakeLock?.request('screen'); } catch { } }
addEventListener('visibilitychange', () => { if (!document.hidden && on) awake(); });

// ---- the menu
let look = 0;
function menu() { kept.set('on', null); tuned++; on = null; close(); setPause(false); delete body.dataset.play; delete body.dataset.on; uncard(); tube.start(); focus(at, true); }
async function focus(i, now) {
  i = (i + CH.length) % CH.length; if (i === at && !now) return; at = i; const c = CH[i], n = ++look; paint(c.look); $('name').textContent = c.name; $('line').textContent = c.line;
  for (const b of $('list').children) b.setAttribute('aria-current', +b.dataset.i === i); $('list').children[i].scrollIntoView({ block: 'nearest' }); tube.fuzz(.55); tube.tint(c.look.tone); tube.shade = innerWidth > 760 ? .74 : .3;
  const pics = ART.menu[c.id] || ART.menu.mix; let k = 0;
  while (n === look && !on) {
    const img = await picture(pics[k++ % pics.length]); if (n !== look || on) return;
    tube.show(img, { ...c.look, tone: c.look.tone, colour: [0, 1], edge: innerWidth > 760 ? .56 : .3, wait: .5, bloom: 3.2, telly: .9, zoom: [1.06, 1.2], pan: [-.4, 0, .2, .1], secs: 16 }, k === 1 ? 300 : 1300); await sleep(11000);
  }
}
$('list').style.setProperty('--rows', CH.length); CH.forEach((c, i) => { const b = document.createElement('button'); b.dataset.i = i; b.innerHTML = '<i></i><b></b>'; b.children[0].textContent = c.no; b.children[1].textContent = c.name; b.style.setProperty('--own', c.look.tone.ink); b.onpointerenter = e => { if (e.pointerType === 'mouse') focus(i); }; b.onfocus = () => focus(i); b.onclick = () => { if (matchMedia('(hover:none)').matches && at !== i) return focus(i); tune(i); }; $('list').append(b); });

// ---- the controls: they show when you move and leave when you stop
let quiet; function hud() { body.dataset.hud = 1; clearTimeout(quiet); quiet = setTimeout(() => { if (!paused) delete body.dataset.hud; }, 3200); }
for (const e of ['pointermove', 'pointerdown', 'touchstart']) addEventListener(e, () => on && hud(), { passive: true });
const full = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.().catch(() => { });
$('go').onclick = () => tune(at); $('bMenu').onclick = menu; $('bNext').onclick = () => { setPause(false); skipping = true; }; $('bPause').onclick = () => setPause(!paused); $('bFull').onclick = $('mFull').onclick = full; $('glass').ondblclick = full;
addEventListener('keydown', e => {
  if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key, go = f => { e.preventDefault(); f(); };
  if (k === 'f' || k === 'F') return go(full);
  if (!on) { if (k === 'ArrowDown') go(() => focus(at + 1)); else if (k === 'ArrowUp') go(() => focus(at - 1)); else if (k === 'Enter' || k === ' ') go(() => tune(at)); return; }
  hud(); if (k === 'Escape' || k === 'Backspace' || k === 'm') go(menu); else if (k === ' ') go(() => setPause(!paused)); else if (k === 'ArrowRight' || k === 'n') go($('bNext').onclick); else if (k === 'ArrowDown') go(() => tune((at + 1) % CH.length)); else if (k === 'ArrowUp') go(() => tune((at + CH.length - 1) % CH.length));
});
setInterval(() => { if (document.activeElement === frame?.f) { frame.f.blur(); window.focus(); } }, 400); // a game must not take the keys

try {
  tube = new Screen($('tube')); if (Q.has('q')) { tube.scale = +Q.get('q'); tube.size(); } Promise.all([document.fonts.load('50px VT323'), document.fonts.load('80px Workbench')]).then(() => tube.glyphs()).catch(() => { });
  const was = kept.get('on', null), again = was && Date.now() - was.t < 20000 ? CH.findIndex(c => c.id === was.id) : -1;
  tube.start(); focus(Math.max(0, again, CH.findIndex(c => c.id === Q.get('ch'))), true); if (Q.has('go') || again >= 0) tune(at); setTimeout(() => { delete body.dataset.boot; }, 1900);
} catch (e) { $('line').textContent = e.message; delete body.dataset.boot; console.error(e); }
self.CHANNEL = { CH, tune, menu, get state() { return { on: on?.id, run: frame?.p.s[0], game: frame?.p.g.id, st: frame?.st, play: !!body.dataset.play, sharp }; } };
