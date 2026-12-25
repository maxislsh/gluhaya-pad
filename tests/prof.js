// сколько стоит кадр: node prof.js [phone] ; время систем, вызовы отрисовки, треугольники в разных местах
const { open } = require('./lib.js');
(async () => {
  const ph = process.argv[2] === 'phone', { b, p } = await open(ph ? { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } : { viewport: { width: 960, height: 540 } }); await p.play();
  const r = await p.evaluate(() => {
    if (TOUCH) { VID.set(1); } const NM = { ENEMY, FAUNA, CAMP, FX, QUEST, MEN, EV, BOX, CAR, STORY, SEASON, BASE, GUIDE, CREW, GANG, CITY, DAM, TOWN, RAID, LIVE, SEA, NORTH, OCEAN, FACT, HUNT, WAR, WIN, HARD, PACE, DOG, MOOD, RWAY, TRK, ROAM, LINE, BPZ, NEAR, TREES, HANDS, SND, UI, GI, P, SNOWT }, T = {}, out = {};
    for (const n in NM) for (const f of ['upd', 'step', 'tick']) { const o = NM[n], g = o[f]; if (typeof g !== 'function') continue; o[f] = function (...a) { const t = performance.now(); try { return g.apply(this, a); } finally { const k = n + '.' + f; T[k] = (T[k] || 0) + performance.now() - t; } }; }
    const spots = { хутор: [84, 280], деревня: [-70, 335], лес: [-250, 60], Лог: [5, -180], станция: [240, 550], город: null }; W.day = 3; W.t = 12; ROAM.nx = 1e9;
    for (const s in spots) { if (!spots[s]) continue; const [x, z] = spots[s]; P.x = x; P.z = z; P.y = groundAt(x, z, 1e9) + .02; for (let i = 0; i < 60; i++) { P.hp = 100; step(1 / 30); view(1 / 30); } for (const k in T) T[k] = 0; let ts = 0, tv = 0, mx = 0; for (let i = 0; i < 240; i++) { P.hp = 100; P.yaw += .02; const a = performance.now(); step(1 / 60); const c = performance.now(); view(1 / 60); const d = performance.now(); ts += c - a; tv += d - c; mx = Math.max(mx, d - a); } R3.info.autoReset = false; R3.info.reset(); R3.shadowMap.needsUpdate = true; GFX.render(); const I = R3.info.render; out[s] = { step: +(ts / 240).toFixed(2), view: +(tv / 240).toFixed(2), худший: +mx.toFixed(1), вызовов: I.calls, тыс_треуг: Math.round(I.triangles / 1000), тяжёлые: Object.entries(T).sort((a, b) => b[1] - a[1]).slice(0, 7).map(q => q[0] + ' ' + (q[1] / 240).toFixed(2)).join(', ') }; }
    out.память = [Math.round((performance.memory || {}).usedJSHeapSize / 1e6), R3.info.memory.geometries, R3.info.memory.textures]; return out;
  }); for (const k in r) console.log(k, JSON.stringify(r[k])); await b.close();
})();
