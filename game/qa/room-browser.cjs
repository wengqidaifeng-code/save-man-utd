const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:8317/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const width of url.startsWith('https:')?[390]:[390,320,1366]){
  const mobile=width<500,errors=[];
  const p=await browser.newPage({viewport:{width,height:width===320?640:844},isMobile:mobile,hasTouch:mobile});
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message,e.stack?.slice(0,240))});
  p.setDefaultTimeout(5200);
  const hit=async k=>{const b=p.locator(`[data-act="${k}"]:visible`).last();if(mobile)await b.tap();else await b.click()};
  const snap=async s=>{
   const dims=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,...[...document.querySelectorAll('dialog[open]')].map(d=>d.scrollWidth-d.clientWidth),/NaN|undefined/.test(document.body.innerText)?2:0]);
   assert.ok(Math.max(...dims)<=1,s+' '+dims);assert.deepEqual(errors,[]);
   if(width===390&&!url.startsWith('https:'))await p.screenshot({path:path.resolve(__dirname,'v10-'+s+'.png'),animations:'disabled'});
  };
  assert.equal((await p.goto(url+'#media')).status(),200);
  await p.waitForSelector('.mic-head');await snap('mic');await hit('followup:1:1');await snap('second');await hit('answer:1:4');
  await hit('mockgame');await snap('post');await hit('followup:1:0');await hit('answer:1:0');
  assert.equal(await p.evaluate(()=>Object.keys(saved).length),0);
  await hit('close');await snap('home');await hit('showmedia');await hit('followup:1:0');await hit('answer:1:0');
  await hit('mockgame');await hit('followup:1:1');await hit('answer:1:4');await hit('storymode:seven');await hit('start');await hit('pick:0');await hit('commit');
  await snap('camp');await hit('house:0');await snap('team');await hit('member:8');await hit('submitroom:0:24');await hit('house:1');
  await hit('work:0');await hit('submitroom:2:1');await hit('house:2');await snap('board');await p.locator('.room-ui summary').click();await hit('submitroom:6:2');await hit('submitroom:3:0');await hit('house:3');
  await p.locator('[data-act^="rep:"]').first().click();await p.locator('[data-act^="submitroom:1:"]').first().click();await hit('close');
  await hit('mic:0');await hit('followup:0:1');await hit('answer:0:3');await hit('close');
  await hit('kickoff');
  for(let i=0;i<12;i++){
   const screen=await p.evaluate(()=>g.screen);
   if(screen==='result')break;
   if(screen==='touch')await hit('applychanges');else {await hit('pick:0');await hit('commit')}
  }
  await hit('mic:0');await hit('followup:0:2');await hit('answer:0:6');await hit('house:4');await snap('log');await hit('archiveDay:0:pre');await hit('close');
  const save=await p.evaluate(()=>JSON.stringify(g));
  await p.reload();await hit('choose');await hit('resume:seven');
  assert.equal(await p.evaluate(()=>JSON.stringify(g)),save);
  await hit('next');assert.equal(await p.evaluate(()=>g.staff.room.pledges.length),1);
  await snap('next');
  if(width===390){
   await p.goto(url+'#summer');await hit('start');await hit('office');await hit('page:1');
   await p.fill('#lookup','哈兰德');await hit('target:199');await hit('rep:199');await hit('submitroom:1:598');
   await snap('agent');await hit('target:199');
   assert.match(await p.locator('dialog[open]').innerText(),/-2%/);
  }
  await p.close();console.log(width,'OK');
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,450));process.exitCode=1});
