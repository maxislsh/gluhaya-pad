// обстановка домов: никто и ничто не застряло в новой мебели, двери свободны. node w26.js [free|walk]
const { open } = require('./lib.js'); (async () => { const { b, p } = await open({ viewport: { width: 200, height: 120 } }); await p.play(); await p.evaluate(() => FURN.ready); const K = process.argv[2] || 'free';
  if (K === 'free') console.log(JSON.stringify(await p.evaluate(() => {
    const bad = [], hit = (x, z, y, r = .28) => collide({ x, z }, r, y + .05, 1.6); let n = 0;
    for (const d of DOORS) { if (d.x > 1500 || !d.b || d.b.t === 'priv') continue; const o = d.sol.off; d.sol.off = true; for (const [k, q] of [['in', d.in], ['out', d.out]]) { n++; if (hit(q[0], q[1], d.y, .22)) bad.push(['дверь', k, d.b.t, d.b.v, +d.x.toFixed(1), +d.z.toFixed(1)]); } d.sol.off = o; }
    for (const m of MEN.L) { n++; if (hit(m.x, m.z, m.y ?? groundAt(m.x, m.z, 99), .2)) bad.push(['человек', m.id || m.n || '', +m.x.toFixed(1), +m.z.toFixed(1)]); }
    for (const [k, q] of Object.entries(QSPOT)) if (Array.isArray(q) && typeof q[0] === 'number') { n++; let ok = 0; for (let a = 0; a < 16; a++) for (const r of [.5, .8, 1.1]) { const x = q[0] + Math.cos(a * .393) * r, z = q[1] + Math.sin(a * .393) * r; if (!hit(x, z, groundAt(x, z, q[2] + .3))) ok++; } if (ok < 5) bad.push(['задание', k, ok]); }
    for (const w of BOX.L) { if (w.x > 1500) continue; n++; let ok = 0; for (let a = 0; a < 16; a++) for (const r of [.6, .9, 1.2]) { const x = w.x + Math.cos(a * .393) * r, z = w.z + Math.sin(a * .393) * r; if (!hit(x, z, groundAt(x, z, w.y)) && Math.abs(groundAt(x, z, w.y) - w.y) < 1.6) ok++; } if (ok < 3) bad.push(['ящик', w.k, +w.x.toFixed(1), +w.z.toFixed(1), ok]); }
    return { проверено: n, вещей: FURN.L.length, плохо: bad.length, bad: bad.slice(0, 40) }; })));
  await b.close(); })();
