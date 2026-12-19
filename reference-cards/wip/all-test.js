const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  for (const [w,h] of [[1280,800],[390,844]]) {
    const p = await b.newPage({ viewport:{width:w,height:h} });
    p.setDefaultTimeout(4000);
    p.on('pageerror', e => errs.push(e.message));
    await p.route(/wikipedia|wikimedia/, r => r.abort());
    await p.goto('file:///home/user/hello/reference-cards/play.html');
    console.log(w, 'chips', await p.$$eval('.filter', e=>e.length), 'row h', await p.$eval('#filters', e=>e.offsetHeight));
    await p.click('.filter:has-text("Ancient World")'); await p.waitForTimeout(300);
    for (const m of ['quiz','flip','deck','timeline','myths']) {
      await p.click(`.tab[data-mode="${m}"]`); await p.waitForTimeout(300);
      const t = await p.evaluate(()=>document.querySelector('main, body').innerText.slice(0,2000));
      console.log(' ', m, t.split('\n').filter(Boolean).slice(-6).join(' | ').slice(0,160));
    }
    await p.click('.tab[data-mode="quiz"]'); await p.waitForTimeout(300);
    await p.screenshot({ path: `top-${w}.png` });
    await p.close();
  }
  const p = await b.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/wikipedia|wikimedia/, r => r.abort());
  await p.goto('file:///home/user/hello/reference-cards/index.html'); await p.waitForTimeout(500);
  console.log('index cards', await p.$$eval('.card', e => e.length));
  console.log('errors', errs); await b.close();
})();
