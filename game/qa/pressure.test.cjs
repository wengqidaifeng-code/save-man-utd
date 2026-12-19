const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src='season cards campaign squad debrief staff fixtures league office career draws tournaments database deals chronicle room pressure dugout media season-effects engine transfer'.split(' ').map(f=>fs.readFileSync(path.resolve(__dirname,'../src/'+f+'.js'),'utf8')).join('\n');
const {newGame,commit,advance,staffDraft,decode,encode,archive,pressureMove,crisisNow,fixtures,scoreOf,points,SEASON,roomAction,jobOpen,playerQuote,saleOffer,windowNow,gameIncident}=new Function(src+';return {newGame,commit,advance,staffDraft,decode,encode,archive,pressureMove,crisisNow,fixtures,scoreOf,points,SEASON,roomAction,jobOpen,playerQuote,saleOffer,windowNow,gameIncident}')();
const go=(g,n)=>commit(g,pressureMove(n)),round=g=>assert.deepEqual(decode(encode(archive(g))),g);
const seeds=Number(process.env.SIM_RUNS||120);
const result=[];
for(let l=0;l<4;l++){
 let games=0,earned=0,exits=0,win=0,alerts=0,warnings=0,met=0;
 for(let seed=0;seed<seeds;seed++){
  const g=newGame('seven','coach',seed,false,0,true,true);go(g,l);
  while(true){
   while(['story','news'].includes(g.screen))commit(g,0);
   commit(g,staffDraft(g));
   while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,g.current.scheme,1]:0);
   games++;const a=points(scoreOf(g.current));earned+=a;win+=+(a===3);
   if(g.pressure.exit||g.done.length===6)break;
   advance(g);
  }
  if(g.pressure.exit)exits++;
  if(g.pressure.target.pts>=6)met++;
  alerts+=g.pressure.cases.length;warnings+=+(g.pressure.warnings>0);
 }
 result.push({l,games,ppg:+(earned/games).toFixed(3),win:+(win/games).toFixed(3),met,alerts,warnings,exits});
}
console.table(result);
assert.ok(result[0].ppg>result[3].ppg);
const bad=(g,n)=>{const prev=JSON.stringify(g);assert.throws(()=>go(g,n));assert.equal(JSON.stringify(g),prev)};
const seen=new Set();
let rehire=0,swaps=0,contracts=0,mid=0,breaks=0;
for(const mode of ['summer','seven','rescue'])for(const role of ['coach','player','rookie'])for(let seed=0;seed<5;seed++){
 const g=newGame(mode,role,seed,false,0,true,true);
 go(g,3);bad(g,1);bad(g,10);round(g);
 for(let iter=0;iter<90;iter++){
  while(['story','news'].includes(g.screen))commit(g,0);
  const e=crisisNow(g);
  if(e){
   const choice=(seed+iter)%3;
   assert.ok(gameIncident(g));seen.add(e.type+'-'+choice);go(g,4+choice);bad(g,4);
   if(e.type===0&&g.career&&role==='coach'&&windowNow(g)&&choice===1){
    const n=e.n,offer=saleOffer(g,n);
    commit(g,[-2,2,n,offer.price]);assert.ok(g.career.sold[n]&&!g.pressure.requests[n]);contracts++;
   }
  }
  if(seed===0&&iter===2)round(g);
  if(g.career)commit(g,[-4]);else{
   commit(g,staffDraft(g));
   while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,g.current.scheme,1]:0);
  }
  const p=g.pressure;
  if(p.exit){
   assert.equal(role,'coach');assert.ok(p.warnings);assert.throws(()=>advance(g));bad(g,17);bad(g,4);round(g);
   const j=p.exit;
   for(let step=0;!j.finished&&step<40;step++){
    if(!j.team){
     const pick=[3,2,1,0].find(i=>jobOpen(j,i));
     if(pick===3)rehire++;
     go(g,10+pick);
    }else go(g,15+step%3);
    if(step===4){round(g);mid++}
   }
   assert.ok(j.finished);round(g);break;
  }
  if(iter===fixtures(g).length-1){
   if(p.changes)swaps++;
   if(p.review)breaks++;
   round(g);break;
  }
  advance(g);
 }
}
assert.equal(seen.size,12);assert.ok(mid&&swaps);
console.log({mid,swaps,rehire,contracts,breaks,branches:seen.size});
let managed=0,total=0;
for(let seed=0;seed<seeds;seed++){
 const g=newGame('seven','coach',seed,false,0,true,true);go(g,3);
 for(;;){
  while(g.screen==='story'||g.screen==='news')commit(g,0);
  const e=crisisNow(g);
  if(e)go(g,4+[1,2,0,0][e.type]);
  commit(g,roomAction(2,g.done.length%2?11:1));
  commit(g,staffDraft(g));
  while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,g.current.scheme,1]:0);
  if(g.pressure.exit||g.done.length===6)break;
  advance(g);
 }
 managed+=+!!g.pressure.exit;
 total+=g.pressure.target.pts;
}
console.log({managedExits:managed,seeds,avgLeaguePts:total/seeds});
for(const accept of [true,false]){
 const g=newGame('summer','coach',28);go(g,3);commit(g,[-4]);advance(g);
 const e=crisisNow(g);assert.equal(e.type,0);
 const n=e.n,before=saleOffer(g,n).price;
 if(accept){go(g,5);assert.ok(saleOffer(g,n).price<before)}
 commit(g,[-2,2,n,saleOffer(g,n).price]);
 assert.ok(g.career.sold[n]&&!g.pressure.requests[n]);bad(g,4);round(g);
}
