const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const src='season cards campaign squad debrief staff fixtures league office career draws tournaments database deals chronicle room pressure dugout player-path media season-effects engine transfer'.split(' ').map(f=>fs.readFileSync(path.resolve(__dirname,'../src/'+f+'.js'),'utf8')).join('\n');
const {newGame,commit,advance,staffDraft,decode,encode,archive,pressureMove,pathCommand,numbers,fixtures,unitedVerdict,planError,SQUAD,canNegotiate,shirt}=new Function(src+';return {newGame,commit,advance,staffDraft,decode,encode,archive,pressureMove,pathCommand,numbers,fixtures,unitedVerdict,planError,SQUAD,canNegotiate,shirt}')();
let matches=0,starts=0,bench=0,absent=0;
function test(mode,role,code){
 const g=newGame(mode,role,code+2,false,0,true,true);
 commit(g,pressureMove(0));
 commit(g,pathCommand(code,role==='rookie'?'小红魔X':''));
 for(let i=0;i<80;i++){
  try{
   while(['story','news'].includes(g.screen))commit(g,0);
   commit(g,pathCommand(canNegotiate(g)&&i%4===0?53:50+(i+code)%3));
   if(role==='rookie')assert.equal(shirt(g,g.hero.n),46);
   assert.throws(()=>commit(g,pathCommand(50)));
   const d=staffDraft(g);
   assert.equal(planError(g,d),'');
   commit(g,d);
   commit(g,i%2);commit(g,(i+1)%2);
   assert.equal(g.screen,'result');
   const v=g.current.personal;
   matches++;starts+=+v.start;bench+=+(!v.start&&v.mins>0);
   if(v.absent){absent++;assert.equal(v.mins,0);assert.equal(v.grade,null);assert.ok(v.tasks.every(x=>!x.active))}
   assert.equal(v.tasks.length,2);
   assert.ok(v.grade===null||v.grade>=0&&v.grade<=100);
   if(i===0||i===fixtures(g).length-1)assert.deepEqual(decode(encode(archive(g))),g);
   if(i===fixtures(g).length-1)break;
   advance(g);
  }catch(e){console.error(mode,role,code,g.current.id,SQUAD[g.hero.n][0],e.message.slice(0,250));throw e}
 }
 assert.ok(unitedVerdict(g).award[0]);
}
for(const n of numbers)test('seven','player',n);
for(let i=0;i<24;i++)test('seven','rookie',i);
test('rescue','rookie',2);test('summer','rookie',14);test('summer','player',20);
assert.ok(starts&&bench&&absent);
console.log({matches,starts,bench,absent});
