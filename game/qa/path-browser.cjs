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
for(const role of ['rookie','player']){
   assert.equal((await page.goto(url+'#'+role)).status(),200);
   await page.waitForSelector('.path-select');
   await hit('level:0');
   if(role==='rookie'){
    await page.locator('#path-alias').fill('小红魔');
    await hit('origin:1');await hit('position:6');
   }else await page.locator('#path-pro').selectOption('5');
   await snap(role+'-setup');await hit('start');
   if(await page.locator('[data-act="fresh"]:visible').count())await hit('fresh');
   await hit('pick:0');await hit('commit');
   await snap(role+'-camp');
   const name=role==='rookie'?'小红魔':'马奎尔';
   assert.ok((await page.locator('.path-id').innerText()).includes(name));
   await hit(role==='player'?'pathtrain:3':'pathtrain:0');
   if(role==='player')assert.match(await page.locator('.path-drills').innerText(),/提前交班/);
   await hit('kickoff');await snap(role+'-match');
   for(let i=0;i<2;i++){await hit('pick:0');await hit('commit')}
   await snap(role+'-result');
   assert.match(await page.locator('.path-review').innerText(),new RegExp(name));
   await hit('next');await snap(role+'-europe');
   if(role==='rookie')assert.match(await page.locator('.path-order').innerText(),/欧冠未报名/);
   const state=await page.evaluate(()=>JSON.stringify(g));
   await page.goto(url);await page.reload();await hit('choose');await hit('resume:seven');
   assert.equal(await page.evaluate(()=>JSON.stringify(g)),state);
   await page.evaluate(()=>localStorage.clear());
   await page.goto('about:blank');
  }
  await page.goto(url+'#verdict');await snap('preview');
  assert.equal(await page.locator('.utd-award h2').innerText(),'门禁卡失效');
  await page.close();console.log(width,'OK');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,560));process.exitCode=1});
