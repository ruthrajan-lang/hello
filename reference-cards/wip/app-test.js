// Usage: node app-test.js [outdir]. Needs `npx wrangler dev --port 8787` from the repo root.
const { chromium } = require('playwright');
const B = process.env.U || 'http://127.0.0.1:8787/reference-cards/';
const OUT = process.argv[2] || '.';
// Picture questions wait up to a few seconds for an image before falling back, so answer whatever is on screen until the round ends.
async function finishQuiz(p, key) {
  for (let k = 0; k < 80 && !(await p.$('#quiz .done')); k++) {
    if (await p.$('#quiz .qwrap:not(.answered) .opt')) await p.keyboard.press(key); else await p.keyboard.press('Enter');
    await p.waitForTimeout(200);
  }
}
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h] of [[1280, 800], [1440, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => { errs.push(w + ': ' + e.message); console.log('PAGEERROR', e.message, (e.stack || '').split('\n')[1]); });
    await p.route(/wikipedia|wikimedia/, r => r.abort());
    const shot = n => p.screenshot({ path: `${OUT}/${n}-${w}.png` });
    const log = (...a) => console.log(w, ...a);
    await p.goto(B); await p.waitForTimeout(500);
    log('first-run sheet', await p.isVisible('.chips-pick')); await shot('first-run');
    await p.click('.chips-pick .filter:has-text("History")'); await p.click('.chips-pick .filter:has-text("Science")'); await p.click('.sheet .btn-block'); await p.waitForTimeout(400);
    log('your topics on home', await p.$$eval('#view .topics .topic b', e => e.map(x => x.textContent)));
    log('home', p.url().split('/').pop(), '| nav visible', await p.isVisible('.tabbar'), '| hero', await p.isVisible('.hero'));
    await shot('home');
    await p.click('.hero'); await p.waitForSelector('.card-sheet'); await p.waitForTimeout(400); await shot('card-sheet');
    log('related', await p.$$eval('.cs-rel .row b', e => e.map(x => x.textContent)));
    await p.click('.sheet-x'); await p.waitForTimeout(300); log('sheet closed', await p.isHidden('#sheet'));
    await p.click('[data-act=surprise]'); await p.waitForSelector('#cs-again'); const t1 = await p.textContent('.cs-body h2'); await p.click('#cs-again'); await p.waitForTimeout(300);
    log('surprise', t1, '->', await p.textContent('.cs-body h2')); await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    // Learn + library search
    await p.click('.tab-link[data-tab=learn]'); await p.waitForTimeout(300); await shot('learn');
    await p.click('a.search'); await p.waitForSelector('.lib-row');
    log('library rows (lazy)', await p.$$eval('.lib-row', e => e.length), await p.textContent('#lib-count'));
    await p.fill('.search input', 'napoleon'); await p.waitForTimeout(200);
    log('search napoleon', await p.textContent('#lib-count'), await p.$$eval('.lib-row b', e => e.slice(0, 3).map(x => x.textContent)));
    await p.click('.lib-row'); await p.waitForSelector('.card-sheet'); await p.waitForTimeout(300); await shot('library-sheet');
    await p.keyboard.press('Escape'); await p.waitForTimeout(300);
    await p.goto(B + '#/library?t=History'); await p.waitForTimeout(300);
    log('topic History', await p.textContent('#lib-count'), await p.$eval('.lib-chips [aria-pressed=true]', e => e.textContent)); await shot('library');
    // Play hub: every game opens, ✕ and back behave
    await p.click('.tab-link[data-tab=play]'); await p.waitForTimeout(300); await shot('play');
    const games = await p.$$eval('#view [data-go]', e => e.map(x => x.dataset.go));
    for (const g of games) {
      await p.click(`#view [data-go=${g}]`);
      await p.waitForTimeout(300); const hasSheet = await p.isVisible(".sheet .btn-block").catch(() => false);
      if (hasSheet) {
        await p.waitForTimeout(250);
        if (g === 'quiz') { await shot('topic-sheet'); await p.click('label.pick:has-text("History")'); }
        await p.click('.sheet .btn-block');
      }
      await p.waitForTimeout(500);
      const panel = await p.evaluate(() => [...document.querySelectorAll('#game .panel')].find(x => !x.hidden)?.id);
      const txt = await p.evaluate(id => document.getElementById(id)?.innerText.replace(/\s+/g, ' ').slice(0, 90), panel);
      log('game', g, p.url().split('#')[1], '| nav hidden', await p.isHidden('.tabbar'), '| topic', await p.$eval('.g-topic', e => e.hidden ? '-' : e.textContent), '|', txt);
      if (['quiz', 'map', 'first', 'chains'].includes(g)) await shot('game-' + g);
      if (g === 'quiz') { await p.keyboard.press('1'); await p.waitForTimeout(250); await shot('game-quiz-answered'); }
      if (g === games[0]) { await p.goBack(); await p.waitForTimeout(300); log('  back ->', p.url().split('#')[1], 'game hidden', await p.isHidden('#game')); }
      else { await p.click('.g-x'); await p.waitForTimeout(300); log('  ✕ ->', p.url().split('#')[1], 'game hidden', await p.isHidden('#game')); }
    }
    // Learn study items
    await p.goto(B + '#/learn'); await p.waitForTimeout(300);
    for (const g of ['story', 'flip', 'deck', 'timeline']) {
      await p.click(`#view [data-go=${g}]`); await p.click('.sheet .btn-block'); await p.waitForTimeout(400);
      log('study', g, await p.evaluate(() => [...document.querySelectorAll('#game .panel')].find(x => !x.hidden)?.innerText.replace(/\s+/g, ' ').slice(0, 80)));
      if (g === 'story') await shot('game-story');
      await p.click('.g-x'); await p.waitForTimeout(250);
    }
    // Change topic mid-game
    await p.goto(B + '#/go/flip?t=Science'); await p.waitForTimeout(300);
    await p.click('.g-topic'); await p.click('label.pick:has-text("Everything")'); await p.click('.sheet .btn-block'); await p.waitForTimeout(300);
    log('topic switch', p.url().split('#')[1], await p.textContent('.g-topic'));
    // Deep link to a game, then ✕ goes to Play
    await p.goto(B + '#/go/myths'); await p.waitForTimeout(300); await p.click('.g-x'); await p.waitForTimeout(300); log('deep-link ✕ ->', p.url().split('#')[1]);
    // Finish a quiz, check stats and challenge links
    await p.goto(B + '#/go/quiz?t=All'); await p.waitForTimeout(300);
    await finishQuiz(p, '1');
    await p.evaluate(() => { delete Navigator.prototype.share; });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await p.click('.btn.share'); await p.waitForTimeout(300);
    const link = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    log('challenge link', link.split(' ').pop());
    await p.click('.g-x'); await p.goto(B + '#/you'); await p.waitForTimeout(300);
    log('you', (await p.$eval('.stats', e => e.innerText.replace(/\s+/g, ' '))), '| badge', await p.$eval('.tab-link[data-tab=you] .badge', e => e.textContent)); await shot('you');
    // Daily quiz, other games count, sync to a second device
    await p.goto(B + '#/go/daily'); await p.waitForTimeout(400);
    const q1 = await p.textContent('.prompt');
    await finishQuiz(p, '2');
    await p.waitForTimeout(600); await shot('daily-done');
    log('daily', q1.slice(0, 50), '|', await p.$eval('#quiz .done', e => e.innerText.replace(/\s+/g, ' ').slice(0, 90)));
    await p.goto(B + '#/go/myths'); await p.waitForTimeout(300); for (let k = 0; k < 3; k++) { await p.keyboard.press('1'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(200); }
    await p.goto(B + '#/home'); await p.waitForTimeout(700); await shot('home2');
    log('home daily row', await p.$eval('[data-go=daily] small', e => e.textContent));
    await p.goto(B + '#/you'); await p.waitForTimeout(900); await shot('you2');
    log('by game', await p.$$eval('#view .group .row', e => e.map(x => x.innerText.replace(/\s+/g, ' ')).filter(t => / right$/.test(t))));
    await p.click('#sync-on'); await p.click('#sync-new'); await p.waitForSelector('.code'); await p.waitForTimeout(800);
    const code = await p.textContent('.code'); log('sync code', code, await p.textContent('#sync-state'));
    const ctx2 = await b.newContext({ viewport: { width: w, height: h } }); const p2 = await ctx2.newPage(); p2.setDefaultTimeout(5000);
    p2.on('pageerror', e => errs.push(w + ' dev2: ' + e.message)); await p2.route(/wikipedia|wikimedia/, r => r.abort());
    await p2.goto(B + '#/you'); await p2.waitForTimeout(400); await p2.click('.sheet .btn-block'); await p2.waitForTimeout(300);
    await p2.click('#sync-on'); await p2.fill('#sync-in', 'ZZZZ-2222'); await p2.click('#sync-join'); await p2.waitForTimeout(600); log('bad code:', await p2.textContent('#sync-msg'));
    await p2.fill('#sync-in', code); await p2.click('#sync-join'); await p2.waitForSelector('.code'); await p2.waitForTimeout(900);
    const st = pg => pg.$eval('.stats', e => e.innerText.replace(/\s+/g, ' '));
    log('device 1:', await st(p)); log('device 2:', await st(p2), '| badge', await p2.$eval('.tab-link[data-tab=you] .badge', e => e.textContent));
    log('service worker', await p.evaluate(() => navigator.serviceWorker?.getRegistration().then(r => !!r)));
    await ctx2.close(); await ctx.close();
  }
  // Old links
  const p = await b.newPage(); await p.route(/wikipedia|wikimedia/, r => r.abort());
  await p.addInitScript(() => localStorage.getItem('refcards.stats') || localStorage.setItem('refcards.stats', '{"topics":[]}'));
  await p.goto(B + 'play'); await p.waitForTimeout(500); console.log('play ->', p.url().replace(B, ''));
  const prompts = async () => { await p.waitForSelector('.prompt'); return p.$eval('.prompt', e => e.textContent); };
  await p.goto(B + 'play?c=12345&s=7&k=History'); await p.waitForTimeout(600); const a = await prompts();
  console.log('challenge ->', p.url().replace(B, ''), '| topic', await p.textContent('.g-topic'), '| rival shown', /7/.test(await p.$eval('#quiz', e => e.innerText)));
  await p.goto(B + '?c=12345&s=7&k=History'); await p.waitForTimeout(600); console.log('same seed same first q?', a === await prompts());
  await p.goto(B + 'party'); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/party-join-1280.png` });
  console.log('errors', errs); await b.close();
})();
