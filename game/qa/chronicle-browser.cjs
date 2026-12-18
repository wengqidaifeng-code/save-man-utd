const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:8317/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const width of url.startsWith('https:')?[390]:[390,320,1366]){
  const mobile=width<500,errors=[];
  const page=await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:mobile,hasTouch:mobile});
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  page.setDefaultTimeout(5000);
  const hit=async k=>{const b=page.locator(`[data-act="${k}"]:visible`).last();if(mobile)await b.tap();else await b.click()};
  const verify=async s=>{
   const dims=await page.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('dialog[open]')].map(d=>d.scrollWidth-d.clientWidth),/NaN|undefined/.test(document.body.innerText)?2:0]);
   assert.ok(Math.max(...dims)<=1,s+' '+dims);assert.deepEqual(errors,[]);
   if(width===390&&!url.startsWith('https:'))await page.screenshot({path:path.resolve(__dirname,'v09-'+s+'.png'),animations:'disabled'});
  };
  assert.equal((await page.goto(url+'#drone')).status(),200);
  await page.waitForSelector('.case-file');
  await verify('drone');await hit('tryfile:3:1');await verify('demo');assert.match(await page.locator('.trial-data').innerText(),/32/);
  assert.equal(await page.evaluate(()=>Object.keys(saved).length),0);
  await hit('files');assert.equal(await page.locator('.file-row').count(),9);await verify('list');
  await hit('close');await verify('home');
  await hit('paper:3');await hit('tryfile:3:2');await hit('storymode:seven');await hit('start');
  await hit('pick:0');await hit('commit');await verify('camp');
  await hit('readfile:3');await hit('filechoice:3:1');await verify('chosen');await hit('close');
  const save=await page.evaluate(()=>JSON.stringify(g));
  await page.goto(url);await page.reload();await hit('choose');await hit('resume:seven');
  assert.equal(await page.evaluate(()=>JSON.stringify(g)),save);
  await hit('journal');await hit('readfile:3');assert.equal(await page.locator('.case-file .reply').count(),0);
  await hit('close');await hit('kickoff');
  for(let i=0;i<12;i++){
   const screen=await page.evaluate(()=>g.screen);
   if(screen==='result')break;
   if(screen==='touch')await hit('applychanges');else {await hit('pick:0');await hit('commit')}
  }
  await page.waitForSelector('.press-desk');await verify('result');
  assert.match(await page.locator('.press-desk').first().innerText(),/队长/);
  await hit('journal');await hit('readfile:3');assert.match(await page.locator('.file-solved').innerText(),/队长/);
  await page.close();console.log(width,'OK');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message.slice(0,440),e.stack?.split('\n').slice(-2));process.exitCode=1});
