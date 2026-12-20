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
   if(!publicSite&&width===390)await page.screenshot({path:path.resolve(__dirname,'v13-'+name+'.png'),animations:'disabled'});
  };
  assert.equal((await page.goto(url+'#player')).status(),200);
  await page.waitForSelector('.path-select');
  await hit('level:0');await page.locator('#path-pro').selectOption('5');
  await hit('start');await hit('pick:0');await hit('commit');await snap('hub');
  await hit('protab:0');await snap('training');await hit('proact:5');
  await hit('protab:1');await snap('people');await page.locator('#pro-peer').selectOption('6');
  await hit('proact:10:peer');await snap('team');
  assert.equal(await page.evaluate(()=>g.hero.pro.partner),6);
  await hit('protab:2');await snap('agent');await hit('proact:21');await hit('proact:23');
  await snap('offer');await hit('proact:26');await snap('signed');
  await hit('protab:3');await snap('story');await hit('proact:31');await hit('close');
  const state=await page.evaluate(()=>JSON.stringify(g));
  await page.reload();await hit('choose');await hit('resume:seven');
  assert.equal(await page.evaluate(()=>JSON.stringify(g)),state);
  await hit('kickoff');
  for(let i=0;i<2;i++){await hit('pick:1');await hit('commit')}
  await snap('report');assert.ok(await page.locator('.pro-pay').count());
  await hit('next');await hit('protab:3');await snap('diary');await hit('close');
  await page.evaluate(()=>localStorage.clear());await page.goto('about:blank');
  await page.goto(url+'#rookie');await page.waitForSelector('.path-select');
  await hit('origin:1');await hit('position:2');await hit('start');
  await hit('pick:0');await hit('commit');await hit('protab:2');await hit('proact:20');await hit('proact:25');await hit('proact:27');
  await snap('counter');await hit('protab:3');await snap('academy');
  assert.match(await page.locator('.pro-body').innerText(),/梯队/);
  assert.deepEqual(errors,[]);await page.close();console.log(width,'OK');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,550));process.exitCode=1});
