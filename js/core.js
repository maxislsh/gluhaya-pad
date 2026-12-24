'use strict';
/* Глухая Падь: общие помощники, настройки, ввод */
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > Math.PI) d -= TAU; if (d < -Math.PI) d += TAU; return d; };
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)], chance = p => Math.random() < p;
function seeded(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const col = h => new THREE.Color(h).convertSRGBToLinear(), V3 = (x, y, z) => new THREE.Vector3(x, y, z), $ = id => document.getElementById(id);
const mx = (x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V3(sx, sy, sz));
const TOUCH = matchMedia('(pointer:coarse)').matches || 'ontouchstart' in window && !matchMedia('(pointer:fine)').matches;
const esc = s => String(s).replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const store = {
  get(k, d) { try { const v = localStorage.getItem('pad-' + k); return v === null ? d : JSON.parse(v); } catch { return d; } },
  set(k, v) { try { localStorage.setItem('pad-' + k, JSON.stringify(v)); return true; } catch { return false; } },
  del(k) { try { localStorage.removeItem('pad-' + k); } catch { } }
};
const OPT = Object.assign({ hi: !TOUCH, fx: TOUCH ? 1 : 2, sound: .8, steps: .5, sens: 1, dif: 1 }, store.get('opt', {}));
// сложность: урон сиплых, их число, скорость голода
const DIF = [{ n: 'Спокойно', dmg: .55, z: .7, need: .7 }, { n: 'Обычно', dmg: 1, z: 1, need: 1 }, { n: 'Сурово', dmg: 1.5, z: 1.4, need: 1.35 }];

/* ---------- ввод ---------- */
const inp = { x: 0, y: 0, tx: 0, ty: 0, dx: 0, dy: 0, fire: false, aim: false, run: false, keys: {}, hits: {} };
const hit = k => { if (inp.hits[k]) { inp.hits[k] = false; return true; } return false; };
addEventListener('keydown', e => { if (/INPUT|TEXTAREA/.test(document.activeElement?.tagName)) return; if (['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault(); if (!e.repeat) inp.hits[e.code] = true; inp.keys[e.code] = true; });
addEventListener('keyup', e => { inp.keys[e.code] = false; });
addEventListener('blur', () => { inp.keys = {}; inp.fire = inp.aim = false; });
function pollInput() {
  const k = inp.keys, on = (...c) => c.some(q => k[q]) ? 1 : 0;
  inp.x = clamp(on('KeyD', 'ArrowRight') - on('KeyA', 'ArrowLeft') + inp.tx, -1, 1); inp.y = clamp(on('KeyW', 'ArrowUp') - on('KeyS', 'ArrowDown') + inp.ty, -1, 1);
  inp.run = !!on('ShiftLeft', 'ShiftRight') || Math.hypot(inp.tx, inp.ty) > .93;
}
/* ---------- шум для рельефа ---------- */
const hash2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const vnoise = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return lerp(lerp(hash2(i, j), hash2(i + 1, j), a), lerp(hash2(i, j + 1), hash2(i + 1, j + 1), a), b); };
const fbm = (x, y, o = 4) => { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * vnoise(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; };
