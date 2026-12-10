// Captures prototype screenshots into img/. Run: node shots.js
const {chromium}=require('playwright');
const U=process.env.PROTO||'https://schedule-layouts.pages.dev/';
const OUT=__dirname+'/img/';
(async()=>{
const b=await chromium.launch();
const ctx=await b.newContext({viewport:{width:1440,height:900},deviceScaleFactor:2});
const p=await ctx.newPage();
const go=async h=>{await p.goto(U+'?r='+Date.now()+(h||''));await p.waitForTimeout(1000);};
const c=async s=>{await p.click(s);await p.waitForTimeout(350);};
const shot=async(n,clip)=>{await p.screenshot({path:OUT+n+'.png',clip});console.log('shot',n);};
const addSvc=async(q)=>{await p.fill('#q',q);await p.waitForTimeout(300);await c('.menu button');};
const mileage=async()=>{await p.fill('#mi','40000');await c('[data-a=addf]');await p.waitForTimeout(600);};
const only=process.argv[2];
const run=async(n,f)=>{if(!only||only===n){await f();}};

await run('ledger',async()=>{await go('');await p.fill('#ls','Ruth');await p.waitForTimeout(500);await shot('p-ledger-search');});
await run('customer',async()=>{await go('#customer');await shot('p-customer');});
await run('update',async()=>{await go('#update');await shot('p-update');});
await run('new',async()=>{await go('#new');await shot('p-new');});
await run('schedule',async()=>{await go('#schedule');await shot('p-schedule-choice');});
await run('start',async()=>{await go('#schedule/cadillac');await c('[data-a=pref][data-v=Morning]');await shot('p-pref');});
await run('svc',async()=>{await go('#schedule/cadillac');await addSvc('Oil');await mileage();await shot('p-svc-added');
  await c('[data-a=cfsvc]');
  await c('[data-a=cftr]');await shot('p-tr-confirmed');
  await c('[data-a=day][data-d="14"]');await c('[data-a=time][data-v="9:00"]');await shot('p-time-picked');});
await run('missing',async()=>{await go('#schedule/cadillac');await addSvc('Oil');await mileage();await c('[data-a=cfsvc]');
  await c('.bar [data-a=update]');await p.waitForTimeout(800);await shot('p-missing');});
await run('transport',async()=>{await go('#schedule/cadillac');await addSvc('Oil');await mileage();await c('[data-a=cfsvc]');
  await c('[data-a=day][data-d="14"]');await c('[data-a=time][data-v="9:00"]');
  await c('[data-a=tr][data-v=Wait]');await shot('p-tr-kept');
  await c('[data-a=tr][data-v="Drop off"]');await c('[data-a=time][data-v="11:00"]');await c('[data-a=tr][data-v=Wait]');await shot('p-tr-cleared');});
await run('finish',async()=>{await go('#update');await c('.bar [data-a=update]');await p.waitForTimeout(1500);await shot('p-ledger-result');
  await go('#schedule/cadillac');await addSvc('Oil');await c('[data-a=close]');await p.waitForTimeout(400);await shot('p-leave');});
await b.close();})();
