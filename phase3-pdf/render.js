// Prints slides.html to Phase3_Final_Ruth_Thomson.pdf. Run: node render.js
const {chromium}=require('playwright');
const path=require('path');
(async()=>{
  const b=await chromium.launch();
  const p=await b.newPage({viewport:{width:1920,height:1080}});
  await p.goto('file://'+path.join(__dirname,'slides.html'),{waitUntil:'networkidle'});
  await p.evaluate(()=>document.fonts.ready);
  await p.waitForTimeout(500);
  await p.pdf({path:path.join(__dirname,'Phase3_Final_Ruth_Thomson.pdf'),width:'1920px',height:'1080px',printBackground:true,preferCSSPageSize:true});

  await b.close();
})();
