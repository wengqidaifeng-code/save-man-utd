const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:49274/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const width of process.argv[2]?[390]:[390,320,1366]){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(3500);
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,500));errors.push(e.message)});
  const hit=async k=>{const b=p.locator(`[data-act="${k}"]:visible`).last();if(mobile)await b.tap();else await b.click()};
  const snap=async s=>{
   const check=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('dialog[open]')?.scrollWidth-document.querySelector('dialog[open]')?.clientWidth||0,document.body.innerText.match(/NaN|undefined/g)]);
   assert.ok(check[0]<2&&check[1]<2&&!check[2],s+' '+check.join('/'));
   await p.screenshot({path:path.resolve(__dirname,`summer-${width}-${s}.png`),animations:'disabled'});
  };
  await p.goto(url);await snap('home');await hit('summer');await snap('setup');await p.evaluate(()=>{g=newGame('summer','coach',788,false,0,true,true,7);showGame()});
  await snap('camp');await hit('schedule');await hit('leaders');await hit('close');await hit('office');await snap('market');
  await hit('deal:50');await p.fill('#money','16');await hit('bid:50');
  assert.match(await p.locator('dialog').innerText(),/回价/);
  await p.fill('#money','36');await p.selectOption('#later','1');await hit('bid:50');await snap('terms');
  await hit('terms:50');assert.equal(await p.evaluate(()=>g.career.contracts[50].joined),'P01');
  await hit('office:1');await hit('deal:22');await hit('terms:22');await hit('office:2');await hit('sell:7');await hit('sold:7');
  assert.equal(await p.evaluate(()=>g.career.sold[7]),true);
  await hit('close');await hit('doctor');await snap('doctor');await hit('close');
  await hit('league');await snap('table');assert.equal(await p.locator('.league tbody tr').count(),20);await hit('close');
  await hit('staffpage:2');await snap('tasks');await hit('staffpage:1');await hit('kickoff');
  await snap('half');await hit('pick:0');await hit('commit');await hit('applychanges');await hit('pick:1');await hit('commit');
  await snap('report');await hit('league');assert.equal(await p.locator('.leaguepair').count(),10);await hit('close');await hit('next');
  await hit('staffpage:1');const cb=await p.evaluate(()=>draft[4]);await hit('profile:'+cb);await hit('subin:50:2');await hit('profile:50');await snap('signed');await hit('close');
  await hit('kickoff');await hit('device');const code=await p.locator('.passcode').innerText();await hit('close');
  assert.match(code,/^L7\./);const before=await p.evaluate(()=>JSON.stringify(g));
  await p.reload();await hit('summer');await hit('resume:summer');assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
  await p.goto(url+'#play='+code);await hit('acceptSave');assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
  await p.evaluate(()=>{commit(g,0);commit(g,[-1,1,1]);commit(g,0);advance(g);showGame()});
  await hit('assistant');await hit('delegate');await hit('next');
  await p.evaluate(()=>{while(g.current.id!=='P09'){if(g.screen==='news')commit(g,0);commit(g,[-4]);advance(g)}showGame()});
  await hit('doctor');await hit('rehab:30');await snap('rehab');await hit('close');
  assert.equal(await p.evaluate(()=>g.club.squad[30].med.plan),1);
  await p.evaluate(()=>{while(g.current.id!=='P19'){if(g.screen==='news')commit(g,0);commit(g,[-4]);advance(g)}showGame()});
  await hit('league');await snap('winter');await hit('close');await hit('office');await hit('deal:53');await hit('bid:53');await hit('terms:53');await hit('close');
  await p.evaluate(()=>{while(g.current.id!=='P38'){commit(g,[-4]);advance(g)}showGame()});
  await hit('assistant');await hit('delegate');await snap('finish');await hit('league');await snap('final');await hit('league:37');await hit('schedule');await hit('leaders');await snap('leaders');
  assert.equal(await p.evaluate(()=>leagueSnapshot(g).matches.length),380);
  assert.deepEqual(errors,[]);console.log(width,'passed',code.length,'characters');await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
