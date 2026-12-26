// How Channel Woe plays a Saga match of Agora: a sensible keeper with a soft spot for one homeland.
// Pure: it is given Agora's own rule modules (R rules.js, L layers.js, D data.js, S sim.js, B lobby.js, P pool.js) and makes every
// move through the game's own verbs, so a seed plays out the same here, in Node and on camera.
export function brain({ R, L, D, S, B, P }, realm) {
  const { byId, TRAITS, traitsOf } = D, worth = u => byId[u.cid].cost * P.STAR_COPIES[u.star], home = cid => byId[cid].realm === realm;
  const wide = u => byId[u.cid].dragon ? 2 : 1, own = me => [...me.board, ...me.bench];
  function team(units, places) {
    const out = [], left = units.slice(); let used = 0;
    for (;;) {
      const n = S.traitCounts(out), have = new Set(out.map(u => u.cid)); let best = null, top = -1;
      for (const u of left) {
        const d = byId[u.cid]; if (used + wide(u) > places || d.dragon && out.some(x => byId[x.cid].dragon)) continue;
        const lit = have.has(u.cid) ? 0 : traitsOf(d).reduce((s, k) => s + S.tierOf(k, (n[k] || 0) + 1) - S.tierOf(k, n[k] || 0), 0);
        const v = worth(u) * (home(u.cid) ? 1.5 : 1) + (home(u.cid) ? 5 : 0) + 4 * lit + (R.isCarried(u) ? 8 : 0);
        if (v > top) { top = v; best = u; }
      }
      if (!best) return out; out.push(best); left.splice(left.indexOf(best), 1); used += wide(best);
    }
  }
  const fresh = G => { if (G.tvRound !== G.round) { G.tvRound = G.round; G.tvRolls = 0; G.tvStones = 0; } };
  // Who is worth buying: anyone from home, a second or third copy, a dear one, or a body while the floor is empty.
  function wants(G, cid) {
    const me = R.you(G), all = own(me), same = all.filter(u => u.cid === cid && u.star < 3), one = same.filter(u => u.star === 1).length;
    if (byId[cid].dragon && all.some(u => byId[u.cid].dragon) && !same.length) return 0;
    if (one >= 2) return 9; if (home(cid)) return 7 + byId[cid].cost / 10;
    if (same.length) return 4; if (all.length < me.lvl) return 5;
    const t = S.traitCounts(team(all, me.lvl)); if (traitsOf(byId[cid]).some(k => t[k] && TRAITS[k]?.th.includes(t[k] + 1))) return 3;
    return byId[cid].cost >= 4 ? 3 : 0;
  }
  function spots(G, pick) {
    const me = R.you(G), out = B.flip(R.onGround(G, me, B.placeArmy(pick.map(u => ({ cid: u.cid, star: u.star, uid: u.uid }))))), top = R.frontRow(G);
    const open = (c, r) => !R.solidAt(G, me, c, r) && !out.some(x => x.c === c && x.r === r);
    for (const s of out) if (s.r < top || top < S.HALF && s.r === S.HALF && byId[s.cid].range < 2) find: for (let r = top; r < S.ROWS; r++) for (const c of [s.c, 3, 2, 4, 1, 5, 0, 6]) if (open(c, r)) { s.c = c; s.r = r; break find; }
    return out.map(({ uid, c, r }) => ({ uid, c, r }));
  }
  function pickAnswer(G, q) {
    const me = R.you(G), all = own(me);
    if (q.kind === 'carousel') return q.options.map((o, i) => ({ i, s: wants(G, o.cid) * 2 + byId[o.cid].cost })).sort((a, b) => b.s - a.s)[0].i;
    if (q.kind === 'senate') return { law: 0, buy: R.spendable(G) >= 20 ? 1 : 0, bribe: false, move: false };
    if (q.kind === 'bargain') return me.hp > 34 ? q.options[0] : 'refuse';
    if (q.kind === 'labour') return q.options.includes('bricks') ? 'bricks' : q.options[0];
    if (q.kind === 'mat') return q.step === 'offers' ? 'keep' : 'none';
    if (q.kind === 'tile') return 0;
    return q.options[0];
  }
  // the one next thing to do
  function next(G) {
    fresh(G); const me = R.you(G); if (G.pending.length) return { do: 'answer', q: G.pending[0], choice: pickAnswer(G, G.pending[0]) };
    const st = R.stageOf(G), all = own(me), low = me.hp < G.startHp * .45, goal = [0, 3, 5, 6, 7, 8, 9, 9][Math.min(st + 1, 7)], gold = R.spendable(G);
    const floor = low || st <= 1 ? 0 : st === 2 ? 10 : st === 3 ? 20 : 10;
    const offers = me.shop.map((cid, i) => cid && { cid, i, w: wants(G, cid) }).filter(o => o && o.w && R.priceOf(G, o.cid) <= gold).sort((a, b) => b.w - a.w);
    const buy = o => {
      if (R.hasRoom ? R.hasRoom(me, o.cid) : R.seated(me) < R.BENCH) return { do: 'buy', slot: o.i, cid: o.cid };
      const keep = new Set(team(all, me.lvl)), out = me.bench.filter(u => !keep.has(u) && !R.isCarried(u)).sort((a, b) => home(a.cid) - home(b.cid) || worth(a) - worth(b))[0];
      return out && { do: 'sell', uid: out.uid, cid: out.cid };
    };
    if (offers[0] && (offers[0].w >= 9 || all.length < me.lvl)) { const m = buy(offers[0]); if (m) return m; }
    if (me.lvl < goal && gold >= R.XPBUY + (st >= 3 && !low ? 8 : 0)) return { do: 'xp' };
    for (const o of offers) { const m = buy(o); if (m) return m; }
    const gate = G.on.monumental && R.openCourse(G);
    if (gate && gold >= Math.max(floor, 6) + 2 && G.tvStones < 14) return { do: 'lay', wid: gate.id };
    if (G.tvRolls < 10 && gold - R.rollCost(G, me) >= floor && (st >= 3 || low || R.rollCost(G, me) === 0)) return { do: 'roll' };
    if (G.on.tomb && !me.tomb) { const t = team(all, me.lvl), u = all.filter(u => !t.includes(u) && !R.tombReason(G, me, u.uid)).sort((a, b) => worth(b) - worth(a))[0]; if (u) return { do: 'bury', uid: u.uid }; }
    if (G.on.walls && me.stones > 0) { const at = L.WALL_PLANS[0].find(([c, r]) => !R.wallReason(G, me, c, r)); if (at) return { do: 'wall', at }; }
    const pick = team(all, me.lvl), want = spots(G, pick), off = want.filter(s => { const u = me.board.find(x => x.uid === s.uid); return !u || u.c !== s.c || u.r !== s.r; });
    if (off.length || me.board.length !== want.length) return { do: 'stand', want, off };
    for (const u of pick.slice().sort((a, b) => home(b.cid) - home(a.cid) || worth(b) - worth(a))) for (let i = me.tray.length - 1; i >= 0; i--) if (u.items.length < 3 && !(G.tvNo || []).includes(i + ':' + u.uid + me.tray.length)) return { do: 'item', i, uid: u.uid };
    return { do: 'fight' };
  }
  function stand(G, want) {
    const me = R.you(G), all = own(me); for (const u of all) { delete u.c; delete u.r; }
    me.board = want.map(s => Object.assign(all.find(u => u.uid === s.uid), { c: s.c, r: s.r })); me.bench = all.filter(u => !me.board.includes(u)); return true;
  }
  function perform(G, m) {
    switch (m.do) {
      case 'answer': return R.answer(G, m.choice);
      case 'buy': return R.buy(G, m.slot); case 'sell': return R.sell(G, m.uid); case 'xp': return R.buyXP(G);
      case 'roll': G.tvRolls++; return R.roll(G); case 'lay': G.tvStones++; return R.layStone(G, m.wid, 2);
      case 'bury': return R.bury(G, m.uid); case 'wall': return R.layWall(G, ...m.at); case 'stand': return stand(G, m.want);
      case 'item': { const n = R.you(G).tray.length, ok = R.giveItemTo(G, m.i, m.uid); if (!ok) (G.tvNo = G.tvNo || []).push(m.i + ':' + m.uid + n); else G.tvNo = []; return true; }
    }
  }
  // a whole planning phase at once, for the rounds nobody watches
  function plan(G) { for (let i = 0; i < 120; i++) { const m = next(G); if (m.do === 'fight') return; if (perform(G, m) === false) return; } }
  function round(G) { plan(G); const F = R.startFight(G); if (!F) return null; const res = R.finishFight(G); return { F, res }; }
  return { next, perform, plan, round, team, wants, own, worth };
}
