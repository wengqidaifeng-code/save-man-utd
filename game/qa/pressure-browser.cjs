const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:8317/',publicSite=url.startsWith('https:');
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const width of publicSite?[390]:[390,320,1366]){
  const mobile=width<500,errors=[];
  const page=await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:mobile,hasTouch:mobile});
  page.setDefaultTimeout(publicSite?30000:6000);
  page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)});
  const hit=async key=>{
   const el=page.locator(`[data-act="${key}"]:visible`).last();
   if(mobile)await el.tap();else await el.click();
  };
  const snap=async name=>{
   const state=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...Array.from(document.querySelectorAll('dialog[open]'),d=>d.scrollWidth-d.clientWidth),/NaN|undefined/.test(document.body.innerText)?2:0]);
   assert.ok(Math.max(...state)<2,name+': '+state);assert.deepEqual(errors,[]);
   if(!publicSite&&width===390)await page.screenshot({path:path.resolve(__dirname,'v12-'+name+'.png'),animations:'disabled'});
  };
  assert.equal((await page.goto(url+'#pressure')).status(),200);
  await page.waitForSelector('.tiers');await snap('setup');
  assert.equal(await page.locator('[data-act="level:3"]').getAttribute('aria-pressed'),'true');
  await hit('origins');await snap('sources');await hit('verdict');
  assert.equal(await page.locator('.utd-award h2').innerText(),'门禁卡失效');
  await snap('history');await hit('pressurestart');await hit('start');await hit('pick:0');await hit('commit');
  await snap('camp');await hit('riskdesk');await snap('crisis');
  await hit('crisis:0');await hit('close');
  const data=await page.evaluate(()=>JSON.stringify(g));
  await page.reload();await hit('choose');await hit('resume:seven');
  assert.equal(await page.evaluate(()=>JSON.stringify(g)),data);
  if(!publicSite){
   await page.evaluate(()=>{
    g=newGame('seven','coach',1,false,0,true,true);commit(g,pressureMove(3));
    for(let i=0;i<7;i++){
     while(['news','story'].includes(g.screen))commit(g,0);
     commit(g,staffDraft(g));
     while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,g.current.scheme,1]:0);
     if(g.pressure.exit)break;
     advance(g);
    }
    showGame();
   });
   await snap('fired');assert.equal(await page.locator('.utd-award h2').innerText(),'门禁卡失效');
   const save=await page.evaluate(()=>JSON.stringify(g));
   await page.reload();await hit('choose');await hit('resume:seven');
   assert.equal(await page.evaluate(()=>JSON.stringify(g)),save);
   await hit('past:0');await hit('close');
   await page.evaluate(()=>{g=newGame('summer','coach',28);commit(g,pressureMove(3));commit(g,[-4]);advance(g);showGame()});
   await hit('riskdesk');await hit('crisis:1');await hit('exitdeal:10');await hit('acceptbid:10');
   assert.ok(await page.evaluate(()=>g.career.sold[10]&&!g.pressure.requests[10]));
  }
  await snap('done');await page.close();console.log(width,'OK');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,560));process.exitCode=1});
