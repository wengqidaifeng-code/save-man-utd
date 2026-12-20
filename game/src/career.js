// 先用熟悉的位置排阵。伤停使某一条线无人可用时，允许其他外场队员应急。
function careerPool(g,i){
 const opts=staffSlots[i].slice();
 if(i===9)opts.push(30);
 for(const n of registered(g))if(RECRUITS[n]?.[1].includes(i))opts.push(n);
 const can=opts.filter(n=>!ruledOut(g,n));
 if(can.length>=(i===0?1:2))return can;
 return [...new Set([...can,...registered(g).filter(n=>!ruledOut(g,n)&&SQUAD[n][1]!=='GK')])];
}
function assistGame(g){
 const start=g.staff.moves.length;
 const o=staffDraft(g);
 if(g.role==='coach'){
  o.splice(2,11,...autoXI(g,false));
  o[13]=RIVALS[g.current.id][2];
 }
 staffCommit(g,o);
 const m=g.current;
 while(g.screen!=='result'){
  const [us,them]=scoreOf(m);
  if(g.screen==='touch'){
   const cmd=[-1,m.scheme,us>them?0:1],available=activeXI(m);
   const tired=available.map((n,i)=>[i,n]).filter(([i,n])=>i&&n).sort(([,a],[,b])=>{
    const priority=n=>g.club.squad[n].energy-g.club.squad[n].risk*14-(m.cards.some(c=>c.n===n)?15:0);
    return priority(a)-priority(b);
   });
   const used=new Set();
   for(const [i] of tired){
    if(m.subs===5)break;
    const sub=reservePool(g,i).filter(n=>!used.has(n)).sort((a,b)=>overall(b)-overall(a))[0];
    if(sub){cmd.push(i,sub);used.add(sub)}
    if(used.size>=Math.min(3,5-m.subs))break;
   }
   staffCommit(g,cmd);
  }else if(g.screen==='match')staffCommit(g,us<them?1:0);
  else throw Error('无法委托');
 }
 g.staff.moves.length=start;
 m.log.push('本场由助教带队，采用教练组推荐首发。');
}
function careerCommand(g,cmd){
 if(g.screen!=='camp'||!cmd.every(Number.isInteger))throw Error('仅在备战日开放');
 if(cmd[0]===-2)return modern(g)?negotiate(g,cmd):bargain(g,cmd);
 if(cmd[0]===-3)return rehab(g,cmd);
 if(cmd[0]===-4&&cmd.length===1)return assistGame(g);
 throw Error('无效事务');
}
function restoreCareer(a){
 if(a.def||a.training||!Array.isArray(a.moves)||a.moves.length>(a.edition===8?1500:1100))throw Error('赛季存档无效');
 if(a.edition!==undefined&&a.edition!==8)throw Error('未知赛季版本');
 const run=newGame('summer',a.role,a.seed,false,0,true,true,a.edition||7);
 for(const cmd of a.moves){
  if(run.pressure?.exit&&legacyJob(run,cmd))continue;
  if(run.screen==='result'&&!(cmd[0]===-1&&cmd[1]===62&&cmd[2]===5))advance(run);
  commit(run,cmd);
 }
 if(run.screen==='result'&&a.screen!=='result')advance(run);
 if(run.screen!==a.screen)throw Error('赛程进度不一致');
 return run;
}
// 只传输选择和可验证的数值。所有球员、余额及赛果通过同一引擎重放。
function encodeCareer(a){
 let body=a.edition===8?'L8.':'L7.';
 function write(n){
  if(!Number.isSafeInteger(n)||n<0)throw Error('无效存档');
  while(n>=32){body+=WIRE[32+n%32];n=Math.floor(n/32)}
  body+=WIRE[n];
 }
 write(a.seed);write(identities.indexOf(a.role));write(STAFF_SCREENS.indexOf(a.screen));
 for(const c of a.moves){
  if(!Array.isArray(c)){write(c);continue}
  write(3+c.length);c.forEach((v,i)=>write(i?v:v+4));
 }
 return body+wireCRC(body);
}
function decodeCareer(str){
 if(!/^L[78]\.[\w-]{5,16381}$/.test(str)||wireCRC(str.slice(0,-2))!==str.slice(-2))throw Error('校验失败');
 let i=3;
 const read=()=>{
  let v=0;
  for(let p=0;p<=6&&i<str.length-2;p++){
   const n=WIRE.indexOf(str[i++]);
   v+=(n%32)*32**p;
   if(n<32)return v;
  }
  throw Error('存档不完整');
 };
 const seed=read(),role=identities[read()],screen=STAFF_SCREENS[read()],moves=[];
 while(i<str.length-2){
  const k=read();
  if(k===3||k>20)throw Error('记录异常');
  moves.push(k<3?k:Array.from({length:k-3},(_,j)=>read()-(j?0:4)));
 }
 return replay({mode:'summer',...(str[1]==='8'?{edition:8}:{}),seed,role,screen,moves,log:[],training:false,def:0,version:VERSION,pack:PACK});
}
