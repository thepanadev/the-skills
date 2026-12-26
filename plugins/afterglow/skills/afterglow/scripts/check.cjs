// Checks the engine against the curve it promises. Usage: node check.cjs  (needs Playwright with Chromium)
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const root = path.join(__dirname, '..', 'assets');
(async () => {
  const server = http.createServer((q, r) => {
    if (q.url === '/') { r.setHeader('content-type', 'text/html'); return r.end('<!DOCTYPE html><canvas style="width:320px;height:240px"></canvas>'); }
    r.setHeader('content-type', 'text/javascript'); r.end(fs.readFileSync(path.join(root, path.basename(q.url))));
  }).listen(0);
  const browser = await chromium.launch(), page = await browser.newPage();
  const errors = []; page.on('pageerror', (e) => errors.push(e.message)); page.on('console', (m) => m.type() === 'error' && !/favicon|404/.test(m.text()) && errors.push(m.text()));
  await page.goto(`http://localhost:${server.address().port}/`);
  const out = await page.evaluate(async () => {
    const { createAfterglow } = await import('/afterglow.js');
    const cv = document.querySelector('canvas');
    const paint = (f) => { const c = document.createElement('canvas'); c.width = 320; c.height = 240; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 320, 240); f(x); return c; };
    const day = paint((x) => { x.fillStyle = '#ccc'; x.fillRect(0, 0, 320, 240); });
    const glow = paint((x) => { x.fillStyle = '#4dff9a'; x.fillRect(0, 0, 160, 240); });
    const uv = paint((x) => { x.fillStyle = '#ff2f92'; x.fillRect(200, 0, 120, 240); });
    const g = createAfterglow(cv, { maps: { day, glow, uv }, capture: true, tau: 4, fall: 0, night: 0 });
    const run = (s, fps = 60) => { for (let i = 0; i < Math.round(s * fps); i++) g.step(1 / fps); };
    const px = (x, y) => { g.render(); const c = document.createElement('canvas'); c.width = cv.width; c.height = cv.height; const k = c.getContext('2d'); k.drawImage(cv, 0, 0); return [...k.getImageData(x * c.width, y * c.height, 1, 1).data].slice(0, 3); };
    const r = [], ok = (name, pass, got) => r.push({ name, pass: !!pass, got });
    const near = (a, b, e) => Math.abs(a - b) <= e;
    ok('light on: the day picture is untouched', px(.2, .5).every((c) => near(c, 204, 4)), px(.2, .5));
    g.light(false); g.step(1 / 60); const first = px(.2, .5);
    ok('light off: it glows on the very next frame', first[1] > 200, first);
    for (const fps of [30, 60, 120]) { g.fill(1); run(12, fps); const got = g.read(.2, .5)[0]; ok(`after 3 tau a quarter is left, at ${fps} fps`, near(got, .25, .01), got); }
    g.set({ tau: 600 }); g.fill(1); run(600, 30); ok('with a real tau of ten minutes, half is left after ten', near(g.read(.2, .5)[0], .5, .02), g.read(.2, .5)[0]); g.set({ tau: 4 });
    g.fill(1); const hue = px(.2, .5); ok('at full charge green is still green', hue[1] > hue[2] + 25, hue); run(12);
    ok('what stores nothing stays dark', px(.6, .5).every((c) => c < 60), px(.6, .5));
    const before = px(.85, .5); g.lamp('uv', .85, .5); run(.4); const lit = px(.85, .5); g.lamp(null); run(.4); const after = px(.85, .5);
    ok('black light reveals the hidden ink', lit[0] - before[0] > 120, { before, lit });
    ok('and it goes with the lamp', after[0] - before[0] < 12, after);
    g.fill(0); g.lamp('torch', .1, .5); run(1); g.lamp('torch', .4, .5); g.step(1 / 60); g.lamp(null); run(.3);
    ok('the torch charges where it was', g.read(.1, .5)[0] > .8, g.read(.1, .5)[0]);
    g.fill(0); g.lamp('torch', .02, .5); g.render(); g.lamp('torch', .98, .5); g.step(1 / 60); g.render();
    ok('a fast sweep leaves no gap', g.read(.5, .5)[0] > .01, g.read(.5, .5)[0]);
    g.lamp(null); run(.4); g.fill(1); run(.02); const warm = px(.2, .5); g.lamp('cold', .2, .5); run(1.5); const held = g.read(.2, .5)[0], frozen = px(.2, .5); g.lamp(null); run(15); const later = px(.2, .5);
    ok('cold darkens the paint', frozen[1] < warm[1] - 40, { warm, frozen });
    ok('but keeps the charge', held > .85, held);
    ok('and it comes back when it warms up', later[1] > frozen[1] + 20, { frozen, later });
    g.fill(0); const m = paint((x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 320, 120); }); g.expose(m); g.step(1 / 60);
    ok('a flash through a stencil leaves the shadow', g.read(.2, .2)[0] > .9 && g.read(.2, .8)[0] < .01, [g.read(.2, .2)[0], g.read(.2, .8)[0]]);
    g.set({ floor: .4 }); g.fill(1); run(200, 10); ok('floor keeps text readable', px(.2, .5)[1] > 130, px(.2, .5));
    g.set({ floor: 0 });
    g.maps({ pace: paint((x) => { x.fillStyle = '#fff'; x.fillRect(0, 0, 320, 120); x.fillStyle = '#404040'; x.fillRect(0, 120, 320, 120); }) }); g.fill(1); run(4);
    ok('pace: each area keeps its own clock', near(g.read(.2, .2)[0], .5, .02) && near(g.read(.2, .8)[0], .2, .02), [g.read(.2, .2)[0], g.read(.2, .8)[0]]); g.maps({ pace: null });
    g.maps({ lens: paint((x) => { x.fillStyle = '#ffffff'; x.fillRect(0, 0, 320, 240); }) }); g.lamp('lens', .85, .5); run(.4); const seen = px(.85, .5); g.lamp(null); run(.6);
    ok('lens: the other picture shows only under the lamp', seen[0] > 240 && px(.85, .5)[0] < 60, { seen, gone: px(.85, .5) });
    g.fill(1); g.maps({ solid: paint(() => {}) }); const clear = px(.72, .75); g.maps({ solid: paint((x) => { x.fillStyle = '#fff'; x.fillRect(180, 120, 12, 120); }) }); const shade = px(.72, .75);
    ok('solid: what stands in the way casts a shadow', shade[1] < clear[1] * .8, { clear, shade }); g.maps({ solid: null });
    g.set({ floor: 0, daylight: 0 }); g.light(true); g.fill(0); run(1); ok('daylight 0: the room light charges nothing', g.read(.2, .5)[0] < .01, g.read(.2, .5)[0]); g.set({ daylight: 1 });
    g.light(true); g.start(); await new Promise((f) => setTimeout(f, 2500)); ok('the loop sleeps when idle', g.asleep, g.asleep);
    g.stop(); const ext = cv.getContext('webgl2').getExtension('WEBGL_lose_context'); ext.loseContext(); await new Promise((f) => setTimeout(f, 200)); ext.restoreContext(); await new Promise((f) => setTimeout(f, 400)); g.step(1 / 60);
    ok('it survives a lost context', near(px(.2, .5)[0], 204, 6), px(.2, .5));
    return r;
  }).catch((e) => { errors.push(e.message); return []; });
  for (const t of out) console.log(t.pass ? 'ok  ' : 'FAIL', t.name, JSON.stringify(t.got));
  for (const e of errors) console.log('ERROR', e);
  await browser.close(); server.close();
  process.exit(out.length && out.every((t) => t.pass) && !errors.length ? 0 : 1);
})();
