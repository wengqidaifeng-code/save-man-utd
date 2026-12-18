const {chromium}=require('playwright-core'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const url=process.argv[2]||pathToFileURL(path.resolve(__dirname,require('fs').existsSync(path.resolve(__dirname,'../老特拉福德生存指南.html'))?'../老特拉福德生存指南.html':'../../index.html')).href;
(async()=>{
 const b=await chromium.launch({channel:'msedge'}),errors=[];
 try{
 const p=await b.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
 await p.goto(url+'#cards',{timeout:45000});
 const hit=async act=>p.locator(`[data-act="${act}"]:visible`).last().tap();
 const snap=async s=>{await p.waitForTimeout(350);await p.screenshot({path:path.join(__dirname,`demo-${s}.png`)})};
 assert.equal(await p.locator('.foil').count(),30);
 assert.equal(await p.locator('.special').count(),6);
 await snap('cards');
 await hit('profile:7');assert.equal(await p.locator('.skillset b').count(),6);await snap('mount');await hit('face:7:1');await hit('face:7:0');
 await hit('photo:7:0');await hit('photo:7:1');await hit('close');
 await hit('group:6');await snap('photos');
 assert.match(await p.locator('.albumnav').innerText(),/38 张/);
 const info=await p.evaluate(async()=>{
   const files=numbers.flatMap(n=>[PHOTOS[n],...matchPhotos(n)]);
   for(const f of files){const im=new Image();im.src=f.img;await im.decode();if(!im.naturalWidth)throw Error('bad image')}
   return [files.length,document.documentElement.scrollWidth,document.querySelectorAll('.gallery-grid button').length];
 });
 assert.equal(info[0],68);assert.equal(info[1],390);
 await hit('back');await hit('bus');await hit('tryreply:1');await hit('close');
 await hit('choose');await hit('chooseMode:rescue');await hit('start');await hit('reply:0');
 await hit('staffpage:1');await hit('profile:8');await hit('subin:7:7');await hit('kickoff');
 assert.equal(await p.evaluate(()=>g.current.xi[7]),7);
 assert.deepEqual(errors,[]);
 console.log('PASS 30 cards, 6 highlights, 38 gallery photos, preview, substitution',info);
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
