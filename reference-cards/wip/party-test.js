const { chromium } = require('playwright');
const U = process.env.U || 'http://127.0.0.1:8787/reference-cards/party';
(async () => {
  const b = await chromium.launch(); const errs = [];
  const mk = async (name, w, h) => { const ctx = await b.newContext({ viewport: { width: w, height: h } }); const p = await ctx.newPage(); p.setDefaultTimeout(6000);
    p.on('pageerror', e => errs.push(name + ': ' + e.message)); p.on('console', m => m.type() === 'error' && !/wikipedia|Failed to load/.test(m.text()) && errs.push(name + ' console: ' + m.text()));
    await p.route(/wikipedia/, r => r.abort()); return p; };
  const host = await mk('host', 1280, 800), ann = await mk('ann', 390, 844), bob = await mk('bob', 390, 844);
  await host.goto(U); await host.fill('#name', 'Host'); await host.click('.pick-grid button:nth-child(3)'); await host.click('#create');
  await host.waitForSelector('.code'); const code = await host.textContent('.code'); console.log('code', code, 'url', host.url().split('/').pop());
  for (const [p, n] of [[ann, 'Ann'], [bob, 'Bob']]) { await p.goto(U + '?room=' + code); await p.fill('#name', n); await p.click('#join'); await p.waitForSelector('.players'); }
  await host.waitForFunction(() => document.querySelectorAll('.pl').length === 3);
  console.log('host sees', await host.$$eval('.pl', e => e.map(x => x.innerText.replace(/\s+/g, ' '))));
  await host.selectOption('#n', '5'); await host.selectOption('#secs', '10'); await host.waitForTimeout(300);
  console.log('ann waiting text:', await ann.textContent('#setup'));
  await host.screenshot({ path: 'p-lobby.png' }); await ann.screenshot({ path: 'p-lobby-m.png' });
  await host.click('#start');
  for (let q = 0; q < 5; q++) {
    for (const p of [host, ann]) await p.waitForSelector('.opt:not([disabled])');
    if (q === 0) { await ann.screenshot({ path: 'p-q-m.png' }); await host.screenshot({ path: 'p-q.png' }); }
    if (q === 1) { // Bob refreshes mid-question and should keep his place
      await bob.reload(); await bob.waitForSelector('.opt:not([disabled])'); console.log('bob after reload:', await bob.$eval('.qtop', e => e.innerText.replace(/\s+/g,' ')));
    }
    await host.keyboard.press('1'); await ann.click('.opt >> nth=1');
    if (q !== 2) await bob.click('.opt >> nth=0'); // q2: Bob doesn't answer, timer runs out
    await host.waitForSelector('.result', { timeout: 15000 });
    const r = await host.$eval('.result', e => e.innerText.replace(/\s+/g, ' ')); const ar = await ann.$eval('.result', e => e.innerText.replace(/\s+/g, ' ')).catch(() => '?');
    console.log('q' + (q + 1), 'host:', r, '| ann:', ar, '| board:', await host.$eval('#board', e => e.innerText.replace(/\s+/g, ' ')));
    if (q === 0) { await ann.screenshot({ path: 'p-reveal-m.png' }); await host.screenshot({ path: 'p-reveal.png' }); console.log('ann sees next btn?', await ann.$eval('#next', e => !e.hidden)); }
    await host.click('#next');
  }
  await host.waitForSelector('.podium'); await bob.waitForSelector('.podium');
  console.log('final:', await host.$eval('.podium', e => e.innerText.replace(/\s+/g, ' ')));
  await host.waitForTimeout(1200); await host.screenshot({ path: 'p-final.png' }); await bob.screenshot({ path: 'p-final-m.png' });
  // Host leaves: someone else becomes host
  await host.click('#again'); await ann.waitForSelector('.players'); await host.close();
  await ann.waitForTimeout(800); console.log('ann is host now?', !!(await ann.$('#start')));
  console.log('errors', errs); await b.close();
})();
