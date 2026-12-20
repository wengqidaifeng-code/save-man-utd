const {chromium}=require('playwright-core'),assert=require('node:assert/strict'),path=require('node:path');
const url=process.argv[2]||'http://127.0.0.1:49274/';
(async()=>{
 const browser=await chromium.launch({channel:'msedge'});
 try{
 for(const width of url.startsWith('https:')?[390]:[390,320,1366]){
  const mobile=width<500;
  const p=await browser.newPage({viewport:{width,height:mobile?844:900},isMobile:mobile,hasTouch:mobile});
  p.setDefaultTimeout(20000);
  const errors=[];
  p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,270));errors.push(e.message)});
  const hit=async k=>{const b=p.locator(`[data-act="${k}"]:visible`).last();if(mobile)await b.tap();else await b.click()};
  const snap=async s=>{
   const check=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,document.querySelector('dialog[open]')?.scrollWidth-document.querySelector('dialog[open]')?.clientWidth||0,document.body.innerText.match(/NaN|undefined/g)]);
   assert.ok(check[0]<2&&check[1]<2&&!check[2],s+' '+check.join('/'));
   if(!url.startsWith("https:"))await p.screenshot({path:path.resolve(__dirname,`v15-${width}-${s}.png`),animations:'disabled'});
  };
  // 固定球迷档跑完全赛季，现实档被解雇的路线由 pressure-browser 独立验证。
  await p.goto(url+'#signings');await p.waitForSelector('#sign-search');await snap('album');
  assert.equal(await p.locator('.signing-tile').count(),12);
  await hit('bookpage:1');await p.fill('#sign-search','haaland');await hit('bookcard:199');await snap('haaland');await hit('close');
  const all=await p.evaluate(async()=>{
   const unique=new Set();
   for(let i=0;i<MARKET_DATA.length;i+=8){
    await Promise.all(MARKET_DATA.slice(i,i+8).map(async d=>{
     const pic=MARKET_PHOTOS[d.id],img=new Image();
     if(pic.name!==d.en||!pic.by||!pic.source||unique.has(pic.src))throw Error(d.en);
     unique.add(pic.src);img.src=pic.src;await img.decode();
    }));
   }
   const seen=new Set(),bad=[];
   for(const d of MARKET_DATA){
    const x=signingData(null,d.id),raw=signingFace(x),s=raw.replace(/data:image\/webp;base64,[^"]+/g,'');
    if(!s.includes('player-portrait')||!s.includes(d.en)||!s.includes('球探预览')||s.includes('NaN')||s.includes('undefined')||raw.includes(BADGE)||seen.has(d.id))bad.push(d.id);
    seen.add(d.id);
   }
   return [seen.size,...bad];
  });assert.deepEqual(all,[258]);
  await hit('back');await hit('summer');await hit('level:0');await hit('start');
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
  await snap('welcome');assert.ok(await p.locator('dialog .keeper[data-player="230"]').count());assert.match(await p.locator('dialog').innerText(),/签约纪念/);
  await hit('finance');await hit('budget:1');await snap('budget');await hit('budget:0');await hit('office');
  await p.selectOption('#position','');await p.fill('#lookup','Mundle');await hit('target:222');await hit('loan:222');await snap('loan');await hit('borrow:222');
  assert.equal(await p.evaluate(()=>g.career.contracts[222].loan),true);
  await snap('arrival');assert.match(await p.locator('dialog').innerText(),/租借加盟/);
  await hit('office:1');await hit('contract:22');await hit('contractoffer:22');
  await hit('office:2');await hit('exitdeal:7');await hit('acceptbid:7');
  assert.equal(await p.evaluate(()=>g.career.sold[7]),true);
  await hit('close');await hit('assistant');await hit('delegate');await hit('next');
  await hit('staffpage:1');const keeper=await p.evaluate(()=>draft[2]);await hit('profile:'+keeper);
  await hit('subin:230:0');await hit('profile:230');await snap('signed');await hit('close');
await hit('kickoff');
  await p.evaluate(()=>{
   while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,g.current.scheme,1]:0);
   showGame();
  });
  const data=await p.evaluate(()=>[230,222].map(n=>[n,shirt(g,n),g.career.contracts[n].loan||false]));
  await hit('back');await p.reload();await hit('album');await hit('signbook');await snap('saved');
  assert.equal(await p.locator('.signing-tile').count(),2);
  for(const [n,shirt,loan] of data){
   await hit('bookcard:'+n);await snap('signed-'+n);
   const s=await p.locator('dialog').innerText();assert.ok(s.includes(shirt+' 号'));
   assert.ok(s.includes(loan?'租自':'首秀'));await hit('close');
  }
  await hit('bookfilter:all');await p.fill('#sign-search','Urbig');
  assert.equal(await p.locator('.signing-tile').count(),1);
  await hit('bookcard:230');
  await p.locator('[data-sign-photo="230"]').setInputFiles(path.resolve(__dirname,'../assets/goalkeeper.webp'));
  await p.waitForSelector('dialog .has-photo');
  await p.reload();await hit('album');await hit('signbook');await hit('bookcard:230');
  await p.waitForSelector('dialog .has-photo');await hit('resetkit:230');
  await p.waitForSelector('dialog .has-photo',{state:'detached'});
  assert.deepEqual(errors,[]);console.log(width,'PASS');await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e.stack?.slice(0,660));process.exitCode=1});
