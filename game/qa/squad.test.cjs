const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path');
const src=['season','cards','campaign','squad','engine','transfer'].map(k=>fs.readFileSync(path.resolve(__dirname,'../src/'+k+'.js'),'utf8')).join('\n');
const {newGame,archive,decode,encode,commit,replay,advance,suggested,scoreOf,onPitch,numbers}=new Function(src+';return {newGame,archive,decode,encode,commit,replay,advance,suggested,scoreOf,onPitch,numbers}')();
let runs=0,states=0,goals=0;
for(const mode of ['seven','rescue'])for(const role of ['coach','player','rookie'])for(let seed=0;seed<24;seed++){
 const g=newGame(mode,role,seed,false,0,true);
 for(let step=0;step<42;step++){
   const a=archive(g),code=encode(a);
   if(seed<5){
    assert.deepEqual(decode(code),g);
    assert.deepEqual(replay(a),g);
    assert.throws(()=>decode(code.slice(0,-1)+(code.endsWith('A')?'B':'A')));
   }
   states++;
   const m=g.current;
   if(g.screen==='result'){
     assert.equal(m.ratings.reduce((s,r)=>s+r.mins,0),990);
     assert.equal(m.ratings.reduce((s,r)=>s+r.goals,0),scoreOf(m)[0]);
     assert.equal(new Set(m.ratings.map(r=>r.n)).size,m.ratings.length);
     if(g.role==='coach')assert.equal(m.changes.length,m.subs);
     for(const s of m.shots.filter(s=>!s.side)){
       assert.ok(onPitch(m,s.minute.startsWith('90+')?95:parseInt(s.minute)).includes(s.scorer));
     }
     goals+=scoreOf(m)[0];
     for(const n of numbers){
       const p=g.club.squad[n];
       assert.ok([p.mood,p.energy].every(x=>Number.isFinite(x)&&x>=0&&x<=100)&&Math.abs(p.form)<=2);
     }
     if(m.id==='P15')break;
     advance(g);
   }else if(g.screen==='camp'){
     const order=suggested(g);
     const invalid=order.slice();invalid[2]=30;
     assert.throws(()=>commit(g,invalid));
     order[0]=(step+seed)%3;order[1]=seed%3;
     commit(g,order);
   }else commit(g,(step+seed)%(g.screen==='news'?3:2));
 }
 assert.equal(g.screen,'result');assert.equal(g.current.id,'P15');
 assert.equal(g.club.news.length,2);assert.equal(g.club.orders.length,mode==='seven'?7:4);
 assert.ok(encode(archive(g)).length<=116);
 runs++;
}
function trial(press,reply){
 const g=newGame('rescue','coach',12,false,0,true);commit(g,reply);
 const order=suggested(g);order[0]=press;commit(g,order);commit(g,0);commit(g,1);return g;
}
const low=trial(0,0),high=trial(2,0);
assert.ok(low.club.squad[2].energy>high.club.squad[2].energy);
assert.ok(low.club.fans>trial(0,1).club.fans);
assert.ok(high.club.squad[38].mins===30);
console.log({runs,states,goals});
