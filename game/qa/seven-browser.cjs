'use strict';
const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const local=path.resolve(__dirname,'../老特拉福德生存指南.html');
const url=process.argv[2]||pathToFileURL(require('node:fs').existsSync(local)?local:path.resolve(__dirname,'../../index.html')).href;
const errors=[];
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 const runs=[[390,844,'coach'],[320,640,'rookie'],[1440,900,'player']];
 try{
 await Promise.all(runs.map(async([width,height,role])=>{
   const p=await b.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
   p.setDefaultTimeout(12000);p.setDefaultNavigationTimeout(60000);
   p.on('pageerror',e=>errors.push(e.message));
   const click=async k=>{
     const root=(await p.locator('dialog[open]').count())?p.locator('dialog[open]'):p;
     const a=root.locator(`[data-act="${k}"]`).first();
     if(width<500)await a.tap();else await a.click();
   };
   async function verify(){
     const w=await p.evaluate(()=>document.documentElement.scrollWidth);
     assert.equal(w,width);
     assert.equal(await p.locator('#main').innerText().then(s=>s.includes('undefined')),false);
   }
   const snap=async s=>p.screenshot({path:path.join(__dirname,`seven-${role}-${s}.jpg`),animations:'disabled',quality:86,fullPage:true});
   const response=await p.goto(url);if(url.startsWith('https:'))assert.equal(response.status(),200);
   await click('choose');await verify();assert.equal(await p.locator('[data-act="chooseMode:seven"]').getAttribute('aria-pressed'),'true');
   await click('level:0');await click('chooseRole:'+role);await snap('setup');await click('start');
   for(let i=0;i<7;i++){
     if([0,3,6].includes(i)){
       await verify();await snap('scene'+i);await click('schedule');
       assert.equal(await p.locator('#pop .fixture').count(),7);await click('close');
       if(i===3){
         const before=await p.evaluate(()=>JSON.stringify(g));
         await p.reload();await click('choose');await click('resume:seven');assert.equal(await p.evaluate(()=>JSON.stringify(g)),before);
       }
       await click('pick:'+(i%2));await click('commit');
     }
     if(i===3||i===4){await verify();await click('reply:'+(i%3))}
    await verify();
    if(i===0&&role==='coach'){await click('profile:4');await click('subin:5:2')}
    if(role==='coach'){await click('plan:0:'+(i%3));await click('plan:1:'+((i+1)%3))}else await click('pathtrain:0');await click('kickoff');
    const resumePlay=async()=>{if(await p.locator('body.touch').count()){await verify();await click('applychanges')}};
    await resumePlay();
    assert.match(await p.locator('.game-meta').innerText(),new RegExp(`第 ${i+1} / 7 场`));
     await verify();if(i===0||i===1)await snap('match'+i);
     await click('pick:'+(i%2));await click('commit');await verify();
     await resumePlay();await resumePlay();
    if(i===2)await snap('window');
     await click('pick:1');await click('commit');await verify();
     await click('ratings');await click('close');if(i===1)await snap('europe');
     if(i<6)await click('next');
   }
   await snap('final');
   assert.equal(await p.locator('.season-strip span').count(),7);
   assert.match(await p.locator('.story').innerText(),/五轮英超/);
   await click('schedule');assert.equal(await p.locator('#pop .fixture:enabled').count(),7);
   await click('past:0');assert.match(await p.locator('#pop').innerText(),/利物浦/);await click('close');
   const last=await p.evaluate(()=>JSON.stringify(g));
   await click('device');const code=await p.locator('.passcode').innerText();
   assert.match(code,/^M6\.[a-zA-Z0-9_-]+$/);await click('close');await click('back');
   await click('sharePlain');await p.locator('#importCode').fill(code);await p.locator('#importForm button').click();await click('acceptSave');
   assert.equal(await p.evaluate(()=>JSON.stringify(g)),last);
   await click('again');assert.equal(await p.locator('.meeting').count(),1);
   console.log(width,role,'PASS 7 fixtures, 3 meetings, restore, replay, journal');
 }));
 assert.deepEqual(errors,[]);
 } finally{await b.close()}
})().catch(e=>{console.error(e.message,e.stack.split('\n').filter(x=>x.includes('seven-browser')));process.exitCode=1});
