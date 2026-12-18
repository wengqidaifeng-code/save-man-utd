const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src=['season','cards','campaign','squad','debrief','staff','season-effects','engine','transfer'].map(n=>fs.readFileSync(path.resolve(__dirname,'../src/'+n+'.js'),'utf8')).join('\n');
const {newGame,archive,encode,decode,replay,commit,advance,staffDraft,activeXI,changesError,reservePool,ruledOut,scoreOf,planError,playerSpell,weekly,planMatchup}=new Function(src+';return {newGame,archive,encode,decode,replay,commit,advance,staffDraft,activeXI,changesError,reservePool,ruledOut,scoreOf,planError,playerSpell,weekly,planMatchup}')();
let runs=0,states=0,reds=0,injuries=0,subs=0,bans=0,longest=0;
for(const mode of ['seven','rescue'])for(const role of ['coach','player','rookie'])for(let seed=0;seed<100;seed++){
 const g=newGame(mode,role,seed,false,0,true,true);
 for(let step=0;step<70;step++){
  const a=archive(g),code=encode(a),m=g.current;
  longest=Math.max(longest,code.length);
  if(seed<4||seed%16===0&&g.screen==='result'){
   assert.deepEqual(decode(code),g);assert.deepEqual(replay(a),g);
   assert.throws(()=>decode(code.slice(0,-1)+(code.endsWith('A')?'B':'A')));
  }
  states++;
  if(g.screen==='result'){
   const lost=m.cards.filter(c=>c.second).reduce((s,c)=>s+90-c.minute,0);
   assert.equal(m.ratings.reduce((s,r)=>s+r.mins,0),990-lost);
   assert.equal(m.ratings.reduce((s,r)=>s+r.goals,0),scoreOf(m)[0]);
   assert.equal(m.subs,m.changes.length);assert.ok(m.windows<=3&&m.subs<=5);
   for(const shot of m.shots.filter(s=>!s.side)){
    assert.ok(shot.scorer&&shot.provider!==shot.scorer);
    const t=Math.min(parseInt(shot.minute),90);
    assert.ok(playerSpell(m,shot.scorer,t).mins>0);
   }
   reds+=m.cards.filter(c=>c.second).length;subs+=m.subs;
   injuries+=m.log.filter(l=>l.includes('休战')).length;bans+=m.log.filter(l=>l.includes('停赛')).length;
   if(m.id==='P15')break;
   advance(g);
  }else if(g.screen==='camp'){
   const o=staffDraft(g);o[0]=seed%3;o[1]=step%3;o[13]=(seed+step)%6;
   o[14]=1<<(seed%8);o[15]=(step+seed)%3;
   if(planError(g,o))o[14]=0;
   const bad=o.slice();bad[2]=30;assert.throws(()=>commit(g,bad));
   commit(g,o);
  }else if(g.screen==='touch'||g.screen==='match'&&role==='coach'&&!m.usedAt.includes(m.minute)){
   const cmd=[-1,(step+seed)%6,seed%3];
   for(const i of [7,6,2,4,10]){
    const n=reservePool(g,i)[0];
    if(n&&!changesError(g,[...cmd,i,n])&&cmd.length<(m.minute===45?7:5))cmd.push(i,n);
   }
   commit(g,cmd);
  }else commit(g,(seed+step)%(g.screen==='news'?3:2));
 }
 assert.equal(g.screen,'result');assert.equal(g.current.id,'P15');runs++;
}
const trial=newGame('rescue','coach',88,false,0,true,true);commit(trial,0);
const o=staffDraft(trial);o[14]=3;assert.equal(planError(trial,o),'');o[14]=7;assert.ok(planError(trial,o));o[14]=3;
assert.ok(planMatchup(trial.current,4,10)>planMatchup(trial.current,4,55));
commit(trial,o);assert.equal(trial.screen,'touch');commit(trial,[-1,1,1,7,38,6,18]);
assert.equal(trial.current.windows,0);assert.equal(trial.current.subs,2);
assert.throws(()=>commit(trial,[-1,1,1,7,8]));
assert.ok(reds&&subs&&injuries&&bans);
console.log({runs,states,reds,injuries,bans,subs,longest});
