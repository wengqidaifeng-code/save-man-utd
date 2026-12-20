function staffSettle(g,m){
 const s=g.staff,ps=g.club.squad,[a,b]=scoreOf(m),res=Math.sign(a-b),comp=compOf(m.id);
 const gap=g.career?nextGap(g):{P11:3,U05:3,P12:4,P13:3,P14:3,U06:5,P15:0}[m.id];
 const rows=[],goals=m.shots.filter(x=>x.side===0&&x.outcome==='进球');
 const endXI=activeXI(m);
 const inWindow=['P13','P14'].includes(m.id);
 if(inWindow&&g.role==='coach'){
  g.promise+=playerSpell(m,38).mins;
  if(m.id==='P14'){
   const kept=g.promise>=30;
   s.unity=bound(s.unity+(kept?8:-9));s.authority=bound(s.authority+(kept?5:-8));
   m.log.push(`青训约定 · ${g.promise}/30 分钟，${kept?'兑现，年轻队员愿意多补一步':'失约，下一场更衣室要一个解释'}`);
  }
 }
 if(flagged(m.mask,4)){
  const mins=playerSpell(m,8).mins,kept=mins<=70;
  const dismissed=m.cards.some(c=>c.n===8&&(c.second||c.straight));
  if(!dismissed){
   s.authority=bound(s.authority+(kept?7:-10));ps[8].mood=bound(ps[8].mood+(kept?6:-11));
  }
  m.log.push(`队长约定 · B 费踢了 ${mins} 分钟，${dismissed?'罚下，不作考核':kept?'按时交班':'超时，队长对轮换计划失去信心'}`);
 }
 const winBet=flagged(m.mask,7);
 s.board=bound(s.board+res*(comp==='英超'?8:4)+(winBet?(res<0?-10:6):0));
 if(winBet)m.log.push(res<0?'记者翻出赛前的不败承诺，高层额外扣 10 信任。':'赛前承诺兑现，高层额外增加 6 信任。');
 s.unity=bound(s.unity+res*3);s.authority=bound(s.authority+res*2);
 g.club.fans=bound(g.club.fans+res*8);
 if(m.plans.length>2&&res<0){s.authority=bound(s.authority-4);m.log.push('反复变阵仍失利，球员质疑场边指令。')}
 for(const n of g.career?registered(g):g.hero?roomRoster(g):numbers){
  const p=ps[n],{mins,drain,i}=playerSpell(m,n);
  const booked=m.cards.filter(x=>x.n===n);
  if(g.career)careerBan(g,m,n,p,booked,comp);
  else {
  if(p.ban[comp])p.ban[comp]--;
  if(p.injury)p.injury--;
  if(booked.length>1)p.ban[comp]=1;
  else if(booked.length){
   const y=++p.yellow[comp];
   if(comp==='英超'?y===5:y>=4&&y%2===0)p.ban[comp]=1;
  }
  if(p.ban[comp])m.log.push(`${SQUAD[n][0]} 下轮${comp}停赛。`);
  }
  const end=bound(p.energy-drain-(mins>60&&i>0?g.load*2:0));
  p.energy=bound(end+gap*(mins?10:13));
  p.streak=mins>=70?p.streak+1:0;
  if(g.career)careerMedicine(g,m,p,n,mins,end,gap);
  else if(mins>=60&&gap&&end<48&&i>0&&roll(m.seed,1201,n)<(.018+(48-end)*.003+Math.min(4,p.streak)*.008)){
   p.injury=1;m.log.push(`${SQUAD[n][0]} 终场体能 ${end}，赛后检查需休战下一场。`);
  }
  const scored=goals.filter(x=>x.scorer===n).length,assists=goals.filter(x=>x.provider===n).length;
  p.mins+=mins;p.goals+=scored;p.assists+=assists;
  p.mood=bound(p.mood+res*(mins?6:2)+(mins?1:-2)+scored*4+assists*2-booked.length*2);
  const rating=bound(6.3+res*.45+scored*1.25+assists*.75+(i<=5&&!b ? .65 : 0)+roll(m.seed,960,n)*1.4-.7+p.form*.16-booked.length**2*.35,3,10);
  p.form=bound(mins?p.form+(rating>=7?1:rating<6?-1:0):p.form-Math.sign(p.form),-2,2);
  if(mins)rows.push({n,mins,goals:scored,assists,end,rating:rating.toFixed(1)});
 }
 for(const [i,j] of [[2,3],[5,6],[4,8],[7,9],[1,10]]){
  if(endXI[i]&&endXI[j]&&[i,j].every(k=>playerSpell(m,endXI[k]).mins>=45))linkUp(s,endXI[i],endXI[j]);
 }
 s.familiar[m.scheme]=bound(s.familiar[m.scheme]+1,0,6);
 m.ratings=rows.sort((a,b)=>b.rating-a.rating);
 m.terrace=m.cards.some(c=>c.second||c.straight)?'首发十一人，收工时怎么还得重新点名？':goals.some(x=>x.scorer===5)?'马奎尔的工牌上写着中卫，考勤机却装在对面禁区。':res<0&&winBet?'发布会先拿了一分，比赛结束又退回去了。':res>0&&m.id==='P14'?'车晚了，三分没晚。':res>0?'积分榜今天可以截图，不用裁掉下面几行了。':res===0?'计算器还有电，接着算。':m.press===2?'前场在抢球，后场在跑折返。':'下一场发布会，争取先扳一个。';
 if(s.press)settlePress(g,m);
 if(s.room)settleRoom(g,m);
 if(g.hero)personalSettle(g,m);
 m.final=[s.board,s.unity,s.authority,g.club.fans];
 if(g.career){
  s.debrief=m.log.filter(l=>/约定|红牌|休息|获准|康复计划|承诺|复审/.test(l)).join(' ');
  return;
 }
 const earned=table(g).earned+(comp==='英超'?points([a,b]):0),target=g.mode==='seven'?6:4;
 s.audit=earned>=target?'联赛目标已完成。':s.board<30?'收到书面警告，合同待复审。':m.id==='P15'?'未达积分目标，董事会要求提交整改计划。':`还差 ${target-earned} 分，董事会继续观察。`;
 s.debrief=m.log.filter(l=>/约定|轮.*停赛|休战|记者|承诺兑现/.test(l)).join(' ');
}
function staffCommit(g,cmd){
 if(g.pressure?.exit)throw Error('曼联任期已经结束');
 if(Array.isArray(cmd)&&cmd[0]===-1&&cmd[1]===59)proCommand(g,cmd);
 else if(Array.isArray(cmd)&&cmd[0]===-1&&cmd[1]===60){
  if(cmd.length===3&&cmd[2]>=50)pathPrepare(g,cmd[2]-50);
  else pathInit(g,cmd);
 }
 else if(Array.isArray(cmd)&&cmd[0]===-1&&cmd[1]===61)pressureCommand(g,cmd);
 else if(Array.isArray(cmd)&&cmd[0]===-1&&cmd[1]===62)roomCommit(g,cmd);
 else if(Array.isArray(cmd)&&cmd[0]===-1&&cmd[1]===63)respondPress(g,cmd);
 else if(g.career&&Array.isArray(cmd)&&cmd[0]<=-2)careerCommand(g,cmd);
 else if(g.screen==='camp'){
  const err=planError(g,cmd);if(err)throw Error(err);
  weekly(g,cmd);clubDecision(g,cmd.slice(0,13));
 }else if(Array.isArray(cmd))doChanges(g,cmd);
 else {
  if(!Number.isInteger(cmd)||cmd<0||cmd>(g.screen==='news'?2:1))throw Error('非法选项');
  basicCommit(g,cmd);
 }
 g.staff.moves.push(Array.isArray(cmd)?cmd.slice():cmd);
}
function restoreStaff(a){
 if(!isSeries(a)||a.def||a.training||!Array.isArray(a.moves)||a.moves.length>180)throw Error('无法恢复教练记录');
 const g=newGame(a.mode,a.role,a.seed,false,0,true,true);
 for(const cmd of a.moves){
  if(g.pressure?.exit&&legacyJob(g,cmd))continue;
  if(g.screen==='result'&&!(cmd[0]===-1&&cmd[1]===62&&cmd[2]===5))advance(g);
  commit(g,g.hero?.origin>=0&&cmd.length===17?cmd.map((v,i)=>i>=2&&i<13&&v===46?g.hero.n:v):cmd);
 }
 if(g.screen==='result'&&a.screen!=='result')advance(g);
 if(g.screen!==a.screen)throw Error('进度不一致');
 return g;
}
// 数字命令、备战单和暂停调整各有独立前缀。只从白名单输入重建。
const WIRE='0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz-_';
const STAFF_SCREENS=['camp','news','touch','story','match','result'];
function wireCRC(s){
 let v=191;for(const ch of s)v=(v*31+ch.charCodeAt(0))%4093;
 return WIRE[v>>6]+WIRE[v%64];
}
function encodeStaff(a){
 const h=[a.mode==='seven'?1:0,identities.indexOf(a.role),STAFF_SCREENS.indexOf(a.screen)];
 for(let i=0;i<6;i++)h.push(Math.floor(a.seed/64**i)%64);
 for(const c of a.moves){
  if(!Array.isArray(c))h.push(c);
  else if(c[0]===-1)h.push(c.length+2,...c.slice(1));
  else h.push(4,...c.slice(0,14).map((v,i)=>i>=2&&i<13&&v>=600?46:v),c[14]>>6,c[14]&63,c[15]*2+c[16]);
 }
 const raw='M6.'+h.map(v=>WIRE[v]).join('');
 return raw+wireCRC(raw);
}
function decodeStaff(code){
 if(!/^M6\.[A-Za-z0-9_-]{11,1050}$/.test(code)||wireCRC(code.slice(0,-2))!==code.slice(-2))throw Error('校验失败');
 const [mode,role,screen,...rest]=[...code.slice(3,-2)].map(c=>WIRE.indexOf(c));
 if(mode>1||role>2||screen>=STAFF_SCREENS.length)throw Error();
 const seed=rest.splice(0,6).reduceRight((a,v)=>64*a+v,0),moves=[];
 while(rest.length){
  const k=rest.shift();
  if(k<3)moves.push(k);
  else if(k===4&&rest.length>=17){
   const order=rest.splice(0,14);const mask=rest.shift()*64+rest.shift(),duo=rest.shift();order.push(mask,duo>>1,duo&1);moves.push(order);
  }else if(k>=5&&k<=17&&k%2&&rest.length>=k-3)moves.push([-1,...rest.splice(0,k-3)]);
  else throw Error('不完整记录');
 }
 return replay({mode:mode?'seven':'rescue',role:identities[role],screen:STAFF_SCREENS[screen],version:VERSION,pack:PACK,seed,log:[],training:false,def:0,moves});
}
