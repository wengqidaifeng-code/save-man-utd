// 2026/27 FBref / Capology 税前基本周薪估计（千英镑），FotMob 估值（百万欧元）。
const OWN_WAGES={1:80,12:35,22:45,45:10,2:95,3:135,4:205,5:180,6:130,13:50,15:120,23:150,26:35,41:15,8:320,17:120,18:250,20:150,25:130,37:160,38:8,39:15,7:150,9:300,10:220,11:110,16:130,19:170,30:210,31:20};
const OWN_VALUE={1:45,12:.93,22:.6,45:.74,2:32,3:17,4:27,5:5.2,6:31,13:46,15:58,23:5.5,26:41,41:6.5,8:24,17:54,18:48,20:68,25:25,37:92,38:1.8,39:2.1,7:22,9:36,10:72,11:25,16:52,19:73,30:73,31:21};
const EXCHANGE=.8555;
const SCOUT=Object.fromEntries(MARKET_DATA.map(d=>[d.id,d]));
const gbpWeek=d=>Math.round(d.wage*(d.wc==='EUR'?EXCHANGE:1));
const valueGBP=d=>d.value*EXCHANGE;
const shirt=(g,n)=>n>=600&&n===g?.hero?.n?46:g?.career?.contracts[n]?.shirt||n;
const positionProfiles={
 GK:[[0],[3,1,0,4,-5,0],'门线反应'],CB:[[2,3],[-5,-31,-8,-9,3,4],'盯防争顶'],
 LB:[[4],[6,-19,-1,0,-2,-3],'左路套上'],RB:[[1],[5,-20,-1,0,-1,-3],'右路套上'],
 CDM:[[5,6],[-5,-14,1,-3,2,2],'拦截保护'],CM:[[6,7],[-4,-6,3,1,-8,-4],'中场调度'],
 CAM:[[7],[0,-4,3,3,-32,-9],'肋部穿线'],LW:[[8,10],[7,-2,-4,4,-32,-9],'左翼突破'],
 RW:[[10,8],[7,-2,-4,4,-32,-9],'右翼突破'],ST:[[9],[2,3,-13,-3,-39,1],'门前终结']
};
// 能力和战术倾向仅用于游戏，公开估值含年龄溢价，因此不给小将直接套用身价排名。
for(const d of MARKET_DATA){
 const {id:n,name,pos}=d,[slots,weights,style]=positionProfiles[pos];
 const base=62+Math.log2(1+d.value)*3.5+Math.log2(1+gbpWeek(d)/25)*1.3-(2026-d.born<=21?3:0);
 const attrs=weights.map((v,k)=>bound(Math.round(base+v+roll(n,317,k)*6-3),30,96));
 const role=d.value>=70||gbpWeek(d)>=200?2:d.value>=24||gbpWeek(d)>=85?1:0;
 SQUAD[n]=[name,pos,...attrs,style];
 RECRUITS[n]=[SQUAD[n],slots,d.club,2026-d.born,Math.round(valueGBP(d)),gbpWeek(d),role];
}
function initRecruitment(g){
 const c=g.career;
 Object.assign(c,{watch:[],rebalance:0,escrow:0,bonusPaid:0,cap:210});
 for(const n of numbers){
  const t=c.contracts[n],p=g.club.squad[n];
  t.wage=OWN_WAGES[n];c.cap+=t.wage;
  p.yellow.足总杯=0;p.ban.足总杯=0;
 }
}
function clubQuote(g,n,delay=0,bonus=0){
 const d=SCOUT[n],o=activeOffer(g,n),years=d.contract?d.contract-2026:3;
 const winter=windowNow(g)==='冬窗',rival=['曼城','利物浦','利兹联'].includes(d.club);
 const hot=roll(g.seed,n,winter?822:812)<.24;
 const reasons=[years===1?'合同末年，卖方愿让价':years>=4?'长约在身，卖方占优':'合同议价空间一般'];
 let factor=years===1?(winter ? .51 : .75):years>=4?1.2:1.03;
 if(2026-d.born<=21){factor+=.09;reasons.push('年轻球员溢价')}
 if(rival){factor+=.22;reasons.push('直接竞争对手')}
 if(hot){factor+=.12;reasons.push('另有买家竞价')}
 if(winter&&years>1){factor+=.09;reasons.push('冬窗补人困难')}
 if(g.pressure?.level===3&&g.pressure.heat>=60){factor+=.06;reasons.push('卖方察觉急于补强')}
 const base=valueGBP(d)*factor;
 const ask=Math.max(1,Math.ceil(base*(1+delay*.0025-o.round*.035)-bonus*.56));
 return {ask,reasons,hot,role:RECRUITS[n][6]};
}
function playerQuote(g,n){
 const ask=basePlayerQuote(g,n);
 if(g.staff?.room)ask.wage=Math.ceil(ask.wage*(100+repDelta(g,n))/100);
 return ask;
}
function basePlayerQuote(g,n){
 const d=SCOUT[n],v=g.career.contracts[n];
 if(v)return agentRequest(g,n);
 const role=RECRUITS[n][6],elite=d.value>=80;
 const struggling=leagueRound(g)>=8&&leagueSnapshot(g).team.rank>10;
 return {role,years:2026-d.born>=31?2:4,wage:Math.ceil(gbpWeek(d)*(elite&&struggling?1.32:1.13)),pressure:elite&&struggling};
}
function saleOffer(g,n){
 const t=g.career.contracts[n],names=['罗马','马赛','多特蒙德','那不勒斯','阿斯顿维拉','西汉姆联','本菲卡','纽卡斯尔联'];
 const strength=(t.end===2027 ? .78 : 1)+g.club.squad[n].form*.045;
 const price=Math.max(1,Math.round(OWN_VALUE[n]*EXCHANGE*strength*(g.pressure?.requests[n]?.listed ? .85 : 1)));
 const buyer=BUYERS[n]?.[0]||names[Math.floor(roll(g.seed,820,n)*names.length)];
 return {buyer,price,limit:Math.round(price*(1.13-.03*activeOffer(g,n).round))};
}
function forSale(g,n){
 return numbers.includes(n)&&![8,20,38,45].includes(n)&&!g.career.sold[n]&&!g.career.contracts[n].renewed;
}
const represented=(g,n)=>!!SCOUT[n]&&!g.career.contracts[n];
const agentFee=(weekly,years)=>Math.round(weekly*52*years*.03);
const winterIds=g=>registered(g).filter(n=>SCOUT[n]&&g.career.contracts[n]?.window==='冬窗');
// 短期补强。可租名单、谈判区间及出场预期为模拟设定。
const loanable=d=>2026-d.born<=23&&d.value<=35&&d.contract>2027;
function loanQuote(g,n,share=75){
 const d=SCOUT[n],wage=gbpWeek(d),winter=windowNow(g)==='冬窗';
 const role=d.value>=18?1:0;
 const fee=Math.max(100,Math.ceil((valueGBP(d)*(winter?32:54)+wage*(1-share/100)*(winter?19:39))/100)*100);
 return {fee,role,wage:Math.round(wage*share/100)};
}
function negotiate(g,cmd){
 const [,type,n,a,b,y,r]=cmd,c=g.career,w=windowNow(g),t=c.contracts[n],o=activeOffer(g,n),key=dealKey(g,n);
 const check=(ok,msg='报价无效')=>{if(!ok)throw Error(msg)};
 check(g.role==='coach'&&cmd.length>=3&&cmd[0]===-2&&c.marketMoves<240,'仅主帅可办理，赛季最多处理 240 次市场操作');
 const log=msg=>{
  c.marketMoves++;c.message=msg;
  c.ledger.unshift(SEASON[g.current.id].date+'　'+msg);
 };
 if(type===4){
  const shift=n===1?1:-1;
  check(cmd.length===3&&[0,1].includes(n)&&Math.abs(c.rebalance+shift)<=3,'董事会允许在初始分配上下各调整三档');
  check(c.fund>=5200*shift&&remainingPay(g)+100*shift>=0,'没有足够可调额度');
  c.fund-=5200*shift;c.cap+=100*shift;c.rebalance+=shift;
  log(n>0?'转出 £5.2m，增加 £100k 周薪额度。':'释放 £100k 周薪额度，转会预算增加 £5.2m。');return;
 }
 check(!c.sold[n]&&(t||SCOUT[n])&&!(n===20&&g.current.id==='P01'));
 const name=SQUAD[n][0],say=msg=>log(name+' · '+msg);
 if(type===3){
  check(cmd.length===3&&represented(g,n));
  const i=c.watch.indexOf(n);
  if(i<0)c.watch.push(n);else c.watch.splice(i,1);
  c.marketMoves++;c.message=name+(i<0?' 已加入关注':' 已取消关注');return;
 }
 if(type===5){
  check(cmd.length===3&&winterIds(g).includes(n)&&matchDay(g.current.id)<=dayNumber('02.04'),'报名截止日为 2 月 4 日');
  check(t.registered||winterIds(g).filter(k=>c.contracts[k].registered).length<3,'冬窗最多补报三人');
  t.registered=!t.registered;say(t.registered?'入选欧冠淘汰赛名单。':'撤下欧冠补报名额。');return;
 }
 check(!o.closed,'此轮谈判已经结束');
 const counter=msg=>{
  o.round++;o.closed=o.round>=3;c.offers[key]=o;
  say(o.closed?'第三次未谈拢，对方退出本轮谈判。':`回价 ${o.round}/3 · ${msg}`);
 };
 if(type===6){
  const d=SCOUT[n];
  check(cmd.length===6&&w&&represented(g,n)&&loanable(d)&&!o.fee,'该交易无法办理租借');
  check(a>=0&&a<=20000&&[25,50,75,100].includes(b)&&[0,1,2].includes(y),'租借费范围为 £0–20000k');
  const current=registered(g).filter(i=>c.contracts[i].loan&&SCOUT[i].wc==='GBP');
  if(d.wc==='GBP'){
   check(current.length<2,'已用满两名英格兰俱乐部租借名额');
   check(!current.some(i=>SCOUT[i].club===d.club),'同一英超俱乐部只能租入一人');
  }
  const q=loanQuote(g,n,b);
  check(c.fund>=a&&remainingPay(g)>=q.wage,'租借费或周薪额度不足');
  if(a<q.fee||y<q.role){
   counter(`${d.club}需要 £${q.fee}k 租借费和${STATUS_NAMES[q.role]}出场待遇。`);return;
  }
  const ucl=w==='冬窗'&&winterIds(g).filter(i=>c.contracts[i].registered).length<3;
  const shirt=registerSigning(g,n);
  c.fund-=a;
  c.contracts[n]={wage:q.wage,loan:true,loanFee:a,share:b,end:2027,role:y,apps:0,starts:0,renewed:true,joined:g.current.id,window:w,shirt,registered:ucl};
  c.watch=c.watch.filter(i=>i!==n);c.offers[key]={round:0};
  say(`租借至赛季结束，支付 £${a}k，承担 ${b}% 周薪，承诺${STATUS_NAMES[y]}。下一场起可注册。`);return;
 }
 if(type===0){
  check(w&&represented(g,n)&&!o.fee&&cmd.length===6,'请在转会窗内提出俱乐部报价');
  check(a>=1&&a<=400&&[0,25,50].includes(b)&&y>=0&&y<=20&&y<=a,'总价 1–400，浮动上限为 £20m 且不超过固定部分');
  const now=a*(100-b)*10,later=a*1000-now;
  check(c.fund>=now+y*1000,'当期资金无法覆盖首付和浮动预留');
  check(c.deferred+later<=40000,'下季分期上限 £40m');
  const quote=clubQuote(g,n,b,y);
  if(a<quote.ask){
   o.ask=quote.ask;o.delay=b;o.bonus=y;
   counter(`${SCOUT[n].club}要求固定部分 £${quote.ask}m。${quote.reasons.join('，')}。`);return;
  }
  c.offers[key]={fee:now,later,bonus:y*1000,round:0};
  say(`俱乐部接受 £${a}m 加 £${y}m 浮动。个人合同须在本窗口关闭前签好。`);return;
 }
 if(type===2){
  check(w&&forSale(g,n)&&cmd.length===4&&a>=1&&a<=300);
  check(Object.keys(c.sold).length<4,'阵容深度不足，本季最多卖出四人');
  check(!g.club.squad[n].med,'伤病影响体检，买家暂缓交易');
  const {buyer,limit}=saleOffer(g,n);
  if(a>limit){o.ask=limit;counter(`${buyer}最多出 £${limit}m。`);return}
  if(g.pressure?.requests[n]){
   const incident=crisisNow(g);
   if(incident?.n===n)incident.answer=1;
   g.pressure.dues=g.pressure.dues.filter(v=>v.n!==n);
   delete g.pressure.requests[n];roomChange(g.pressure,'heat',-6);pressureLog(g,`${name}完成转会，离队申请结案。`);
  }
  c.fund+=a*1000;c.sold[n]=true;c.offers[key]={round:0};
  say(`转会至${buyer}，回收 £${a}m，释放周薪 £${t.wage}k。`);return;
 }
 check(type===1&&cmd.length===7&&a>=5&&a<=850&&b>=0&&b<=30&&y>=1&&y<=5&&r>=0&&r<=2,'周薪须为 5–850，签字费 0–30，期限 1–5 年');
 check(t?!t.renewed:w&&o.fee,'俱乐部报价已过期或合同已签字');
 const commission=agentFee(a,y),fee=(o.fee||0)+(o.bonus||0)+b*1000+commission;
 check(c.fund>=fee,'现金不足以支付首付、浮动预留及签约费用');
 check(remainingPay(g)>=a-(t?.wage||0),'周薪超过董事会额度，可先调整预算');
 check(c.deferred+(o.later||0)<=40000,'分期承诺超过下季上限');
 check(!t||2026+y>t.end,'续约必须延长合同期限');
 const ask=playerQuote(g,n),acceptedPay=a+b*1000/(52*y);
 if(acceptedPay<ask.wage*(1-.025*o.round)||r<ask.role||y<ask.years-1){
  if(g.staff.room)roomDeal(g,n,false);
  counter(`经纪人希望 £${ask.wage}k 周薪、至少 ${ask.years-1} 年和${STATUS_NAMES[ask.role]}待遇。`);return;
 }
 let shirtNo=n;
 if(!t){
  shirtNo=registerSigning(g,n);
 }
 c.fund-=fee;c.deferred+=o.later||0;c.escrow+=o.bonus||0;
 const registeredUCL=w==='冬窗'&&winterIds(g).filter(k=>c.contracts[k]?.registered).length<3;
 if(g.staff.room){
  roomDeal(g,n,true);
  if(g.staff.room.motion&&a>=150)g.staff.room.motion.spend++;
 }
 c.contracts[n]={wage:a,role:r,end:2026+y,apps:0,starts:0,renewed:true,joined:t?null:g.current.id,window:w,transfer:(o.fee||0)+(o.later||0),commission,signOn:b*1000,bonus:o.bonus||0,appearances:0,shirt:shirtNo,registered:registeredUCL};
 c.watch=c.watch.filter(k=>k!==n);c.offers[key]={round:0};g.club.squad[n].mood=bound(g.club.squad[n].mood+6);
 say(`${t?'续约':'签约'}至 ${2026+y} 年，周薪 £${a}k，${STATUS_NAMES[r]}。本次扣除 ${gameMoney(fee)}。${t?'':'下一场注册生效，身披 '+shirtNo+' 号。'}`);
}
function closeDeals(g,m){
 const c=g.career;
 for(const row of m.ratings){
  const t=c.contracts[row.n];
  if(!t.bonus||++t.appearances!==10)continue;
  c.escrow-=t.bonus;c.bonusPaid+=t.bonus;
  const text=`${SQUAD[row.n][0]} 完成第十次出场，向原俱乐部支付预留的 ${gameMoney(t.bonus)}。`;
  m.log.push(text);c.ledger.unshift(SEASON[m.id].date+'　'+text);
 }
 if(g.done.length===fixtures(g).length-1&&c.escrow){
  c.ledger.unshift('赛季结束 · 未触发的浮动款 '+gameMoney(c.escrow)+' 退回预算。');
  c.fund+=c.escrow;c.escrow=0;
 }
 if(m.id.startsWith('UX2_2'))for(const n of registered(g))g.club.squad[n].yellow.欧冠=0;
}

function registerSigning(g,n){
  const c=g.career;
  let shirtNo;
  const p=g.club.squad[n]=structuredClone(g.club.squad[1]);
  Object.assign(p,{energy:92,mood:76,form:0,assists:0,mins:0,goals:0,streak:0,risk:0,med:null,injury:0,red:{domestic:0,europe:0}});
  for(const comp of ['英超','欧冠','联赛杯','足总杯'])p.yellow[comp]=p.ban[comp]=0;
  const used=new Set(Object.entries(c.contracts).map(([k,v])=>v.shirt||Number(k)));
  for(shirtNo=14;used.has(shirtNo);shirtNo++);
  return shirtNo;
}
