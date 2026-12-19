// 金额均为存档中的模拟英镑，周薪按千，所有转会款在账本中按千记录。
const RECRUITS={
 50:[['诺兰','CB',77,42,69,71,83,87,'强硬制空'],[2,3],'里昂',25,32,86,1],
 51:[['奥尔蒂斯','CDM',77,67,85,83,84,80,'摆脱压迫'],[5,6],'比利亚雷亚尔',24,49,126,2],
 52:[['佩雷拉','ST',84,86,73,81,39,85,'门前嗅觉'],[9],'本菲卡',23,62,148,2],
 53:[['莱昂·韦伯','LB',87,56,75,77,75,80,'往返套边'],[1,4],'弗赖堡',21,18,52,0],
 54:[['埃利斯','RW',90,77,75,83,43,72,'纵深冲刺'],[8,10],'米德尔斯堡',20,24,58,1],
 55:[['马泰奥','CAM',74,78,85,85,61,69,'创造空间'],[6,7],'都灵',27,28,93,1]
};
for(const [n,d] of Object.entries(RECRUITS))SQUAD[n]=d[0];
const STATUS_NAMES=['轮换','主力','核心'];
const SALARIES={1:65,2:110,3:100,4:190,5:125,6:128,7:172,8:260,9:230,10:180,11:92,12:38,13:65,15:105,16:118,17:98,18:152,19:172,20:145,22:32,23:135,25:108,26:36,30:142,31:15,37:115,38:14,39:12,41:18,45:9};
const BUYERS={2:['罗马',24],5:['西汉姆联',15],7:['纽卡斯尔联',29],11:['AC 米兰',32],16:['多特蒙德',46],23:['埃弗顿',14],25:['马赛',28]};
const rosterIds=g=>g.career?Object.keys(g.club.squad).map(Number):numbers;
const registered=g=>rosterIds(g).filter(n=>!g.career.sold[n]&&!(n===20&&g.current.id==='P01'));
const weeklyCost=g=>registered(g).reduce((a,n)=>a+g.career.contracts[n].wage,0);
const remainingPay=g=>g.career.cap-weeklyCost(g)-(g.current.id==='P01'?g.career.contracts[20].wage:0);
function windowNow(g){
 const t=matchDay(g.current.id);
 if(t<=dayNumber('09.01'))return '夏窗';
 if(t>=dayNumber('01.01')&&t<=dayNumber('02.01'))return '冬窗';
 return '';
}
function initCareer(g){
 const c=g.career={deferred:0,calendar:SUMMER_FIXTURES.slice(),fund:82000,cap:0,contracts:{},sold:{},offers:{},ledger:[],message:'',marketMoves:0,review:'',checkpoint:null,cup:'第三轮',eu:0};
 g.staff.weeks=Array(43).fill(0);
 for(const n of numbers){
  const p=g.club.squad[n];
  p.yellow={英超:0,欧冠:0,联赛杯:0};p.ban={英超:0,欧冠:0,联赛杯:0};p.red={domestic:0,europe:0};
  p.med=null;p.risk=0;p.energy=Math.max(p.energy,89);
  c.contracts[n]={wage:SALARIES[n],end:[5,22,23,45].includes(n)?2027:2028+n%3,role:SALARIES[n]>=170?2:SALARIES[n]>=80?1:0,apps:0,starts:0};
 }
 c.cap=Object.values(SALARIES).reduce((a,b)=>a+b,0)+210;
 g.club.squad[30].energy=68;
}
function agentRequest(g,n){
 const current=g.career.contracts[n],prospect=RECRUITS[n];
 if(!current)return {wage:prospect[5],years:4,role:prospect[6]};
 const p=g.club.squad[n];
 return {wage:Math.round(current.wage*(p.form>0?1.12:1.06)+(p.mood<50?9:0)),years:current.end===2027?2:Math.min(5,current.end-2026+1),role:current.role};
}
const dealKey=(g,n)=>`${windowNow(g)||'续约'+teamWeek(g)}-${n}`;
const activeOffer=(g,n)=>g.career.offers[dealKey(g,n)]||{round:0};
const gameMoney=k=>'£'+(k/1000).toFixed(2).replace(/\.?0+$/,'')+'m';
function bargain(g,cmd){
 if(g.screen!=='camp'||g.role!=='coach'||!Array.isArray(cmd)||cmd.some(x=>!Number.isInteger(x))||cmd[0]!==-2)throw Error('交易指令无效');
 const [,type,n,a,b,y,r]=cmd,c=g.career,w=windowNow(g),key=dealKey(g,n),o=activeOffer(g,n),contract=c.contracts[n],prospect=RECRUITS[n];
 const requireDeal=(v,msg='报价不符合条件')=>{if(!v)throw Error(msg)};
 requireDeal(SQUAD[n]&&!c.sold[n]&&(contract||prospect)&&(n!==20||g.current.id!=='P01'));
 const name=SQUAD[n][0];
 const say=msg=>{c.message=name+' · '+msg;c.ledger.unshift(`${SEASON[g.current.id].date}　${c.message}`);c.marketMoves++};
 const counter=(text,limit=3)=>{
  o.round++;o.closed=o.round>=limit;c.offers[key]=o;
  say(o.closed?'对方结束了这轮谈判。':`第 ${o.round} 次回价 · ${text}`);
 };
 requireDeal(!o.closed,'对方已退出谈判');
 requireDeal(c.marketMoves<150,'本赛季谈判记录已满');
 if(type===0){
  requireDeal(w&&prospect&&!contract&&!o.fee&&cmd.length===5&&a>=1&&a<=140&&[0,25,50].includes(b));
  const due=a*(100-b)*10,deferred=a*1000-due;
  requireDeal(due<=c.fund,'当期预算不足，请降低首付');
  requireDeal(c.deferred+deferred<=40000,'下季分期上限为 £40m');
  const ask=Math.ceil(prospect[4]*(1+b/400)*(1-o.round*.035));
  if(a<ask){o.ask=ask;counter(`${prospect[2]} 希望总价达到 £${ask}m。分期越多，要价越高。`);return}
  c.offers[key]={round:0,fee:due,later:deferred};
  say(`俱乐部接受 £${a}m，现付 ${gameMoney(due)}。须再谈个人合同才能成交。`);return;
 }
 if(type===1){
  requireDeal(cmd.length===7&&a>=5&&a<=400&&b>=0&&b<=12&&y>=1&&y<=5&&r>=0&&r<=2);
  requireDeal(contract?!contract.renewed:!!w&&o.fee>0,'请先谈妥俱乐部报价');
  const fee=(o.fee||0)+b*1000;
  requireDeal(fee<=c.fund&&a-(contract?.wage||0)<=remainingPay(g),'签字费或周薪超出可用预算');
  requireDeal((c.deferred||0)+(o.later||0)<=40000,'分期超过下季上限');
  const ask=agentRequest(g,n),cost=a+b*1000/(52*y);
  if(cost<ask.wage*(1.06-.025*o.round)||r<ask.role||y<ask.years-1){
   counter(`下轮期望周薪 £${Math.ceil(ask.wage*(1.035-.025*o.round))}k、至少 ${Math.max(ask.years-1,contract?contract.end-2025:1)} 年、${STATUS_NAMES[ask.role]}待遇。签字费可补周薪差额。`);return;
  }
  requireDeal(!contract||2026+y>contract.end,'续约需要延长合同期限');
  if(!contract){
   const p=g.club.squad[n]=structuredClone(g.club.squad[1]);
   Object.assign(p,{energy:91,mood:77,form:0,injury:0,assists:0,mins:0,goals:0,streak:0,risk:0,med:null,red:{domestic:0,europe:0},yellow:{英超:0,欧冠:0,联赛杯:0},ban:{英超:0,欧冠:0,联赛杯:0}});
  }
  c.fund-=fee;c.deferred=(c.deferred||0)+(o.later||0);
  c.contracts[n]={wage:a,signOn:b*1000,transfer:(o.fee||0)+(o.later||0),role:r,end:2026+y,apps:0,starts:0,renewed:true,joined:contract?null:g.current.id,window:w};
  g.club.squad[n].mood=bound(g.club.squad[n].mood+6);
  c.offers[key]={round:0};
  say(`${contract?'续约':'签约'}至 ${2026+y} 年，周薪 £${a}k，签字费 £${b}m，承诺${STATUS_NAMES[r]}。${contract?'':'下一场起可注册。'}`);return;
 }
 if(type===2){
  requireDeal(w&&contract&&BUYERS[n]&&cmd.length===4&&a>=1&&a<=110&&!contract.renewed);
  requireDeal(Object.keys(c.sold).length<3,'主力阵容需要保留足够深度');
  requireDeal(!g.club.squad[n].med,'伤病期间暂缓体检');
  const [buyer,price]=BUYERS[n],max=Math.round(price*(1.13-.03*o.round));
  if(a>max){o.ask=max;counter(`${buyer} 只肯出 £${max}m。`);return}
  c.fund+=a*1000;c.sold[n]=true;
  say(`转会至${buyer}，回收 £${a}m，腾出周薪 £${contract.wage}k。`);return;
 }
 throw Error('没有此交易');
}
function nextGap(g){
 const next=fixtures(g)[g.done.length+1];
 return next?matchDay(next)-matchDay(g.current.id):0;
}
function careerRestriction(g,n,id){
 const p=g.club.squad[n],c=g.career,contract=c.contracts[n],comp=compOf(id);
 if(c.sold[n])return '已离队';
 if(n===20&&id==='P01')return '8.25 才加盟';
 if(contract.loan&&comp==='英超'&&SEASON[id].opp===SCOUT[n].club)return '租借回避母队';
 if(contract.joined===id)return '注册办理中';
 if(comp==='欧冠'&&[38,39,41,45].includes(n))return '欧冠未报名';
 if(p.med)return `康复中 · 余 ${p.med.left} 天`;
 if(p.red[comp==='欧冠'?'europe':'domestic'])return `红牌停赛 ${p.red[comp==='欧冠'?'europe':'domestic']} 场`;
 if(p.ban[comp])return comp+'停赛 '+p.ban[comp]+' 场';
 if(comp==='欧冠'&&contract.window==='冬窗'&&RECRUITS[n]){
  if(!SEASON[id]?.roundName)return '联赛阶段未注册';
  if(!contract.registered)return '欧冠淘汰赛未报名';
 }
 return '';
}
function noteInjury(g,n,title,days){
 const p=g.club.squad[n];
 p.med={title,days,left:days,plan:0,setAt:null,extra:0};p.energy=Math.min(54,p.energy);
}
function rehab(g,cmd){
 const [,n,plan]=cmd,p=g.club.squad[n];
 if(g.screen!=='camp'||cmd.length!==3||!p?.med||![1,2].includes(plan)||p.med.setAt===g.current.id||g.role!=='coach')throw Error('康复方案不可用');
 if(plan===1&&g.career.fund<150)throw Error('专项康复需要 £150k');
 if(plan===1)g.career.fund-=150;
 p.med.plan=plan;p.med.setAt=g.current.id;
 g.career.message=`${SQUAD[n][0]} · 已安排${plan===1?'专项康复':'保守恢复'}。`;
}
function careerMedicine(g,m,p,n,mins,end,gap){
 if(g.career.sold[n])return;
 if(n===30&&m.id==='P08'){
  noteInjury(g,n,'十月伤缺 · 复健计划',84);p.med.left-=gap;m.log.push('谢什科进入康复计划，预计 84 天。');return;
 }
 if(p.med){
  const a=p.med;
  // 专项恢复每完整四天获得额外一天，余数带到下一场。
  const rehabDays=a.extra+(a.plan===1?gap:0);
  a.extra=rehabDays%4;
  a.left=Math.max(0,a.left-gap-Math.floor(rehabDays/4));
  p.energy=Math.min(80,p.energy);
  if(a.left===0){
   p.risk=a.plan===2?1:a.plan===1?3:2;p.med=null;p.energy=a.plan===2?86:74;
   m.log.push(`${SQUAD[n][0]} 下场获准复出，建议限时。`);
  }
  return;
 }
 if(!gap)return;
 const chance=mins<30?0:(g.pressure?[.004,.008,.012,.017][g.pressure.level]:.008)+Math.max(0,52-end)*.0026+Math.max(0,p.streak-2)*.006+(p.risk&&mins>60?.085:0);
 if(roll(m.seed,1201,n)<Math.min(.29,chance)){
  const t=roll(m.seed,1202,n);
  const [label,days]=t<.52?['疲劳反应',6]:t<.89?['肌肉拉伤',17]:['踝部扭伤',32];
  if(days>gap){
   noteInjury(g,n,label,days);p.med.left-=gap;
   m.log.push(`${SQUAD[n][0]} · ${label}，赛后预计休息 ${days} 天。`);
  }else m.log.push(`${SQUAD[n][0]} · 轻微疲劳，间歇期足够恢复。`);
 }
 if(p.risk>0)p.risk--;
}
function careerBan(g,m,n,p,booked,comp){
 const scope=comp==='欧冠'?'europe':'domestic';
 if(p.red[scope])p.red[scope]--;
 else if(p.ban[comp])p.ban[comp]--;
 const sent=booked.find(c=>c.second||c.straight);
 if(sent){
  const count=sent.straight==='严重犯规'?3:1;
  p.red[scope]=count;
  m.log.push(`${SQUAD[n][0]} · ${sent.straight||'两黄变红'}，${scope==='europe'?'欧战':'国内赛事'}停 ${count} 场。`);
 }
 if(booked.length&&!sent?.second&&booked.some(c=>!c.straight)){
  const y=++p.yellow[comp],r=roundOf(m.id);
  if(comp==='英超'){
   if(y===5&&r<=19)p.ban[comp]=1;
   if(y===10&&r<=32)p.ban[comp]=2;
   if(y===15)p.ban[comp]=3;
  }else if(comp==='欧冠'&&y>=4&&y%2===0||(comp==='联赛杯'||comp==='足总杯')&&y===2)p.ban[comp]=1;
  if(p.ban[comp])m.log.push(`${SQUAD[n][0]} · 累计 ${y} 黄，${comp}停 ${p.ban[comp]} 场。`);
 }
}
function cupGate(g,m){
 const c=g.career,[a,b]=scoreOf(m);
 if(a===b)m.pens=penalty(m.seed);
 const won=m.pens?m.pens[0]>m.pens[1]:a>b;
 const next={K03:'K04',K04:'K05'}[m.id];
 c.cup=won?(next?SEASON[next].opp+' · 下一轮':'晋级四强，后续不在本篇'):({K03:'第三轮',K04:'第四轮',K05:'八强'})[m.id]+'止步';
 if(won&&next)c.calendar.splice(c.calendar.findIndex(id=>matchDay(id)>matchDay(next)),0,next);
}
function seasonClose(g,m){
 const c=g.career,s=g.staff,pts=points(scoreOf(m));
 if(compOf(m.id)==='欧冠'&&!SEASON[m.id].roundName)c.eu+=pts;
 if(modern(g))closeDeals(g,m);
 const r=leagueRound(g),u=leagueSnapshot(g).team;
 if(m.rivalOff)m.log.push('对手少打一人，终场前被迫收缩防线。');
 if(m.id==='A10'){
  c.review=u.pts>=14?'11.12 目标复审通过，董事会确认留任。':'11.12 目标复审未达 14 分，董事会要求在圣诞前改善。';
  s.board=bound(s.board+(u.pts>=14?8:-8));m.log.push(c.review);
 }
 if(m.id==='P15')c.checkpoint={pts:u.pts,rank:u.rank,gd:u.gd};
 for(const n of registered(g)){
  const v=c.contracts[n];
  if(!v.renewed||v.joined===m.id||!m.available.includes(n))continue;
  v.apps++;v.starts+=+m.xi.includes(n);
  if(v.apps%5===0&&v.starts<[1,3,4][v.role]){
   const p=g.club.squad[n];p.mood=bound(p.mood-10);s.unity=bound(s.unity-3);
   m.log.push(`${SQUAD[n][0]} · 承诺${STATUS_NAMES[v.role]}，近五次机会只首发 ${v.starts} 场，士气 −10。`);
  }
  if(v.apps%5===0)v.starts=0;
  if(v.transfer>=40000&&['ST','RW','CAM'].includes(SQUAD[n][1])&&playerSpell(m,n).mins>=55){
   const p=g.club.squad[n];
   v.qualifyingApps=(v.qualifyingApps||0)+1;
   if(v.qualifyingApps===3&&!p.goals&&!p.assists){
    m.log.push(`第二笔转会费 · ${SQUAD[n][0]} 三次踢满 55 分钟还没有进球或助攻。看台开始算每次触球的价格，士气 −7。`);
    p.mood=bound(p.mood-7);v.pressure=true;
   }else if(v.pressure&&(p.goals||p.assists)){
    p.mood=bound(p.mood+10);v.pressure=false;
    m.log.push(`把价签撕下来 · ${SQUAD[n][0]} 参与进球，士气 +10。`);
   }
  }
 }
 s.audit=r===38?`赛季结束 · 第 ${u.rank} 名`:`第 ${r} 轮 · ${u.pts} 分，第 ${u.rank} 名`;
 m.final=[s.board,s.unity,s.authority,g.club.fans];
}
