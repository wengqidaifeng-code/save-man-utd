const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const code='season cards campaign squad debrief staff fixtures league office career draws tournaments database deals season-effects engine transfer'.split(' ').map(k=>fs.readFileSync(path.resolve(__dirname,'../src/'+k+'.js'),'utf8')).join('\n');
const {newGame,commit,advance,decode,encode,replay,archive,fixtures,SEASON,EURO_GAMES,EURO_TEAMS,FA_DRAW,SCOUT,MARKET_DATA,OWN_WAGES,OWN_VALUE,numbers,leagueSnapshot,euroTable,remainingPay,activeOffer,registered,loanQuote,shirt,eligible,ruledOut,agentFee,careerBan,matchDay,roundOf,playerSpell,scoreOf,unfinished,staffDraft,knockoutRoute,initClub,gameMoney,clubQuote}=new Function(code+';return {newGame,commit,advance,decode,encode,replay,archive,fixtures,SEASON,EURO_GAMES,EURO_TEAMS,FA_DRAW,SCOUT,MARKET_DATA,OWN_WAGES,OWN_VALUE,numbers,leagueSnapshot,euroTable,remainingPay,activeOffer,registered,loanQuote,shirt,eligible,ruledOut,agentFee,careerBan,matchDay,roundOf,playerSpell,scoreOf,unfinished,staffDraft,knockoutRoute,initClub,gameMoney,clubQuote}')();
const start=(seed=11,role='coach')=>newGame('summer',role,seed);
const bad=(g,cmd)=>{
 const before=JSON.stringify(g);
 assert.throws(()=>commit(g,cmd));
 assert.equal(JSON.stringify(g),before);
};
function roundtrip(g){
 const a=archive(g),wire=encode(a);
 assert.match(wire,/^L8\./);assert.ok(wire.length<8192);
 assert.deepEqual(replay(a),g);assert.deepEqual(decode(wire),g);
 assert.throws(()=>decode(wire+'1'));return wire.length;
}
assert.equal(EURO_GAMES.length,144);assert.equal(EURO_TEAMS.length,36);
for(let n=0;n<36;n++){
 assert.equal(EURO_GAMES.filter(v=>v[0]===n).length,4);assert.equal(EURO_GAMES.filter(v=>v[1]===n).length,4);
}
for(let r=0;r<8;r++)assert.equal(new Set(EURO_GAMES.slice(r*18,r*18+18).flatMap(v=>v.slice(0,2))).size,36);
assert.equal(new Set(FA_DRAW).size,64);
assert.equal(MARKET_DATA.length,258);assert.equal(new Set(MARKET_DATA.map(v=>v.club)).size,34);
for(const key of ['id','sourceValue','en'])assert.equal(new Set(MARKET_DATA.map(v=>v[key])).size,258);
assert.equal(numbers.length,30);
for(const n of numbers)assert.ok(OWN_VALUE[n]>0&&OWN_WAGES[n]>0);
let loanCount=0;
for(const d of MARKET_DATA){
 assert.ok(d.value>0&&d.wage>0&&d.vc==='EUR'&&['EUR','GBP'].includes(d.wc));
 assert.match(d.sourceValue,/^https:\/\/www\.fotmob\.com\/players\//);
 assert.match(d.sourceWage,/^https:\/\/(www\.priceofsport\.com|fbref\.com)\//);
 assert.ok(!/[<>"]/.test(JSON.stringify([d.en,d.club,d.name]).replaceAll('"','')));
 assert.equal(SCOUT[d.id].en,d.en);
 assert.ok(clubQuote(start(),d.id).ask>0);
 if(d.contract>2027&&2026-d.born<=23&&d.value<=35)loanCount++;
}
function auto(g){if(g.screen==='news')commit(g,1);commit(g,[-4])}
function until(g,target){while(g.current.id!==target){auto(g);advance(g)}}
{
 const g=start();
 assert.equal(g.career.calendar.length,48);
 assert.equal(remainingPay(g),210);assert.equal(g.career.contracts[8].wage,320);
 assert.ok(!registered(g).includes(20));assert.ok(!g.career.contracts[50]);
 bad(g,[-2,0,50,5,0,0]);bad(g,[-2,0,230,5,-1,0]);bad(g,[-2,1,230,30,0,4,1]);
 bad(start(1,'player'),[-2,3,230]);
 commit(g,[-2,3,230]);commit(g,[-2,4,1]);assert.equal(remainingPay(g),310);assert.equal(g.career.fund,76800);
 commit(g,[-2,4,0]);assert.equal(remainingPay(g),210);assert.equal(g.career.fund,82000);
 commit(g,[-2,0,230,1,0,0]);assert.equal(activeOffer(g,230).round,1);
 commit(g,[-2,0,230,26,25,2]);assert.equal(g.career.fund,82000);
 bad(g,[-2,1,230,750,0,4,1]);commit(g,[-2,1,230,5,0,4,0]);
 commit(g,[-2,1,230,30,1,4,1]);
 assert.equal(g.career.fund,82000-19500-2000-1000-agentFee(30,4));assert.equal(g.career.escrow,2000);assert.equal(g.career.deferred,6500);
 assert.equal(remainingPay(g),180);assert.equal(g.career.watch.length,0);
 assert.ok(!eligible(g,0).includes(230));assert.ok(shirt(g,230)<100);
 commit(g,[-2,6,169,1000,75,1]);commit(g,[-2,6,222,1000,75,1]);
 bad(g,[-2,6,134,3000,75,1]);bad(g,[-2,6,199,1000,75,0]);
 const back=fixtures(g).find(id=>SEASON[id].opp==='赫尔城'&&id!=='P01');
 assert.match(ruledOut(g,169,back),/回避/);
 commit(g,[-2,2,7,80]);assert.ok(activeOffer(g,7).round);
 commit(g,[-2,2,7,15]);assert.ok(!registered(g).includes(7));bad(g,[-2,2,7,15]);
 roundtrip(g);auto(g);advance(g);assert.ok(eligible(g,0).includes(230));
 const cash=g.career.fund;
 for(let i=0;i<15&&g.career.escrow;i++){
  const o=staffDraft(g);if(eligible(g,0).includes(230))o[2]=230;
  commit(g,o);while(g.screen!=='result')commit(g,g.screen==='touch'?[-1,1,1]:0);
  advance(g);
 }
 assert.equal(g.career.bonusPaid,2000);assert.equal(g.career.escrow,0);assert.equal(g.career.fund,cash);roundtrip(g);
}
{
 const g=start(212);
 until(g,'P19');
 for(const n of [170,222,284,347]){
  commit(g,[-2,0,n,18,0,0]);commit(g,[-2,1,n,48,0,4,2]);
  assert.equal(g.career.contracts[n].end,2030);
 }
 bad(g,[-2,5,347]);commit(g,[-2,5,170]);commit(g,[-2,5,347]);
 assert.ok(ruledOut(g,347,'U08'));assert.ok(!g.career.contracts[170].registered);roundtrip(g);
 until(g,'P24');bad(g,[-2,5,347]);bad(g,[-2,0,230,25,0,0]);
 const eu=fixtures(g).find(id=>id.startsWith('UX'));
 if(eu){assert.match(ruledOut(g,170,eu),/未报名/);assert.equal(ruledOut(g,347,eu),'')}
}
let seasons=0,extra=0,pens=0,aggregates=0,longest=0;
const stageCount={},paths=new Set(),titles=new Set(),moves=new Set();
for(const role of ['coach','player','rookie'])for(let i=0;i<80;i++){
 const g=start(i*4451,role);
 for(;;){
  const id=g.current.id,s=SEASON[id],before=g.done.length;
  auto(g);const m=g.current;
  if(id==='U08'){
   const {team,rows}=euroTable(g);assert.equal(team.p,8);assert.equal(team.pts,g.career.eu);
   assert.ok(rows.every(r=>r.p===8&&r.pts===r.w*3+r.d));
   assert.equal(rows.reduce((sum,v)=>sum+v.gd,0),0);
   const next=fixtures(g).find(k=>k.startsWith('UX'));
   const stage=team.rank<=8?1:team.rank<=24?0:-1;
   paths.add(stage);assert.equal(next?SEASON[next].stage:-1,stage);
  }
  if(s.moved)moves.add(s.moved);
  if(s.roundName){
   stageCount[id[0]+s.stage]=(stageCount[id[0]+s.stage]||0)+1;
   if(id.startsWith('FX0'))assert.equal(s.opp,'切尔西');
   if(s.leg===1){assert.ok(!m.extra&&!m.pens);assert.ok(fixtures(g).slice(before+1).some(k=>SEASON[k].opp===s.opp&&SEASON[k].leg===2))}
   if(s.leg===2){
    aggregates++;const first=g.done.find(t=>SEASON[t.id].leg===1&&SEASON[t.id].stage===s.stage&&t.id[0]===id[0]);
    assert.equal(SEASON[first.id].home,!s.home);
    assert.deepEqual(m.aggregate,scoreOf(first).map((a,j)=>a+scoreOf(m)[j]));
   }
   if(m.extra){extra++;assert.equal(m.minute,120);assert.ok(m.ratings.some(r=>r.mins>90))}
   if(m.pens){pens++;assert.ok(m.extra);assert.equal(m.aggregate[0],m.aggregate[1])}
  }
  if(before===fixtures(g).length-1)break;
  advance(g);assert.ok(matchDay(g.current.id)>matchDay(id));
 }
 const all=fixtures(g);
 assert.equal(new Set(all).size,all.length);assert.equal(g.done.length+1,all.length);
 assert.deepEqual(all.map(roundOf).filter(Boolean),Array.from({length:38},(_,i)=>i+1));
 assert.equal(leagueSnapshot(g).matches.length,380);assert.ok(!unfinished(archive(g)));
 for(const t of g.career.titles)titles.add(t);
 if(i<2||g.current.id.startsWith('UX4')&&role==='coach')roundtrip(g);
 longest=Math.max(longest,all.length);seasons++;
}
assert.equal(paths.size,3);assert.equal(titles.size,3);assert.equal(moves.size,3);assert.equal(Object.keys(stageCount).length,13);
assert.ok(extra&&pens&&aggregates);
console.log({seasons,extra,pens,aggregates,longest,loanCount,titles:[...titles],stages:Object.keys(stageCount).sort()});
