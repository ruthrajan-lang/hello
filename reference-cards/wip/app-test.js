// Usage: node app-test.js [outdir]. Needs `npx wrangler dev --port 8787` from the repo root.
const { chromium } = require('playwright');
const B = process.env.U || 'http://127.0.0.1:8787/reference-cards/';
const OUT = process.argv[2] || '.';
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w, h] of [[1280, 800], [1440, 900], [390, 844]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h } });
    const p = await ctx.newPage(); p.setDefaultTimeout(5000);
    p.on('pageerror', e => errs.push(w + ': ' + e.message));
    await p.route(/wikipedia|wikimedia/, r => r.abort());
    const shot = n => p.screenshot({ path: `${OUT}/${n}-${w}.png` });
    const log = (...a) => console.log(w, ...a);
    await p.goto(B); await p.waitForTimeout(400);
    log('home', p.url().split('/').pop(), '| nav visible', await p.isVisible('.tabbar'), '| hero', await p.isVisible('.hero'));
    await shot('home');
    await p.click('.hero'); await p.waitForSelector('.card-sheet'); await p.waitForTimeout(400); await shot('card-sheet');
    await p.click('.sheet-x'); await p.waitForTimeout(300); log('sheet closed', await p.isHidden('#sheet'));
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
      if (await p.isVisible('.sheet .btn-block').catch(() => false)) {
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
    for (let k = 0; k < 10; k++) { await p.keyboard.press('1'); await p.waitForTimeout(120); await p.keyboard.press('Enter'); await p.waitForTimeout(220); }
    await p.evaluate(() => { delete Navigator.prototype.share; });
    await ctx.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    await p.click('.btn.share'); await p.waitForTimeout(300);
    const link = await p.evaluate(() => navigator.clipboard.readText()).catch(() => '');
    log('challenge link', link.split(' ').pop());
    await p.click('.g-x'); await p.goto(B + '#/you'); await p.waitForTimeout(300);
    log('you', (await p.$eval('.stats', e => e.innerText.replace(/\s+/g, ' '))), '| badge', await p.$eval('.tab-link[data-tab=you] .badge', e => e.textContent)); await shot('you');
    await ctx.close();
  }
  // Old links
  const p = await b.newPage(); await p.route(/wikipedia|wikimedia/, r => r.abort());
  await p.goto(B + 'play'); await p.waitForTimeout(500); console.log('play ->', p.url().replace(B, ''));
  const prompts = async () => { await p.waitForSelector('.prompt'); return p.$eval('.prompt', e => e.textContent); };
  await p.goto(B + 'play?c=12345&s=7&k=History'); await p.waitForTimeout(600); const a = await prompts();
  console.log('challenge ->', p.url().replace(B, ''), '| topic', await p.textContent('.g-topic'), '| rival shown', /7/.test(await p.$eval('#quiz', e => e.innerText)));
  await p.goto(B + '?c=12345&s=7&k=History'); await p.waitForTimeout(600); console.log('same seed same first q?', a === await prompts());
  await p.goto(B + 'party'); await p.waitForTimeout(400); await p.screenshot({ path: `${OUT}/party-join-1280.png` });
  console.log('errors', errs); await b.close();
})();
