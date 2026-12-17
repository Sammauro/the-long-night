// Collaudo a clic veri: panoramica dell'interfaccia + tutorial dal menu fino al passo 7 (con la sequenza del bug
// "sposta prima di attivare il dado") su desktop 1400×850 e telefono 844×390 touch; poi la casella sotto il mouse (stili base, b, c).
// Uso: avvia il server (python3 -m http.server 8765), poi: node tools/tests/tutorial_ui_check.js [cartella_schermate]
const { chromium } = require('playwright');
const path = require('path'), fs = require('fs');
const OUT = process.argv[2] || path.join(require('os').tmpdir(), 'tln_collaudo'); // schermate fuori dal repo
const URL = 'http://127.0.0.1:8765/index.html';
fs.mkdirSync(OUT, { recursive: true });
let fails = 0;
const ok = (c, m) => { console.log((c ? 'OK     ' : 'FALLITO ') + m); if (!c) fails++; };
const wait = (p, ms) => p.waitForTimeout(ms);

async function boot(browser, v, query) {
  const ctx = await browser.newContext({ viewport: { width: v.w, height: v.h }, hasTouch: v.touch, isMobile: v.touch, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(String(e)));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|net::/.test(m.text())) errs.push(m.text()); });
  await p.route(/cdnjs.*three/, r => r.abort());
  await p.goto(URL + (query || '')); await wait(p, 3000);
  return { p, errs, ctx };
}
const step = p => p.evaluate(() => { const d = TLN.ui.coach.state.driver; return d && d.active ? d.step().id : 0; });
const cellPx = (p, cell) => p.evaluate(c => TLN.render.scene.cellToScreen(c, 0), cell);
async function tap(v, p, loc) { v.touch ? await loc.tap() : await loc.click(); await wait(p, 250); }
async function tapCell(v, p, cell) {
  const s = await cellPx(p, cell);
  v.touch ? await p.touchscreen.tap(s.x, s.y) : await p.mouse.click(s.x, s.y);
  await wait(p, 600);
}
const btn = (p, re) => p.locator('#controls button, #open-card button').filter({ hasText: re }).first();
const clipped = p => p.evaluate(() => { const c = document.getElementById('coach'), b = c.getBoundingClientRect(); return c.scrollHeight > c.clientHeight + 1 || b.bottom > document.getElementById('plancia').getBoundingClientRect().top + 1; });
const shot = (p, v, n) => p.screenshot({ path: path.join(OUT, v.n + '_' + n + '.png') });
async function idle(p) { await p.waitForFunction(() => !TLN.ui.st.busy, null, { timeout: 15000 }); await wait(p, 200); }

