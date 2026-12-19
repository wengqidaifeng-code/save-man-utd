const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src='season cards campaign squad debrief staff fixtures league office career draws tournaments database deals chronicle room media season-effects engine transfer'.split(' ').map(f=>fs.readFileSync(path.resolve(__dirname,'../src/'+f+'.js'),'utf8')).join('\n');
const {newGame,advance,commit,staffDraft,decode,encode,archive,roomAction,roomRoster,ruledOut,roomOf,today,mediaScript,hasNextRoom,playerQuote,roomPolicy,canPromiseYouth,repOf,repDelta,roomPower,agentRequest}=new Function(src+';return {newGame,advance,commit,staffDraft,decode,encode,archive,roomAction,roomRoster,ruledOut,roomOf,today,mediaScript,hasNextRoom,playerQuote,roomPolicy,canPromiseYouth,repOf,repDelta,roomPower,agentRequest}')();
const bad=(g,type,value)=>{const prev=JSON.stringify(g);assert.throws(()=>commit(g,roomAction(type,value)));assert.equal(JSON.stringify(g),prev)};
let longest=0,matches=0,rounds=0;
const roundtrip=g=>{
 const s=encode(archive(g));assert.deepEqual(decode(s),g);longest=Math.max(s.length,longest);rounds++;
};
const use=(g,k,v)=>commit(g,roomAction(k,v));
for(const mode of ['summer','seven','rescue'])for(const role of ['coach','player','rookie']){
 const g=newGame(mode,role,101,false,0,true,true);
 for(let ix=0;ix<100;ix++){
  while(g.screen==='story'||g.screen==='news')commit(g,0);
  assert.equal(g.screen,'camp');
  if(!ix){bad(g,0,0);bad(g,2,5);bad(g,4,9);bad(g,5,1)}
  const n=roomRoster(g).find(n=>!ruledOut(g,n));
  use(g,0,n*3+ix%3);use(g,2,ix%2?11:1);
  if(!ix)assert.ok(roomPower(g,g.current,25,[n],0,0)[0]>0);
  if(!roomOf(g).motion){
   use(g,6,(ix+1)%3);bad(g,6,0);use(g,3,ix%3);
  }
  use(g,1,3*n+ix%3);
  if(g.career){
   assert.equal(playerQuote(g,n).wage,Math.ceil(agentRequest(g,n).wage*(100+repDelta(g,n))/100));
  }
  assert.ok(mediaScript(g,false,ix%3).q2);
  use(g,4,ix%9);
  if(ix<2){bad(g,4,0);roundtrip(g)}
  commit(g,g.career?[-4]:staffDraft(g));
  while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,g.current.scheme,1]:0);
  assert.ok(today(g).verdict);
  const post=ix%3*3;
  if(!canPromiseYouth(g)||roomOf(g).pledges.length)bad(g,5,post);
  use(g,5,post+(canPromiseYouth(g)&&!roomOf(g).pledges.length?0:1));
  assert.ok(today(g).post.head);matches++;
  if(ix<2||!hasNextRoom(g)){bad(g,5,2);roundtrip(g)}
  if(!hasNextRoom(g))break;
  advance(g);
 }
 assert.equal(g.screen,'result');assert.equal(roomOf(g).pledges.length,0);
}
const market=newGame('summer','coach',32);
const before=playerQuote(market,199).wage;
use(market,1,199*3+1);
assert.ok(playerQuote(market,199).wage<before);
assert.equal(repDelta(market,199),-2);
roundtrip(market);
const club=newGame('summer','coach',11);
use(club,1,230*3+1);
const rep=repOf(230);
assert.equal(roomOf(club).agents[rep],59);
commit(club,[-2,0,230,26,25,2]);
commit(club,[-2,1,230,5,0,4,0]);
assert.equal(roomOf(club).agents[rep],55);
commit(club,[-2,1,230,30,1,4,1]);
assert.equal(roomOf(club).agents[rep],59);
assert.equal(club.career.contracts[230].wage,30);
roundtrip(club);
const lobbying=newGame('seven','coach',12,false,0,true,true);
commit(lobbying,0);
assert.equal(roomPolicy(lobbying,0).filter(v=>v.yes).length,1);
use(lobbying,6,2);
use(lobbying,3,0);
assert.ok(today(lobbying).vote.pass);
roundtrip(lobbying);
console.log({matches,rounds,longest});
