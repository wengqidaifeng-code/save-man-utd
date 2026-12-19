const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:49274/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const width of process.argv[2]?[390]:[390,320,1366]){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(4500);
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,270));errors.push(e.message)});
  const hit=async k=>{const b=p.locator(`[data-act="${k}"]:visible`).last();if(mobile)await b.tap();else await b.click()};
  const snap=async s=>{
   const check=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('dialog[open]')?.scrollWidth-document.querySelector('dialog[open]')?.clientWidth||0,document.body.innerText.match(/NaN|undefined/g)]);
   assert.ok(check[0]<2&&check[1]<2&&!check[2],s+' '+check.join('/'));
   await p.screenshot({path:path.resolve(__dirname,`v08-${width}-${s}.png`),animations:'disabled'});
  };
  // 固定球迷档跑完全赛季，现实档被解雇的路线由 pressure-browser 独立验证。
  await p.goto(url);await hit('summer');await hit('level:0');await hit('start');
  await snap('camp');await hit('office');await snap('market');
  await hit('page:1');await p.fill('#lookup','哈兰德');await hit('target:199');await snap('top');
  await hit('watch:199');await hit('office:0');await p.fill('#lookup','');await p.selectOption('#range','watched');
  assert.equal(await p.locator('#marketlist .target').count(),1);
  await p.selectOption('#range','');await p.selectOption('#position','GK');
  await p.fill('#lookup','Urbig');await hit('target:230');await snap('scout');
  await p.fill('#money','1');await hit('cluboffer:230');assert.match(await p.locator('dialog').innerText(),/回价/);
  await p.fill('#money','26');await p.selectOption('#deferred','25');await p.fill('#appear','2');await hit('cluboffer:230');
  await snap('terms');await hit('contractoffer:230');
  assert.equal(await p.evaluate(()=>g.career.contracts[230].joined),'P01');
  await hit('finance');await hit('budget:1');await snap('budget');await hit('budget:0');await hit('office');
  await p.selectOption('#position','');await p.fill('#lookup','Mundle');await hit('target:222');await hit('loan:222');await snap('loan');await hit('borrow:222');
  assert.equal(await p.evaluate(()=>g.career.contracts[222].loan),true);
  await hit('office:1');await hit('contract:22');await hit('contractoffer:22');
  await hit('office:2');await hit('exitdeal:7');await hit('acceptbid:7');
  assert.equal(await p.evaluate(()=>g.career.sold[7]),true);
  await hit('close');await hit('assistant');await hit('delegate');await hit('next');
  await hit('staffpage:1');const keeper=await p.evaluate(()=>draft[2]);await hit('profile:'+keeper);
  await hit('subin:230:0');await hit('profile:230');await snap('signed');await hit('close');
  await hit('kickoff');await hit('device');const code=await p.locator('.passcode').innerText();await hit('close');
  assert.match(code,/^L8\./);const before=await p.evaluate(()=>JSON.stringify(g));
  await p.reload();await hit('summer');await hit('resume:summer');assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
  await p.goto(url+'#play='+code);await hit('acceptSave');assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
  await p.evaluate(()=>{
   commit(g,0);commit(g,[-1,1,1]);commit(g,0);advance(g);
   while(!g.current.id.startsWith('FX0')){if(g.screen==='news')commit(g,0);commit(g,[-4]);advance(g)}
   showGame();
  });
  await hit('cups');await snap('cups');await hit('euro');await snap('table');
  assert.equal(await p.locator('.euro tbody tr').count(),36);
  await hit('close');await hit('kickoff');await snap('fa');await hit('pick:0');await hit('commit');await hit('applychanges');await hit('pick:1');await hit('commit');
  await snap('report');await hit('next');
  await p.evaluate(()=>{while(g.current.id!=='P24'){commit(g,[-4]);advance(g)}showGame()});
  await hit('euro');await snap('last');await hit('close');await hit('schedule');await snap('list');await hit('close');
  await p.evaluate(()=>{for(;;){commit(g,[-4]);if(g.done.length===fixtures(g).length-1)break;advance(g)}showGame()});
  await hit('league');assert.equal(await p.evaluate(()=>leagueSnapshot(g).matches.length),380);await hit('schedule');await hit('cups');await snap('end');
  assert.deepEqual(errors,[]);console.log(width,'passed',code.length,'characters');await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
