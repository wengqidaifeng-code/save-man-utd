const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src='season cards campaign squad debrief staff fixtures league office career draws tournaments database deals chronicle season-effects engine transfer'.split(' ').map(f=>fs.readFileSync(path.resolve(__dirname,'../src/'+f+'.js'),'utf8')).join('\n');
const {newGame,advance,commit,staffDraft,decode,encode,archive,pressReady,pressMissing,PRESS_FILES,pressRecord,pressPower}=new Function(src+';return {newGame,advance,commit,staffDraft,decode,encode,archive,pressReady,pressMissing,PRESS_FILES,pressRecord,pressPower}')();
const checked=new Set();
const bad=(g,cmd)=>{const prev=JSON.stringify(g);assert.throws(()=>commit(g,cmd));assert.equal(JSON.stringify(g),prev)};
const roundtrip=g=>assert.deepEqual(decode(encode(archive(g))),g);
let runs=0;
for(const mode of ['summer','seven','rescue'])for(const role of ['coach','player','rookie'])for(const variant of [0,1,2]){
 const g=mode==='summer'?newGame(mode,role,31):newGame(mode,role,31,false,0,true,true);
 bad(g,[-1,63,44]);
 for(let n=0;n<220;n++){
  const m=g.current;
  if(g.screen==='result'){
   if(m.id==='P14'&&variant===0)assert.ok(m.pressReport.some(t=>t.includes('接通了之前')));
   if(m.id==='P14')assert.ok(m.pressReport.some(t=>t.includes('电话')||t.includes('接触')||t.includes('回电')));
   if(m.id==='U05'&&variant===1)assert.ok(m.pressReport.some(t=>t.includes('复盘')));
   if(m.id==='P15'){
    assert.equal(g.staff.press.length,mode==='summer'?9:mode==='rescue'?4:6);
    roundtrip(g);
    if(mode==='summer'&&role==='coach'){
     while(g.done.length<g.career.calendar.length-1){
      advance(g);commit(g,[-4]);
     }
     roundtrip(g);
    }
    runs++;break;
   }
   advance(g);
  }else if(g.screen==='camp'){
   for(const [i,e] of PRESS_FILES.entries()){
    if(!pressReady(g,i))continue;
    let k=variant%e.options.length;
    if(pressMissing(g,i,k))k=1;
    const cmd=[-1,63,i*3+k];
    bad(g,[...cmd,0]);bad(g,[-1,63,0.5]);
    const old=g.career?.fund,cap=g.career?.cap;
    commit(g,cmd);bad(g,cmd);
    assert.equal(pressRecord(g,i).k,k);checked.add(i+'-'+k);
    if(i===0){
     assert.equal(g.club.squad[20].med.left,46);
     assert.equal(old-g.career.fund,k===0?150:0);
     assert.ok(!staffDraft(g).slice(2,13).includes(20));
    }
    if(i===3&&k===0){
     assert.ok(pressPower(g,m,18,[],0,0)[1]<0);
     assert.deepEqual(pressPower(g,m,46,[],0,0),[0,0]);
    }
    if(i===6&&g.career&&!k)assert.equal(old-g.career.fund,52*(g.career.cap-cap));
    if(role==='coach')roundtrip(g);
   }
   commit(g,g.career?[-4]:staffDraft(g));
  }else if(g.screen==='touch')commit(g,[-1,m.scheme,1]);
  else commit(g,0);
 }
}
assert.equal(runs,27);
assert.equal(checked.size,PRESS_FILES.reduce((n,e)=>n+e.options.length,0));
console.log({runs,decisions:checked.size});
