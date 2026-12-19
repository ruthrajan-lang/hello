const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w,h] of [[1280,800],[390,844]]) {
    const ctx = await b.newContext({ viewport:{width:w,height:h} });
    const p = await ctx.newPage(); p.setDefaultTimeout(4000);
    p.on('pageerror', e => errs.push(w+': '+e.message));
    await p.route(/wikipedia|wikimedia/, r => r.abort());
    await p.goto('file:///home/user/hello/reference-cards/play.html');
    for (const m of ['today','story','quotes','truths','chains','map']) {
      await p.click(`.tab[data-mode="${m}"]`); await p.waitForTimeout(400);
      if (m === 'story') { await p.keyboard.press('ArrowRight'); await p.keyboard.press('ArrowRight'); await p.waitForTimeout(400); }
      if (['quotes','truths','chains'].includes(m)) { await p.keyboard.press('1'); await p.waitForTimeout(300); }
      if (m === 'map') { const bx = await p.$eval('.mp-svg', e => { const r = e.getBoundingClientRect(); return [r.x + r.width*0.52, r.y + r.height*0.25]; }); await p.mouse.click(...bx); await p.waitForTimeout(300); }
      const fh = await p.$eval('#filters', e => e.hidden);
      const txt = await p.$eval(`#${m}`, e => e.innerText.replace(/\s+/g,' ').slice(0,170));
      const nb = await p.$(`#${m} .mf-res .btn, #${m} .st-nav .btn.primary`);
      const nbb = nb ? Math.round((await nb.boundingBox()).y) : '-';
      console.log(w, m, 'filters hidden', fh, 'next y', nbb, '|', txt);
      await p.screenshot({ path: `m-${m}-${w}.png` });
      if (['quotes','truths','chains','map'].includes(m)) { await p.keyboard.press('Enter'); await p.waitForTimeout(300); console.log('   after Enter:', (await p.$eval(`#${m}`, e => e.innerText.replace(/\s+/g,' ').slice(0,60)))); }
    }
    // Challenge: finish a quiz, then open the link
    await p.click('.tab[data-mode="quiz"]');
    for (let k = 0; k < 10; k++) { await p.keyboard.press('1'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(250); }
    const firsts = [];
    await ctx.grantPermissions(['clipboard-read','clipboard-write']).catch(()=>{});
    await p.evaluate(() => { delete navigator.share; });
    await p.click('.btn.share'); await p.waitForTimeout(300);
    const note = await p.$eval('.share-note', e => e.textContent);
    console.log(w, 'share note:', note);
    await ctx.close();
  }
  // Same seed gives same questions
  const ctx = await b.newContext(); const p = await ctx.newPage(); await p.route(/wikipedia|wikimedia/, r => r.abort());
  const prompts = async () => { const out = []; for (let k=0;k<3;k++){ out.push(await p.$eval('.prompt', e=>e.textContent)); await p.keyboard.press('1'); await p.waitForTimeout(150); await p.keyboard.press('Enter'); await p.waitForTimeout(250);} return out.join(' / '); };
  await p.goto('file:///home/user/hello/reference-cards/play.html?c=12345&s=7&k=History'); const a = await prompts();
  await p.goto('file:///home/user/hello/reference-cards/play.html?c=12345&s=7&k=History'); const c2 = await prompts();
  console.log('seed same?', a === c2, '|', a.slice(0,140), '| url now', p.url().split('/').pop());
  console.log('errors', errs); await b.close();
})();
