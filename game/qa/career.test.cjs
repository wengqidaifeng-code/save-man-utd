const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const source='season cards campaign squad debrief staff fixtures league office career season-effects engine transfer draws tournaments database deals'.split(' ').map(n=>fs.readFileSync(path.resolve(__dirname,'../src/'+n+'.js'),'utf8')).join('\n');
const {newGame,commit,replay,encode,decode,archive,advance,fixtures,leagueSnapshot,leagueRound,roundOf,scoreOf,matchDay,LEAGUE_GAMES,LEAGUE_NAMES,SEASON,windowNow,activeOffer,remainingPay,registered,ruledOut,careerBan,staffDraft,activeXI,changesError,eligible,playerSpell,unfinished,teamWeek}=new Function(source+`;return {newGame,commit,replay,encode,decode,archive,advance,fixtures,leagueSnapshot,leagueRound,roundOf,scoreOf,matchDay,LEAGUE_GAMES,LEAGUE_NAMES,SEASON,windowNow,activeOffer,remainingPay,registered,ruledOut,careerBan,staffDraft,activeXI,changesError,eligible,playerSpell,unfinished,teamWeek}`)();
const start=(s=3489,role='coach')=>newGame('summer',role,s,false,0,true,true,7);
const rejected=(g,cmd)=>{
 const snapshot=JSON.stringify(g);assert.throws(()=>commit(g,cmd));assert.equal(JSON.stringify(g),snapshot);
};
const roundtrip=g=>{
 const a=archive(g),wire=encode(a);
 assert.deepEqual(decode(wire),g);assert.deepEqual(replay(a),g);
 assert.throws(()=>decode(wire+'0'));return wire.length;
};
assert.equal(LEAGUE_GAMES.length,380);
assert.equal(new Set(LEAGUE_GAMES.map(m=>m[2]+m[3])).size,380);
for(const id of Object.keys(LEAGUE_NAMES)){
 assert.equal(LEAGUE_GAMES.filter(m=>m[2]===id).length,19);
 assert.equal(LEAGUE_GAMES.filter(m=>m[3]===id).length,19);
}
for(let r=1;r<=38;r++){
 const week=LEAGUE_GAMES.slice(10*(r-1),10*r);
 assert.equal(new Set(week.flatMap(x=>x.slice(2,4))).size,20);
 assert.ok(week.every(m=>m[0]===r&&m.length===(r<=15?6:4)));
}
{
 const g=start(),base=leagueSnapshot(g,15,true).team;
 assert.deepEqual([base.pts,base.rank,base.gd,base.gf,base.ga],[11,19,-13,19,32]);
 assert.equal(g.current.id,'P01');assert.equal(leagueRound(g),0);
 assert.equal(SEASON.P01.date,'08.22');assert.equal(SEASON.P38.date,'05.30');
 assert.equal(windowNow(g),'夏窗');assert.equal(remainingPay(g),210);
 assert.ok(!registered(g).includes(20));assert.ok(eligible(g,9).includes(30));
 assert.ok(!eligible(g,5).includes(20));
 rejected(g,[-2,1,20,175,0,5,2]);rejected(g,[-2,1,50,99,0,4,2]);
 rejected(g,[-2,0,50,141,0]);rejected(g,[-2,0,50,-1,0]);
 commit(g,[-2,0,50,5,0]);assert.equal(activeOffer(g,50).ask,32);
 commit(g,[-2,0,50,36,25]);assert.equal(g.career.fund,82000);
 rejected(g,[-2,1,50,230,0,4,2]);commit(g,[-2,1,50,60,0,4,0]);
 commit(g,[-2,1,50,95,1,4,1]);assert.equal(g.career.fund,54000);assert.equal(g.career.deferred,9000);
 assert.equal(remainingPay(g),115);assert.ok(!eligible(g,2).includes(50));
 rejected(g,[-2,0,50,40,0]);rejected(g,[-2,1,50,95,1,4,1]);
 commit(g,[-2,2,7,50]);assert.ok(activeOffer(g,7).ask>0);commit(g,[-2,2,7,29]);
 assert.ok(!registered(g).includes(7));assert.equal(g.career.fund,83000);assert.equal(remainingPay(g),287);
 commit(g,[-2,1,22,42,0,2,0]);assert.equal(g.career.contracts[22].end,2028);
 for(let i=0;i<3;i++)commit(g,[-2,0,53,1,0]);
 assert.ok(activeOffer(g,53).closed);rejected(g,[-2,0,53,20,0]);roundtrip(g);
 commit(g,[-4]);advance(g);assert.ok(eligible(g,5).includes(20)&&eligible(g,2).includes(50));roundtrip(g);
 commit(g,[-4]);advance(g);assert.equal(windowNow(g),'');rejected(g,[-2,0,51,55,0]);
 while(g.current.id!=='P09'){commit(g,[-4]);advance(g)}
 assert.ok(g.club.squad[30].med.left>70);assert.ok(!eligible(g,9).includes(30));
 const left=g.club.squad[30].med.left,fund=g.career.fund;
 commit(g,[-3,30,1]);rejected(g,[-3,30,1]);assert.equal(g.career.fund,fund-150);roundtrip(g);
 for(let i=0;i<2;i++){
  commit(g,[-4]);advance(g);
  const days=matchDay(g.current.id)-matchDay('P09');
  assert.equal(left-g.club.squad[30].med.left,days+Math.floor(days/4));
 }
 while(g.current.id!=='P19'){if(g.screen==='news')commit(g,0);commit(g,[-4]);advance(g)}
 assert.equal(windowNow(g),'冬窗');assert.ok(!g.club.squad[30].med);
 commit(g,[-2,0,53,20,0]);commit(g,[-2,1,53,60,0,4,1]);
 assert.ok(ruledOut(g,53,'U07'));assert.equal(ruledOut(g,53,'P20'),'');roundtrip(g);
 assert.equal(g.career.checkpoint.pts,leagueSnapshot(g,15).team.pts);
}
{
 const g=start(),p=g.club.squad[4],m={id:'P19',log:[]};
 const book=(comp,cards)=>careerBan(g,m,4,p,cards,comp);
 p.yellow.英超=4;book('英超',[{}]);assert.equal(p.ban.英超,1);
 book('欧冠',[]);assert.equal(p.ban.英超,1);book('英超',[]);assert.equal(p.ban.英超,0);
 book('英超',[{straight:'严重犯规'}]);assert.equal(p.red.domestic,3);
 book('欧冠',[]);assert.equal(p.red.domestic,3);book('联赛杯',[]);assert.equal(p.red.domestic,2);
 book('英超',[]);book('英超',[]);assert.equal(p.red.domestic,0);
 book('欧冠',[{},{second:true}]);assert.equal(p.red.europe,1);assert.equal(p.yellow.欧冠,0);
 book('欧冠',[]);p.yellow.欧冠=3;book('欧冠',[{}]);assert.equal(p.ban.欧冠,1);
 p.yellow.英超=9;m.id='P32';book('英超',[{}]);assert.equal(p.ban.英超,2);
}
let seasons=0,reds=0,direct=0,rivalReds=0,pts=0,titles=0,inj=0,wireMax=0;
const lengths=new Set();
for(const role of ['coach','player','rookie'])for(let i=0;i<48;i++){
 const g=start(i*812381,role);
 if(role!=='coach')rejected(g,[-2,0,50,60,0]);
 for(;;){
  if(g.screen==='news')commit(g,i%3);
  const id=g.current.id,r=leagueRound(g);
  assert.ok(teamWeek(g)>=0&&teamWeek(g)<43);
  if(i<3){
   const o=staffDraft(g);o[0]=2;o[1]=i;o[13]=g.done.length%6;
   commit(g,o);
   while(g.screen!=='result'){
    const m=g.current,xi=activeXI(m);
    if(g.screen==='touch'){
     const out=xi.indexOf(0);if(out>=0)assert.ok(changesError(g,[-1,0,1,out,1]));
     commit(g,[-1,2,2]);
    }else commit(g,i%2);
   }
  }else commit(g,[-4]);
  const m=g.current;
  assert.ok(m.subs<=5&&m.windows<=3&&m.ratings.every(x=>Number.isFinite(+x.rating)));
  assert.equal(activeXI(m).filter(Boolean).length,11-Object.keys(m.off).length);
  assert.equal(leagueRound(g),r+(roundOf(id)?1:0));
  for(const card of m.cards.filter(t=>t.straight||t.second)){
   reds++;direct+=Number(!!card.straight);
   assert.ok(playerSpell(m,card.n).mins<=card.minute);
   assert.ok(!activeXI(m).includes(card.n));
  }
  if(m.rivalOff)rivalReds++;
  inj+=m.log.filter(t=>t.includes('休息')).length;
  if(id==='P15')assert.equal(leagueSnapshot(g).team.p,15);
  if(id==='P38')break;
  advance(g);assert.ok(matchDay(g.current.id)>matchDay(id));
 }
 const a=leagueSnapshot(g);assert.equal(a.matches.length,380);
 assert.ok(a.rows.every(v=>v.p===38&&v.pts===v.w*3+v.d&&v.w+v.d+v.l===38));
 assert.equal(a.rows.reduce((s,v)=>s+v.gd,0),0);assert.ok(!unfinished(archive(g)));
 assert.equal(a.team.pts,gamesPoints(g));lengths.add(fixtures(g).length);
 if(i<4)wireMax=Math.max(wireMax,roundtrip(g));
 if(role==='coach'){pts+=a.team.pts;titles+=Number(a.team.rank===1)}
 seasons++;
}
function gamesPoints(g){return [...g.done,g.current].filter(m=>roundOf(m.id)).reduce((s,m)=>{const [a,b]=scoreOf(m);return s+(a>b?3:a===b?1:0)},0)}
assert.deepEqual([...lengths].sort(),[47,48,49]);assert.ok(direct&&reds>direct&&inj&&rivalReds&&wireMax<8192);
console.log({seasons,reds,direct,rivalReds,inj,wireMax,meanCoachPoints:pts/48,titles});
