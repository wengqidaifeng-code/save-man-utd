// 每条记录只存选择。关系、报价、投票和承诺都从比赛顺序重算。
const CIRCLES=['带队骨干','青训梯队','新援小组','轮换阵容'];
const TRAITS=['看重担当','争取机会','需要鼓励','讲究公平'];
const REPS=['北岸体育','桥街经纪','红砖体育','十一人事务所'];
const CHAIRS=['足球运营','财务与股东','俱乐部管理层'];
const MOTIONS=['成绩优先','保护工资空间','青训通道'];
const JOBS=['对手分析','防线协同','门将专项','负荷管理'];
const ACADEMY=[31,37,38,39,41,45];
const roomRoster=g=>g.career?registered(g):g.hero?.origin>=0?[...numbers,g.hero.n]:numbers;
const circleOf=n=>[8,5,6,22,23].includes(n)?0:ACADEMY.includes(n)?1:n>=50||[17,18,20].includes(n)?2:3;
const traitOf=n=>[8,5,6].includes(n)?0:ACADEMY.includes(n)?1:(n*7+Math.floor(n/4))%4;
const repOf=n=>(n*3+Math.floor(n/5))%4;
const blankRoom=()=>({groups:[50,50,50,50],agents:[50,50,50,50],seats:[52,49,51],trust:{},work:[0,0,0,0],cred:50,days:{},pledges:[]});
const roomOf=g=>g.staff.room||blankRoom();
const today=g=>g.staff.room?.days[g.done.length]||{};
const repDelta=(g,n)=>Math.round((50-(g.staff.room?.agents[repOf(n)]??50))/5);
const youthMinutes=m=>m.ratings.reduce((a,r)=>a+(ACADEMY.includes(r.n)?r.mins:0),0);
const roomAction=(type,value)=>[-1,62,type,Math.floor(value/64),value%64];
function roomChange(obj,k,d){const v=obj[k];obj[k]=bound(v+d);return obj[k]-v}
function roomNote(g,line){
 const r=roomOf(g),day=r.days[g.done.length]??={id:g.current.id};
 (day.notes??=[]).push(line);
}
function roomPolicy(g,k){
 const r=roomOf(g),s=g.staff;
 const base=[[12,-9,0],[-7,14,-1],[0,-6,12]][k];
 return base.map((v,i)=>{
  const who=[s.authority,s.board,g.club.fans][i];
  const result=g.done.at(-1),form=result?Math.sign(scoreOf(result)[0]-scoreOf(result)[1]):0;
  const weight=Math.round(r.seats[i]+v+(who-50)*.3+(i===0?form*5:i===2?(r.cred-50)*.2:0));
  return {weight:bound(weight),yes:weight>=50};
 });
}
function roomTalk(g,n,k){
 const r=roomOf(g),p=g.club.squad[n],group=circleOf(n),type=traitOf(n);
 const d=today(g);
 r.trust[n]??=50;
 const fit=type===k;
 const change=roomChange(p,'mood',fit?7:type===2&&k===0?-5:1);
 roomChange(r.trust,n,fit?6:-1);
 roomChange(r.groups,group,fit?3:1);
 const ask=['首发带队','出场至少 30 分钟','不超过 70 分钟','与同组队友都获得出场'][k];
 d.talk={n,k,ask};
 roomNote(g,`${SQUAD[n][0]} · ${fit?'谈到心坎上了':'还要看行动'}，士气 ${signedRoom(change)}。约定${ask}。`);
}
const signedRoom=x=>x>0?'+'+x:String(x);
function roomAgent(g,n,k){
 const r=roomOf(g),i=repOf(n),d=today(g);
 d.agent={n,k};
 roomChange(r.agents,i,[4,9,-5][k]);
 if(k===1)roomChange(g.staff,'board',-3);
 if(k===2)roomChange(g.staff,'board',3);
 roomNote(g,`${REPS[i]} · ${['沟通轮换','优先安排谈判','坚持薪资红线'][k]}，旗下球员周薪要价修正 ${signedRoom(repDelta(g,n))}%。`);
}
function roomDeal(g,n,ok){
 const r=g.staff.room;
 if(!r)return;
 roomChange(r.agents,repOf(n),ok?4:-4);
 roomNote(g,`${SQUAD[n][0]} · 合同${ok?'谈妥':'遭还价'}，${REPS[repOf(n)]}关系 ${r.agents[repOf(n)]}。`);
}
// 向一方争取支持会影响另一方。游说和表决必须在同一场备战内完成。
function lobbyRoom(g,k){
 const r=roomOf(g),other=(k+1)%3;
 today(g).lobby={k};
 roomChange(r.seats,k,9);roomChange(r.seats,other,-7);
 roomChange(g.staff,'authority',-2);
 roomNote(g,`会前沟通 · ${CHAIRS[k]}支持 +9，${CHAIRS[other]}支持 −7，主帅权威 −2。`);
}
function roomVote(g,k){
 const r=roomOf(g),votes=roomPolicy(g,k),yes=votes.filter(v=>v.yes).length;
 const pass=yes>=2;
 today(g).vote={k,votes,pass};
 votes.forEach((v,i)=>roomChange(r.seats,i,v.yes?-3:2));
 if(pass){
  r.motion={k,left:3,points:0,mins:0,spend:0};
  roomChange(g.staff,'authority',3);
 }else roomChange(g.staff,'authority',-3);
 roomNote(g,`${MOTIONS[k]} · ${yes} 票赞成，${pass?'通过，进入三场考核':'否决，主帅权威 −3'}。`);
}
function roomPair(g,a,b){
 const r=roomOf(g),day=today(g);
 day.jobs=[a,b];day.quality=JOBS.map((_,j)=>day.jobs.includes(j)?Math.max(.4,1-r.work[j]*.2):0);
 if(day.quality[3]){
  const list=roomRoster(g).filter(n=>!ruledOut(g,n)).sort((x,y)=>g.club.squad[x].energy-g.club.squad[y].energy).slice(0,3);
  for(const n of list)roomChange(g.club.squad[n],'energy',Math.round(day.quality[3]*6));
  roomNote(g,'减负名单 · '+list.map(n=>SQUAD[n][0]).join('、'));
 }
 roomNote(g,'本场分工 · '+day.jobs.map(j=>JOBS[j]+' '+Math.round(day.quality[j]*100)+'%').join('、'));
}
function roomPower(g,m,t,xi,up,risk){
 const r=g.staff.room,d=today(g),q=d.quality||[0,0,0,0];
 let feel=0;
 for(const n of xi)if(n)feel+=((r.trust[n]??50)-50)*.35+(r.groups[circleOf(n)]-50)*.65;
 const link=feel/11*.00045;
 return [up+link+(t<=35?q[0]*.024:0),risk-link*.6-q[1]*.012-(t>=60?q[2]*.022:0)];
}
function settleRoom(g,m){
 const r=roomOf(g),d=r.days[g.done.length]??={id:m.id},s=g.staff,c=g.club,ps=c.squad;
 const [a,b]=scoreOf(m),win=Math.sign(a-b),youth=youthMinutes(m);
 const mins=n=>m.ratings.find(v=>v.n===n)?.mins||0;
 const available=roomRoster(g);
 r.work=r.work.map((v,i)=>bound(v+(d.jobs?.includes(i)?1:-2),0,3));
 for(const n of available){
  const time=mins(n),type=traitOf(n);
  if(g.career?!m.available.includes(n):!m.roomAvailable?.includes(n))continue;
  const delta=[win*2,time>=30?2:time?0:-2,win<0?-2:1,time||!g.done.at(-1)?.ratings||g.done.at(-1).ratings.some(v=>v.n===n)?0:-3][type];
  roomChange(ps[n],'mood',delta);
 }
 if(d.talk){
  const {n,k,ask}=d.talk,t=mins(n),i=circleOf(n);
  const met=[m.xi.includes(n),t>=30,t<=70,t>0&&m.ratings.some(v=>v.n!==n&&circleOf(v.n)===i)][k];
  const forced=m.cards.some(v=>v.n===n&&(v.second||v.straight));
  const value=met?1:forced?0:-1;
  roomChange(r.trust,n,8*value);roomChange(r.groups,i,5*value);roomChange(ps[n],'mood',6*value);
  roomChange(r.agents,repOf(n),4*value);roomChange(s,'unity',3*value);
  roomNote(g,`${SQUAD[n][0]} · ${t} 分钟，${ask}${met?'兑现':forced?'因罚下免考':'未兑现'}。${CIRCLES[i]}支持 ${r.groups[i]}，${REPS[repOf(n)]}关系 ${r.agents[repOf(n)]}。`);
 }
 for(let i=0;i<4;i++){
  const ns=available.filter(n=>circleOf(n)===i);
  if(!ns.length)continue;
  const low=ns.filter(n=>ps[n].mood<50).length;
  roomChange(r.groups,i,low*2>=ns.length?-3:ns.some(n=>mins(n)>=30)?1:-1);
  if(r.groups[i]<35||r.groups[i]>70)roomChange(s,'unity',r.groups[i]<35?-1:1);
 }
 roomChange(r.seats,0,win*3);roomChange(r.seats,2,c.fans>=55?1:-1);
 if(r.motion){
  const q=r.motion;
  q.points+=win>0?3:win===0?1:0;q.mins+=youth;q.left--;
  const met=[q.points>=5,g.career?.edition===8?q.spend===0:q.points>=3,q.mins>=90][q.k];
  if(!q.left||!hasNextRoom(g)){
   const games=3-q.left,ok=q.left?[q.points>=Math.ceil(games*5/3),g.career?.edition===8?!q.spend:q.points>=games,q.mins>=games*30][q.k]:met;
   roomChange(s,'board',ok?7:-7);roomChange(r.seats,[0,1,2][q.k],ok?6:-6);
   roomNote(g,`${MOTIONS[q.k]} · ${games} 场${q.points}分，青训 ${q.mins} 分钟，新增高薪合同 ${q.spend} 份。董事会 ${ok?'+7':'−7'}。`);delete r.motion;
  }else roomNote(g,`${MOTIONS[q.k]} · 复审还剩 ${q.left} 场。`);
 }
 if(d.pre){
  const {a:first,b:second}=d.pre;
  const kept=[win>=0,b<=1,youth>=30][first];
  const follow=[m.plans[0][2]===2,!!m.changes.length,true][second];
  const delta=(kept?4:-6)+(second===2?0:follow?2:-3);
  roomChange(r,'cred',delta);roomChange(c,'fans',kept?3:-4);
  d.verdict=`赛前${['不败','最多丢一球','青训 30 分钟'][first]}${kept?'兑现':'落空'}，${second===2?'保留战术细节':follow?'追问也说到做到':'追问承诺落空'}。公信力 ${signedRoom(delta)}。`;
  roomNote(g,d.verdict);
 }
 for(const q of r.pledges){
  q.mins+=youth;q.left--;
  if(q.mins>=30||!q.left||!hasNextRoom(g)){
   const ok=q.mins>=30;q.left=0;
   roomChange(r,'cred',ok?6:-9);roomChange(r.groups,1,ok?6:-8);roomChange(s,'authority',ok?4:-6);
   roomNote(g,`发布会青训约定 · ${q.mins}/30 分钟，${ok?'兑现':'失约'}。看台算的是分钟，不是发布会字数。`);
  }else roomNote(g,`青训累计 ${q.mins}/30 分钟，还剩一场。`);
 }
 r.pledges=r.pledges.filter(q=>q.left);
 if(d.notes)m.log.push(...d.notes);
}
function canPromiseYouth(g){return g.done.length+2<fixtures(g).length}
function hasNextRoom(g){return g.done.length+1<fixtures(g).length}
function roomCommit(g,cmd){
 const [,flag,type,hi,lo]=cmd,value=hi*64+lo,k=value%3,n=Math.floor(value/3);
 const d=today(g),r=roomOf(g);
 if(cmd.length!==5||!cmd.every(Number.isInteger)||flag!==62||hi<0||hi>63||lo<0||lo>63||type<0||type>6||
 g.screen!==(type===5?'result':'camp')||d[['talk','agent','jobs','vote','pre','post','lobby'][type]])throw Error('此项已处理或不在开放时段');
 if(type===0&&(!roomRoster(g).includes(n)||ruledOut(g,n))||
 type===1&&!(roomRoster(g).includes(n)||g.career?.edition===8&&SCOUT[n]&&!g.career.sold[n])||
 type===2&&!(Math.floor(value/4)<value%4&&value<16)||
 type===3&&(value>2||r.motion)||type===6&&(value>2||d.vote||r.motion)||[4,5].includes(type)&&(value>8||type===5&&k===0&&(r.pledges.length||!canPromiseYouth(g))))throw Error('安排不可用');
 g.staff.room=r;r.days[g.done.length]??={id:g.current.id};
 if(type===0)roomTalk(g,n,k);
 if(type===1)roomAgent(g,n,k);
 if(type===2)roomPair(g,Math.floor(value/4),value%4);
 if(type===3)roomVote(g,k);
 if(type===6)lobbyRoom(g,k);
 if(type===4||type===5)mediaAnswer(g,type===5,n,k);
}
