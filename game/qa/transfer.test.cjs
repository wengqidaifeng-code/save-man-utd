'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),{chromium}=require('playwright-core');
const url=process.argv[2]||'http://127.0.0.1:49273/';
const src=['season','cards','campaign','engine','transfer'].map(k=>fs.readFileSync('src/'+k+'.js','utf8')).join('\n');
const {newGame,encode,decode,commit,advance,archive,cardFor}=new Function(src+';return {newGame,encode,decode,commit,advance,archive,cardFor}')();
let count=0;
function walk(g){
 const raw=encode(archive(g));
 assert.deepEqual(decode(raw),g);count++;
 if(g.screen==='result'){
  if(g.mode==='rescue'&&g.done.length<3){advance(g);walk(g)}
  return;
 }
 cardFor(g).options.forEach((_,i)=>{const x=decode(raw);commit(x,i);walk(x)});
}
for(const role of ['coach','player','rookie']){
  for(const seed of [0,93,999999,4294967295]){
    for(const mode of ['rescue','C03','P10'])walk(newGame(mode,role,seed));
    for(const training of [true,false])for(const d of [0,1,2])walk(newGame('corner',role,seed,training,d));
  }
}
console.log('Code round trips',count);
(async()=>{
 const b=await chromium.launch({channel:'msedge',headless:true});
 try{
 const p=await b.newPage(),m=await b.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
 const hit=(pg,a)=>pg.locator(`[data-act="${a}"]`).first().click({timeout:3000});
 const game=pg=>pg.evaluate(()=>JSON.stringify(g));
 await p.goto(url);await hit(p,'corner');await hit(p,'pick:0');await hit(p,'commit');
 const original=await game(p);
 await hit(p,'device');
 const pass=await p.locator('.passcode').innerText();
 await p.locator('.scan').screenshot({path:'qa/cross-device.png',animations:'disabled'});
 await m.goto(url+'#play='+pass);
 await hit(m,'acceptSave');assert.equal(await game(m),original);
 await hit(m,'pick:1');await hit(m,'commit');await hit(m,'again');
 for(let i=0;i<2;i++){await hit(m,'pick:0');await hit(m,'commit')}
 assert.match(await m.locator('.compare').innerText(),/上次 3–2.*这次 2–2/);
 await m.screenshot({path:'qa/phone-retry.jpg',fullPage:true,animations:'disabled'});
 const prior=await game(m);
 await hit(m,'device');await m.locator('#importCode').fill('bad');await m.locator('#importForm button').click();
 assert.ok(await m.locator('#codeError').innerText());
 await m.locator('#importCode').fill(pass);await m.locator('#importForm button').click();await hit(m,'close');
 assert.equal(await game(m),prior);
 await hit(m,'device');await m.locator('#importCode').fill(pass);await m.locator('#importForm button').click();await hit(m,'acceptSave');
 assert.equal(await game(m),original);
 await hit(m,'pick:1');await hit(m,'commit');
 await hit(m,'challenge');
 const challengeCode=await m.evaluate(()=>encode(archive(g)));
 await p.goto(url+'#duel='+challengeCode);
 await hit(p,'acceptDuel');
 assert.equal(await p.locator('[data-act=defence]').count(),0);
 assert.equal(await p.locator('.compare').count(),0);
 for(let i=0;i<2;i++){await hit(p,'pick:0');await hit(p,'commit')}
 assert.match(await p.locator('.compare').innerText(),/朋友 3–2.*你 2–2/);
 await hit(p,'back');await hit(p,'corner');assert.equal(await game(p),original);
 console.log('PASS',pass,'two profiles, manual input, cancel, comparison, duel and slot isolation');
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