async function tutorial(browser, v) {
  console.log('== Tutorial ' + v.n);
  const { p, errs } = await boot(browser, v);
  await p.getByText(/Inizia/).first().click(); await wait(p, 3000);
  ok(await p.locator('.tour').count() === 1, v.n + ': la panoramica si apre prima del passo 1');
  const n = await p.evaluate(() => TLN.ui.tour && document.querySelector('.tr-n').textContent);
  // una schermata per ogni elemento; i comandi di gioco non partono mentre è aperta
  await p.keyboard.press('Space'); await wait(p, 200);
  ok(await p.evaluate(() => TLN.ui.st.G.phase) === 'SELEZIONE', v.n + ': lo spazio non avanza il gioco durante la panoramica');
  const total = +n.split('/')[1];
  for (let i = 0; i < total; i++) {
    await wait(p, 350); await shot(p, v, 'panoramica_' + String(i + 1).padStart(2, '0'));
    const g = await p.evaluate(() => { const b = document.querySelector('.tr-bub').getBoundingClientRect(), s = document.querySelector('.tr-spot').getBoundingClientRect();
      return { overlap: !(b.right <= s.left || b.left >= s.right || b.bottom <= s.top || b.top >= s.bottom), out: b.left < 0 || b.top < 0 || b.right > innerWidth || b.bottom > innerHeight, cut: document.querySelector('.tr-bub').scrollHeight > document.querySelector('.tr-bub').clientHeight + 1 }; });
    ok(!g.overlap && !g.out && !g.cut, v.n + ' panoramica ' + (i + 1) + '/' + total + ': fumetto accanto all\'elemento, dentro lo schermo');
    await tap(v, p, p.locator('.tr-row .main'));
  }
  ok(await p.locator('.tour').count() === 0, v.n + ': la panoramica si chiude alla fine');
  // riapertura dal pulsante "Interfaccia"
  await tap(v, p, p.locator('#coach .tour-btn')); ok(await p.locator('.tour').count() === 1, v.n + ': il pulsante Interfaccia la riapre');
  await tap(v, p, p.locator('.tr-skip')); ok(await p.locator('.tour').count() === 0, v.n + ': "Salta la panoramica" la chiude');
  // passo 1
  ok(await step(p) === 1, 'passo 1');
  await tap(v, p, p.locator('#seq .die.k-ai').first()); ok(await step(p) === 2, 'passo 2 dopo aver toccato un dado nemico');
  for (let i = 0; i < 6 && await step(p) === 2; i++) await tap(v, p, p.locator('#seq .die.tut-want').first());
  ok(await step(p) === 3, 'passo 3 dopo aver scartato i dadi indicati');
  await shot(p, v, 'passo3');
  await tap(v, p, btn(p, /Conferma/)); await idle(p);
  ok(await step(p) === 4, 'passo 4 (Risoluzione)');
  ok(!(await clipped(p)), v.n + ': riquadro del tutorial leggibile al passo 4');
  await shot(p, v, 'passo4');
  // SEQUENZA DEL BUG: ci si sposta PRIMA di attivare il dado ✊2
  await tapCell(v, p, [2, 4]); await idle(p);
  ok(await step(p) === 5 && !(await p.evaluate(() => TLN.ui.st.G.res.active)), 'passo 5 raggiunto senza dado attivo (sequenza del bug)');
  ok(/Prima attiva/.test(await p.locator('#coach .coach-box.tut p').first().innerText()), 'il testo del passo 5 dice di attivare prima il dado');
  ok(!(await clipped(p)), v.n + ': riquadro del tutorial leggibile (non tagliato) al passo 5, dado non attivo');
  await shot(p, v, 'passo5_dado_non_attivo');
  await tap(v, p, p.locator('#hand .card', { hasText: 'Attacco Base' }));
  ok(await p.evaluate(() => !TLN.ui.st.G.res.open), 'Attacco Base non si apre a dado non attivo');
  ok(/Attiva/.test(await p.locator('.tut-err').first().innerText()), 'messaggio che dice cosa toccare: ' + (await p.locator('.tut-err').first().innerText()));
  await shot(p, v, 'passo5_rifiuto');
  await tap(v, p, btn(p, /^Attiva/)); await idle(p);
  ok(await p.evaluate(() => TLN.ui.st.G.res.active), 'dado ✊2 attivato dal pulsante «Attiva»');
  ok(!/Prima attiva/.test(await p.locator('#coach .coach-box.tut p').first().innerText()), 'il testo del passo 5 cambia a dado attivo');
  await tap(v, p, p.locator('#hand .card', { hasText: 'Attacco Base' })); await idle(p);
  ok(!(await clipped(p)), v.n + ': riquadro del tutorial leggibile al passo 5');
  await shot(p, v, 'passo5');
  const z1 = await p.evaluate(() => TLN.engine.state.unitById(TLN.ui.st.G, 'Z1').pos);
  await tap(v, p, p.locator('#open-card .act-btn').nth(0)); await tapCell(v, p, z1); await idle(p);
  for (let i = 0; i < 2; i++) { await tap(v, p, p.locator('#open-card .act-btn').nth(1)); await tapCell(v, p, z1); await idle(p); }
  ok(await p.evaluate(() => !TLN.engine.state.unitById(TLN.ui.st.G, 'Z1').alive), 'Z1 ucciso con A1 + 2×A2 usando clic veri');
  ok(await step(p) === 6, 'passo 6');
  await shot(p, v, 'passo6');
  for (let i = 0; i < 6 && await step(p) === 6; i++) { await tap(v, p, btn(p, /Dado successivo|Attiva|Continua/)); await idle(p); }
  ok(await step(p) === 7, 'passo 7 raggiunto (' + await step(p) + ')');
  await shot(p, v, 'passo7');
  ok(errs.length === 0, v.n + ': nessun errore in console ' + JSON.stringify(errs));
  await p.context().close();
}

async function hover(browser) {
  console.log('== Casella sotto il mouse');
  const v = { w: 1400, h: 850, touch: false, n: 'desktop' };
  for (const st of ['base', 'b', 'c']) {
    const { p, errs } = await boot(browser, v, '?room=r1&seed=7' + (st === 'base' ? '' : '&style=' + st));
    await wait(p, 2500);
    const cell = [3, 3], s = await cellPx(p, cell);
    await p.mouse.move(s.x, s.y); await wait(p, 600);
    ok(await p.evaluate(() => !!TLN.render.hexes && TLN.render.hexes.setHover && true), 'stile ' + st + ': setHover disponibile');
    await p.screenshot({ path: path.join(OUT, 'hover_' + st + '.png') });
    const s2 = await cellPx(p, [4, 5]); await p.mouse.move(s2.x, s2.y); await wait(p, 300);
    await p.mouse.move(5, 5); await wait(p, 300);
    ok(errs.length === 0, 'stile ' + st + ': nessun errore in console ' + JSON.stringify(errs));
    await p.context().close();
  }
}

(async () => {
  const browser = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader'] });
  await tutorial(browser, { w: 1400, h: 850, touch: false, n: 'desktop' });
  await tutorial(browser, { w: 844, h: 390, touch: true, n: 'telefono' });
  await hover(browser);
  await browser.close();
  console.log(fails ? fails + ' FALLITI' : 'TUTTO OK');
  process.exit(fails ? 1 : 0);
})().catch(e => { console.error('CRASH', e); process.exit(1); });
