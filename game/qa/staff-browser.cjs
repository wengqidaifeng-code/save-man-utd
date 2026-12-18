const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:49274/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 const errors=[];
 await Promise.all([320,390,1360].map(async width=>{
 const mobile=width<500;
 const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});
 p.setDefaultTimeout(9000);p.setDefaultNavigationTimeout(60000);p.on('pageerror',e=>errors.push(e.message));
 const hit=async k=>{const b=p.locator(`[data-act="${k}"]:visible`).last();if(mobile)await b.tap();else await b.click()};
 const snap=async s=>{
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth),width);
  assert.ok(!/NaN|undefined/.test(await p.locator('#main').innerText()));
  await p.screenshot({path:path.resolve(__dirname,`staff-${width}-${s}.png`),animations:'disabled',fullPage:true});
 };
 await p.goto(url);
 await hit('choose');await hit('chooseMode:rescue');await hit('start');await hit('reply:2');
 await hit('plan:13:4');await hit('plan:0:2');await hit('staffpage:2');await hit('taskpick:4');
 await snap('week');await hit('staffpage:1');await snap('players');await hit('staffpage:0');await snap('plan');
 await hit('kickoff');await snap('bench');
 const select=async (slot,n)=>p.locator(`select[data-bench="${slot}"]:visible`).selectOption(String(n));
 await select(7,38);await select(6,18);
 await p.locator('#shapePick').selectOption('2');await hit('applychanges');
 assert.deepEqual(await p.evaluate(()=>[g.current.subs,g.current.windows]),[2,0]);
 await hit('manage');await select(1,3);await hit('applychanges');
 await hit('pick:0');await hit('commit');
 await hit('device');const code=await p.locator('.passcode').innerText();await hit('close');
 const before=await p.evaluate(()=>JSON.stringify(g));await p.reload();await hit('choose');await hit('resume:rescue');
 assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
 await hit('applychanges');await hit('pick:1');await hit('commit');await snap('result');
 await hit('audit');await snap('audit');await hit('close');
 assert.equal(await p.evaluate(()=>g.promise),45);
 await hit('next');await hit('reply:1');await hit('staffpage:2');
 assert.equal(await p.locator('.agendas button:disabled').count()>=2,true);
 await p.goto(url+'#play='+code);await hit('acceptSave');
 assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
 console.log('PASS',width,'staff tactics, weekly tasks, three changes, QR import, audit, reload');
 }));
 assert.deepEqual(errors,[]);
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message,e.stack.split('\n').slice(-3));process.exitCode=1});
