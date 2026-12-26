// Agora: whole Sagas, one encounter after another, each with one homeland's creatures and one champion carried through.
// A match lasts forty minutes in real life, so each is played for real from its seed with the quiet rounds off camera,
// and the last few rounds on camera: shop, formation, fight. The keeper is agora-brain.js, which also found the seeds (tools/agora).
(() => {
  // n: the encounter. show: the rounds on camera. by/star/scars: how the champion arrives. end/hp: how it finished in rehearsal.
  const RUNS = {persia:{realm:"persia",champion:"simurgh",title:"Simurgh sets out",acts:[{n:1,seed:1011,show:[15,16,18,19,20],end:20,hp:17,name:"The Sundering",art:["bestiary/art/paintings/simurgh-1.jpg",12,44],line:"Simurgh sets out"},{n:2,seed:2113,show:[19,20,22,23],end:23,hp:20,by:"ibnsina",star:1,scars:1,name:"The Drowned Shrine",art:["bestiary/art/paintings/manticore-3.jpg",37,58],line:"Simurgh, with Manticore"},{n:3,seed:3012,show:[16,18,19,20],end:20,hp:11,by:"ibnsina",star:1,scars:2,name:"The Buried Treasury",art:["bestiary/art/paintings/karkadann-3.jpg",37,54],line:"Simurgh, with Karkadann"},{n:4,seed:4028,show:[19,20,22,23],end:23,hp:5,by:"ibnsina",star:2,scars:4,name:"The Sun Court",art:["bestiary/art/paintings/huma-3.jpg",48,27],line:"Simurgh, with Huma"},{n:5,seed:5003,show:[18,19,20,22],end:22,hp:10,by:"ibnsina",star:2,scars:5,name:"The Ishtar Gate",art:["bestiary/art/paintings/whitediv-3.jpg",49,35],line:"Simurgh, with Dīv-e Sepīd"},{n:6,seed:6061,show:[7,12,17,27,28,29],end:29,hp:28,by:"ibnsina",star:2,scars:6,name:"The Confluence",art:["bestiary/art/paintings/simurgh-3.jpg",9,44],line:"Simurgh travels on"}]},mesopotamia:{realm:"mesopotamia",champion:"lamassu",title:"Lamassu sets out",acts:[{n:1,seed:1108,show:[13,15,16,18,19],end:19,hp:50,name:"The Sundering",art:["bestiary/art/paintings/lamassu-1.jpg",49,34],line:"Lamassu sets out"},{n:2,seed:2061,show:[16,18,19,20],end:20,hp:14,by:"alfarabi",star:3,scars:1,name:"The Drowned Shrine",art:["bestiary/art/paintings/kusarikku-3.jpg",64,31],line:"Lamassu, with Kusarikku"},{n:3,seed:3059,show:[15,16,18,19],end:19,hp:36,by:"alfarabi",star:3,scars:1,name:"The Buried Treasury",art:["bestiary/art/paintings/humbaba-3.jpg",51,33],line:"Lamassu, with Humbaba"},{n:4,seed:4019,show:[19,20,22,23],end:23,hp:12,by:"alfarabi",star:3,scars:1,name:"The Sun Court",art:["bestiary/art/paintings/girtablilu-3.jpg",50,34],line:"Lamassu, with Girtablilu"},{n:5,seed:5016,show:[15,16,18,19],end:19,hp:29,by:"alfarabi",star:4,scars:2,name:"The Ishtar Gate",art:["bestiary/art/paintings/mushussu-3.jpg",42,27],line:"Lamassu, with Mushussu"},{n:6,seed:6102,show:[7,12,17,27,28,29],end:29,hp:21,by:"alfarabi",star:4,scars:1,name:"The Confluence",art:["bestiary/art/paintings/lamassu-3.jpg",52,35],line:"Lamassu travels on"}]},egypt:{realm:"nile",champion:"sphinx",title:"The Sphinx gets up",acts:[{n:7,seed:7050,show:[16,18,19,20],end:20,hp:10,name:"The Black Land",art:["bestiary/art/paintings/sphinx-1.jpg",46,45],line:"The Sphinx gets up"},{n:8,seed:8041,show:[18,19,20,22],end:22,hp:9,by:"hypatia",star:2,scars:1,name:"The Salt Road",art:["bestiary/art/portraits/bennu.webp",55,22],line:"The Sphinx, with Bennu"},{n:9,seed:9100,show:[15,16,18,19],end:19,hp:7,by:"hypatia",star:3,scars:2,name:"The Last Pool",art:["bestiary/art/portraits/ammit.webp",53,17],line:"The Sphinx, with Ammit"},{n:10,seed:10119,show:[16,18,19,20],end:20,hp:37,by:"hypatia",star:4,scars:3,name:"The House of Stone",art:["bestiary/art/portraits/jackal.webp",47,22],line:"The Sphinx, with the jackals"},{n:11,seed:11053,show:[13,15,16,18],end:18,hp:44,by:"hypatia",star:4,scars:4,name:"The Sealed Door",art:["bestiary/art/portraits/mummy.jpg",58,17],line:"The Sphinx, with the mummies"},{n:12,seed:12073,show:[7,12,17,25,26,27],end:27,hp:7,by:"hypatia",star:4,scars:5,name:"The Horizon",art:["bestiary/art/paintings/sphinx-1.jpg",46,45],line:"The Sphinx travels on"}]},arabia:{realm:"arabia",champion:"bahamut",title:"Bahamut sets out",acts:[{n:1,seed:1109,show:[16,18,19,20],end:20,hp:16,name:"The Sundering",art:["bestiary/art/paintings/bahamut-1.jpg",42,38],line:"Bahamut sets out"},{n:2,seed:2067,show:[19,20,22,23],end:23,hp:33,by:"ibnsina",star:1,scars:1,name:"The Drowned Shrine",art:["bestiary/art/paintings/ifrit-3.jpg",45,37],line:"Bahamut, with Ifrit"},{n:3,seed:3083,show:[15,16,18,19],end:19,hp:22,by:"ibnsina",star:2,scars:2,name:"The Buried Treasury",art:["bestiary/art/paintings/djinn-3.jpg",49,39],line:"Bahamut, with Djinn"},{n:4,seed:4102,show:[18,19,20,22],end:22,hp:26,by:"ibnsina",star:2,scars:3,name:"The Sun Court",art:["bestiary/art/paintings/ghoul-3.jpg",51,44],line:"Bahamut, with Ghoul"},{n:5,seed:5007,show:[16,18,19,20],end:20,hp:21,by:"ibnsina",star:3,scars:4,name:"The Ishtar Gate",art:["bestiary/art/paintings/marid-3.jpg",48,28],line:"Bahamut, with Marid"},{n:6,seed:6049,show:[7,12,17,31,32,33],end:33,hp:36,by:"ibnsina",star:4,scars:5,name:"The Confluence",art:["bestiary/art/paintings/bahamut-3.jpg",41,38],line:"Bahamut travels on"}]}};
  const Q = new URLSearchParams(location.search), base = new URL('.', document.currentScript.src), style = RUNS[Q.get('style')] ? Q.get('style') : Object.keys(RUNS)[Math.random() * Object.keys(RUNS).length | 0];
  if (Q.get('fast')) for (const a of RUNS[style].acts) a.show = a.show.slice(-2);
  const run = RUNS[style], i = Math.min(+(Q.get('i') || 0), run.acts.length - 1), act = run.acts[i];
  const go = k => location.replace(location.pathname + `?mode=saga${run.acts[k].n > 1 ? run.acts[k].n : ''}&seed=${run.acts[k].seed}&i=${k}&story=0&tut=0&tv=1&style=${style}&dpr=${Q.get('dpr') || 1.5}` + (Q.get('fast') ? '&fast=' + Q.get('fast') : ''));
  // Saga is behind a word on Will's own page. He asked for it on his channel, so the channel's pretend storage has been let in already.
  const won = [], from = {}; for (let n = 1; n < act.n; n++) won.push(n); if (act.by) from[act.n - 1] = { cid: run.champion, star: act.star, scars: act.scars, by: act.by };
  // keep hold of the match itself: the view keeps it to itself, but a new match is the one object that is given its players
  let G = null;
  Object.defineProperty(Object.prototype, 'players', { configurable: true, get() { return undefined; }, set(v) { Object.defineProperty(this, 'players', { value: v, writable: true, enumerable: true, configurable: true }); if (this.pool && this.setup && this.R) { G = this; delete Object.prototype.players; } } });
  TV.adapter({
    store: { 'agora-saga-open': '1', 'agora-saga': { won, from, told: won.concat(act.n) }, 'agora-modes-speed': Q.get('fast') || '1' },
    css: `.top .back,#menuBtn,#expand,.logbox,#inspect,#coach,.tools,#musicChip,.music-chip,.watch-controls,.btn3,#restoreHud,#mvp3,.skip-sundering,#tools,#armouryBtn,.arm-toggle,#counsel3 .deed,.battle-camera,.camera-look,.view-picker,[data-camera-action],.meter,.hud3,#toast,.lay-wall,.chron-actions,.chron-pick,.chron-switch,.chron-metrics,.chron-open,.chron-key{visibility:hidden!important}
      #gl3,#ov3{will-change:transform}
      #tv-cover{position:fixed;inset:0;z-index:2147482000;background:#050708;overflow:hidden;transition:opacity .9s}
      #tv-cover img.bg{position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;filter:brightness(.92);animation:tvdrift 16s ease-out both}
      #tv-cover::after{content:"";position:absolute;inset:0;background:linear-gradient(90deg,#030506e6 0,#03050688 38%,transparent 70%),linear-gradient(transparent 55%,#030506cc)}
      #tv-cover div{position:absolute;left:7vw;bottom:13vh;z-index:2;color:#f3e2b6;font-family:Cinzel,Georgia,serif;text-shadow:0 2px 14px #000}
      #tv-cover small{display:block;font:italic 600 clamp(16px,1.7vw,30px)/1.3 'Cormorant Garamond',Georgia,serif;color:#cdb98a}
      #tv-cover b{display:block;font-weight:500;font-size:clamp(30px,4.6vw,88px);line-height:1.1}
      @media (prefers-reduced-motion:reduce){#tv-cover img.bg{animation:none}}
      @keyframes tvdrift{from{transform:scale(1.1)}to{transform:scale(1)}}
      .tv-pick{outline:3px solid #ffd77a!important;outline-offset:3px;box-shadow:0 0 34px #ffbf4a99!important;transform:scale(1.03)!important;transition:transform .3s!important}`,
    styles: Object.fromEntries(Object.keys(RUNS).map(k => [k, { run: play }])),
  });
  if (!Q.get('mode')) { document.documentElement.style.background = '#050708'; go(0); return; }
  // the picture between encounters: up before the old page goes, and up again at once on the new one
  const card = a => { const c = document.createElement('div'); c.id = 'tv-cover'; c.innerHTML = `<img class="bg" src="../../${a.art[0]}" style="object-position:${a.art[1]}% ${a.art[2]}%" alt=""><div><small>${a.line}</small><b>${a.name}</b></div>`; return c; };
  const cover = card(act); document.documentElement.style.background = '#050708'; document.documentElement.append(cover);

  async function play(T) {
    const at = p => new URL(p, location.href).href, mods = ['js/agora/rules.js', 'js/agora/layers.js', '../js/data.js', '../js/sim.js', '../js/lobby.js', '../js/pool.js'];
    const [{ brain }, { hand }, R, L, D, S, B, P] = await Promise.all([import(new URL('agora-brain.js', base)), import(new URL('../hand.js', base)), ...mods.map(m => import(at(m)))]);
    const br = brain({ R, L, D, S, B, P }, run.realm), H = hand(), $ = T.$;
    T.ready(); T.chapter(act.name);
    const shown = performance.now(), modal = () => $('#modal').classList.contains('show'), shut = () => $('#modal').classList.remove('show'), redraw = () => { shut(); return T.key('Escape', 30); };
    await T.until(() => G && window.__b3 && T.seen($('#game')) && (G.opened || modal() || T.seen($('#council')) || $('#act.on')), 90000);
    if (R.inActs(G)) await T.until(() => !$('#act.on'), 15000);
    await T.wait(900);
    // the rounds nobody watches
    const skipTo = async round => { let k = 0; while (!G.over && G.round < round) { br.round(G); if (!(++k % 3)) await T.wait(20); } G.entrances = []; await redraw(); };
    await skipTo(act.show[0]);
    await T.until(() => window.__b3.figs?.size > 0, 15000); await T.wait(1200);
    await T.wait(Math.max(0, 3800 - (performance.now() - shown))); cover.style.opacity = 0; setTimeout(() => cover.remove(), 1000);
    for (const round of act.show) {
      if (G.over) break;
      if (G.round < round) await T.fade(() => skipTo(round));
      await shop(); await fight();
    }
    for (let k = 0; k < 6 && !G.over; k++) { await shop(); await fight(); } // if a round went another way than in rehearsal, play on
    await T.wait(Q.get('fast') ? 1500 : 5500); H.off();
    if (i + 1 < run.acts.length) { const c = card(run.acts[i + 1]); c.style.opacity = 0; document.documentElement.append(c); await c.querySelector('img').decode().catch(() => {}); c.style.opacity = 1; await T.wait(1300); go(i + 1); await new Promise(() => {}); }

    // a planning phase at a human pace: a dozen seconds at most, however much there is to do
    async function shop() {
      const t0 = performance.now(), quick = () => Q.get('fast') ? .08 : performance.now() - t0 > 9000 ? .12 : performance.now() - t0 > 6000 ? .45 : 1, beat = ms => T.wait(ms * quick());
      await T.wait(700);
      for (let k = 0; k < 90 && !G.over; k++) {
        const m = br.next(G), me = R.you(G); if (m.do === 'fight') break;
        const point = async (el, ms = 420) => { if (!T.seen(el)) return false; H.to(el); await beat(ms); H.tap(); return true; };
        if (m.do === 'answer') {
          if (!modal()) await T.until(modal, 1600);
          const s = m.q.kind === 'senate' ? `#box [data-law="${m.choice.law}"]` : m.q.kind === 'mat' ? '#box [data-leave=none],#box [data-pile=keep],#box [data-pass]' : `#box [data-i="${m.choice}"]`, el = modal() && $(s);
          if (el) { await beat(1300); const n = G.pending.length, q = G.pending[0]; await point(el, 700); (el.closest('.choice,.sage') || el).classList.add('tv-pick'); await beat(900); T.press(el);
            if (m.q.kind === 'senate') { await beat(500); const v = $('#box [data-a=vote]'); if (v) T.press(v); }
            await T.wait(260); if (G.pending[0] === q && G.pending.length === n) { br.perform(G, m); await redraw(); } }
          else { br.perform(G, m); await redraw(); }
        } else if (m.do === 'buy') { const el = $(`#shop .card[data-i="${m.slot}"]`), cid = me.shop[m.slot]; if (await point(el)) T.press(el); await T.wait(60); if (R.you(G).shop[m.slot] === cid) { br.perform(G, m); await redraw(); } await beat(420); }
        else if (m.do === 'roll' || m.do === 'xp') {
          const el = $(`#shopbar [data-a=${m.do}]`), was = me.shop.join() + me.gold + me.freeRolls; if (await point(el, 300)) { if (m.do === 'roll') G.tvRolls++; T.press(el); await T.wait(60); if (R.you(G).shop.join() + R.you(G).gold + R.you(G).freeRolls === was) { if (m.do === 'roll') G.tvRolls--; br.perform(G, m); await redraw(); } } else { br.perform(G, m); await redraw(); } await beat(450);
        } else if (m.do === 'item') { await point($(`#tray [data-i="${m.i}"]`), 240); br.perform(G, m); await redraw(); await beat(160); }
        else if (m.do === 'stand') { const s = m.off[0]; await point(s && $(`#bench .u[data-uid="${s.uid}"]`), 350); if (s) { const p = spot(s); if (p) { H.to(...p); await beat(450); H.tap(); } } br.perform(G, m); await redraw(); await beat(900); }
        else { br.perform(G, m); await redraw(); await beat(250); }
      }
      H.off();
    }
    // where a square of the floor is on the screen
    function spot({ c, r }) {
      try { const b = window.__b3, t = b.tiles.find(t => t.userData.c === c && t.userData.r === r), v = t.position.clone(); t.parent.localToWorld(v); v.project(b.camera); const q = $('#gl3').getBoundingClientRect(); return [q.left + (v.x + 1) / 2 * q.width, q.top + (1 - v.y) / 2 * q.height]; } catch (x) { return null; }
    }
    // The fight camera shows the whole hall. This leans in on the scrum and follows it, by moving the finished picture, so no arena tears.
    function lens() {
      const els = ['#gl3', '#ov3'].map(q => $(q)).filter(Boolean), t0 = performance.now(); let on = true, x = .5, y = .55, z = 1, last = t0;
      const step = now => {
        const dt = Math.min(.5, (now - last) / 1000), b = window.__b3; last = now; let tx = .5, ty = .5, tz = 1;
        try {
          const live = [...b.figs.values()].filter(f => f.unit ? f.unit.alive : f.g?.visible).map(f => { const v = f.g.position.clone(); v.y += .5; (f.g.parent || b.scene)?.localToWorld(v); v.project(b.camera); return [(v.x + 1) / 2, (1 - v.y) / 2]; }).filter(p => p[0] > 0 && p[0] < 1 && p[1] > 0 && p[1] < 1);
          if (on && live.length && now - t0 > 2600 && !(b.finishers?.on)) {
            const xs = live.map(p => p[0]), ys = live.map(p => p[1]), w = Math.max(...xs) - Math.min(...xs), h = Math.max(...ys) - Math.min(...ys);
            tx = (Math.max(...xs) + Math.min(...xs)) / 2; ty = (Math.max(...ys) + Math.min(...ys)) / 2; tz = Math.max(1.15, Math.min(2.3, .7 / Math.max(w * .9, h, .3)));
          }
        } catch (e) {}
        const k = 1 - Math.exp(-dt * .9); x += (tx - x) * k; y += (ty - y) * k; z += (tz - z) * k;
        const lim = 1 - 1 / z, ox = Math.max(0, Math.min(lim, x - .5 / z)), oy = Math.max(0, Math.min(lim, y - .5 / z));
        for (const e of els) { e.style.transformOrigin = '0 0'; e.style.transform = z < 1.004 ? '' : `scale(${z.toFixed(4)}) translate(${(-ox * 100).toFixed(3)}%,${(-oy * 100).toFixed(3)}%)`; }
        if (on || z > 1.01) requestAnimationFrame(step); else for (const e of els) e.style.transform = '';
      };
      requestAnimationFrame(step); return () => { on = false; z = Math.min(z, 1.25); };
    }
    async function fight() {
      if (G.over) return; const r = G.round, was = G.report, el = $('#shopbar [data-a=fight]');
      for (let k = 0; k < 6 && G.round === r && !G.fight && !G.over; k++) { shut(); if (k) await redraw(); H.to(el); await T.wait(450); H.tap(); T.press($('#shopbar [data-a=fight]') || el); await T.wait(700); }
      H.off(); const cam = lens();
      await T.until(() => G.over || G.round !== r && !G.fight, 600000, 200);
      cam();
      await T.until(() => G.report !== was, 45000, 200); // the water has risen, the act has changed, the floor is ours again
      await T.wait(900);
    }
  }
})();
