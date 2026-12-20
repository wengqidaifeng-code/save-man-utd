const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src='season cards campaign squad debrief staff fixtures league office career draws tournaments database deals chronicle room pressure dugout player-path pro pro-stories media season-effects engine transfer'.split(' ').map(f=>fs.readFileSync(path.resolve(__dirname,'../src/'+f+'.js'),'utf8')).join('\n');
const {newGame,commit,advance,staffDraft,decode,encode,archive,pressureMove,pathCommand,numbers,fixtures,unitedVerdict,planError,SQUAD,canNegotiate,shirt,proMove,proScene,proLessonError,proOverall,proPower,remainingPay}=new Function(src+';return {newGame,commit,advance,staffDraft,decode,encode,archive,pressureMove,pathCommand,numbers,fixtures,unitedVerdict,planError,SQUAD,canNegotiate,shirt,proMove,proScene,proLessonError,proOverall,proPower,remainingPay}')();
let matches=0,starts=0,bench=0,absent=0;
let raises=0,chapters=0,bonuses=0;
function test(mode,role,code){
 const g=newGame(mode,role,code+2,false,0,true,true);
 commit(g,pressureMove(0));
 commit(g,pathCommand(code,role==='rookie'?'小红魔X':''));
 const original=JSON.stringify(SQUAD);
 commit(g,proMove(0));const h=g.hero,p=h.pro,base=proOverall(h);
 const doIt=(k,n)=>commit(g,proMove(k,n));
 const fail=(k,n)=>{const prev=JSON.stringify(g);assert.throws(()=>doIt(k,n));assert.equal(JSON.stringify(g),prev)};
 for(let i=0;i<80;i++){
  try{
   while(['story','news'].includes(g.screen))commit(g,0);
   if(!i){fail(26);fail(0);fail(10,h.n);fail(11,62);doIt(20+code%3);fail(20)}
   if(!p.contract.signed&&!(p.wait>i)&&!(code===20&&role==='player'&&g.current.id==='P01')){
    if(!p.offer)doIt(23+code%3);
    if(!i&&code%4===0)commit(g,[-1,59,27,code%8?1:25,p.offer.end-2026]);
    if(p.offer){
     doIt(26);fail(26);
     if(g.career){assert.equal(g.career.contracts[h.n].wage,p.contract.wage);assert.ok(remainingPay(g)>=0)}
    }
   }
   const skill=1+code%6;
   doIt(proLessonError(g,skill)?7:skill);fail(8);
   if(i%3===1)doIt(11,p.partner);else doIt(14);
   fail(14);
   if(proScene(g)){doIt(30+(code+i)%2);fail(31)}
   if(!i)assert.deepEqual(decode(encode(archive(g))),g);
   commit(g,pathCommand(canNegotiate(g)&&i%4===0?53:50+(i+code)%3));
   if(role==='rookie')assert.equal(shirt(g,g.hero.n),46);
   assert.throws(()=>commit(g,pathCommand(50)));
   const d=staffDraft(g);
   assert.equal(planError(g,d),'');
   commit(g,d);
   commit(g,i%2);commit(g,(i+1)%2);
   assert.equal(g.screen,'result');
   const v=g.current.personal;
   assert.ok(v.pay.gross>=0&&v.pay.fee>=0);assert.equal(v.pay.gross,v.pay.salary+v.pay.bonus*1000);if(code===20&&mode==='summer'&&!i)assert.equal(v.pay.gross,0);
   if(v.absent)assert.equal(v.pay.bonus,0);
   assert.ok(p.gain.every(x=>x>=0&&x<=5));
   matches++;starts+=+v.start;bench+=+(!v.start&&v.mins>0);
   if(v.absent){absent++;assert.equal(v.mins,0);assert.equal(v.grade,null);assert.ok(v.tasks.every(x=>!x.active))}
   assert.equal(v.tasks.length,2);
   assert.ok(v.grade===null||v.grade>=0&&v.grade<=100);
   if(i===0||i===fixtures(g).length-1)assert.deepEqual(decode(encode(archive(g))),g);
   if(i===fixtures(g).length-1)break;
   advance(g);
  }catch(e){console.error(mode,role,code,g.current.id,SQUAD[g.hero.n][0],e.message.slice(0,250));throw e}
 }
 assert.equal(JSON.stringify(SQUAD),original);assert.ok(p.contract.signed);
 assert.ok(proOverall(h)>=base);raises+=p.gain.reduce((x,y)=>x+y,0);chapters+=p.history.length;bonuses+=p.bonus;
 assert.ok(unitedVerdict(g).award[0]);
}
for(const n of numbers)test('seven','player',n);
for(let i=0;i<24;i++)test('seven','rookie',i);
test('rescue','rookie',2);test('summer','rookie',14);test('summer','player',20);
assert.ok(starts&&bench&&absent);
assert.ok(raises>30&&chapters>60&&bonuses>0);console.log({matches,starts,bench,absent,raises,chapters,bonuses});
// Exercise a contract signed between two matches, including the old salary through the preceding day.
function ready(){
 const g=newGame('seven','player',511,false,0,true,true);
 commit(g,pressureMove(0));commit(g,pathCommand(8));commit(g,proMove(0));
 while(['story','news'].includes(g.screen))commit(g,0);
 return g;
}
function whistle(g){
 commit(g,staffDraft(g));commit(g,0);commit(g,1);
}
{
 const g=ready(),d=g.hero.pro,C=k=>commit(g,proMove(k)),initial=d.contract.wage;
 C(1);C(12);C(30);
 const xi=staffDraft(g).slice(2,13);
 const before=proPower(g,g.current,32,xi,0,0);
 d.gain[2]=1;
 assert.ok(proPower(g,g.current,32,xi,0,0)[0]>before[0]);
 assert.deepEqual(proPower(g,g.current,32,xi.filter(n=>n!==8),0,0),[0,0]);d.gain[2]=0;
 whistle(g);advance(g);C(21);C(23);
 const saved=JSON.stringify(g);
 for(const invalid of [[-1,59,27,40,5],[-1,59,27,1,22],[-1,59,27,1,0],[-1,59,27]])assert.throws(()=>commit(g,invalid));
 assert.equal(JSON.stringify(g),saved);
 commit(g,[-1,59,27,1,5]);assert.ok(d.offer.counter);
 C(26);whistle(g);
 const v=g.current.personal.pay;
 assert.equal(v.salary,Math.round((initial*(v.days-1)+d.contract.wage)*1000/7));
 assert.equal(v.fee,Math.round((Math.round(d.contract.wage*1000/7)+v.bonus*1000)*.05));
 assert.deepEqual(decode(encode(archive(g))),g);
}
{
 const g=ready(),C=k=>commit(g,proMove(k));
 C(20);C(24);whistle(g);advance(g);whistle(g);
 assert.equal(g.hero.pro.offer,undefined);
 assert.equal(g.hero.pro.contract.signed,undefined);
 assert.deepEqual(decode(encode(archive(g))),g);
}
{
 const g=newGame('seven','rookie',8,false,0,true,true);
 commit(g,pressureMove(1));commit(g,pathCommand(12,'小云'));commit(g,1);whistle(g);advance(g);
 const old=decode(encode(archive(g)));
 assert.ok(!old.hero.pro);commit(old,proMove(0));
 assert.equal(old.hero.name,'小云');assert.deepEqual(decode(encode(archive(old))),old);
}
