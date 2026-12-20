// 只有新档的首条指令设置难度。0.10 及以前的记录不补算管理事件。
const LEVELS=[
 ['球迷','适合看剧情。额外恢复，转会资金宽裕，复审两场拿 1 分。',96,250,1],
 ['职业','正常预算和恢复，球员开始追问出场机会，复审两场拿 2 分。',82,210,2],
 ['硬核','对手研究惯用阵，客场和连续首发增加消耗，复审两场拿 3 分。',68,160,3],
 ['现实级','三线作战、伤停、薪资、匿名消息和连续失信叠加，复审两场拿 4 分。',54,110,4]
];
const INCIDENTS=['转会申请','队委会施压','媒体爆料','派系冲突'];
const pressureMove=k=>[-1,61,k];
function startPressure(g,l){
 const s=g.staff;
 if(s.moves.length||g.pressure||l<0||l>3)throw Error('难度只能在开局选择');
 s.room=blankRoom();
 g.pressure={level:l,heat:[12,25,39,51][l],frustration:{},cases:[],last:[-8,-8,-8,-8],requests:{},record:[],dues:[],warnings:0};
 s.board=[60,50,43,37][l];s.unity=[60,53,49,45][l];
 g.club.fans=[56,47,41,36][l];
 if(g.career){
  g.career.fund=LEVELS[l][2]*1000;
  g.career.cap+=LEVELS[l][3]-210;
 }
 if(g.screen==='camp')preparePressure(g);
}
function crisisNow(g){
 const e=g.pressure?.cases.at(-1);
 return e?.day===g.done.length?e:null;
}
function pressureLog(g,line){
 const p=g.pressure;
 p.record.push({day:g.done.length,id:g.current.id,line});
}
function preparePressure(g){
 const p=g.pressure,l=p.level,day=g.done.length,s=g.staff,r=s.room;
 if(crisisNow(g))return;
 const ns=roomRoster(g).filter(n=>!ruledOut(g,n)&&SQUAD[n][1]!=='GK'&&!p.requests[n]&&(!g.career||forSale(g,n)));
 const want=n=>(p.frustration[n]||0)+Math.max(0,60-g.club.squad[n].mood)+Math.max(0,50-(r.trust[n]??50))+(g.career?.contracts[n]?.pressure?22:0);
 ns.sort((a,b)=>want(b)-want(a));
 const n=ns[0],order=[0,1,2,3].sort((a,b)=>r.groups[a]-r.groups[b]);
 const spread=r.groups[order[3]]-r.groups[order[0]],losses=g.done.slice(-3).filter(m=>scoreOf(m)[0]<scoreOf(m)[1]).length;
 const risk=[
  n&&day?want(n)+l*4:-100,
  !day?-100:losses*10+Math.max(0,56-s.authority)+Math.max(0,58-s.unity)+p.heat*.37,
  p.heat*.59+Math.max(0,54-r.cred)+l*3,
  spread+Math.max(0,60-s.unity)+losses*6+p.heat*.25
 ];
 const rank=risk.map((v,i)=>day-p.last[i]<3?-100:v+roll(g.seed,day,740+i)*16);
 const type=rank.indexOf(Math.max(...rank));
 if(rank[type]<[65,53,45,36][l])return;
 // 普通消息留出处理时间。书面转会申请或舆情失控时才连续打断备战。
 if(type!==0&&p.cases.at(-1)?.day===day-1&&p.heat<80)return;
 p.last[type]=day;
 const e={type,day,id:g.current.id,weak:order[0],strong:order[3],answer:null};
 if(type===0){
  e.n=n;e.minutes=g.done.slice(-3).reduce((a,m)=>a+(m.ratings.find(row=>row.n===n)?.mins||0),0);
  p.requests[n]={state:'申请离队',since:day};
 }
 if(type===2)e.lineup=roll(g.seed,day,750)<.5;
 if(type===3&&spread===0){e.weak=3;e.strong=0}
 p.cases.push(e);
 pressureLog(g,INCIDENTS[type]+' · '+(type===0?SQUAD[n][0]+'主动申请转会':type===3?CIRCLES[e.weak]+'与'+CIRCLES[e.strong]:type===2?(e.lineup?'疑似首发流出':'匿名消息称教练组失去支持'):'代表要求闭门会议'));
}
function respondCrisis(g,k){
 const p=g.pressure,e=crisisNow(g),s=g.staff,r=s.room;
 if(g.screen!=='camp'||!e||e.answer!==null||k<0||k>2||e.type===0&&!p.requests[e.n])throw Error('会议已结束');
 e.answer=k;
 const adjust=(obj,key,values)=>roomChange(obj,key,values[k]);
 if(e.type===0){
  const n=e.n,q=p.requests[n];
  q.state=['留队观察','同意挂牌','拒绝放行'][k];
  if(!k)p.dues.push({kind:'player',left:2,mins:0,n});
  if(k===1)q.listed=true;
  adjust(g.club.squad[n],'mood',[4,2,-10]);adjust(r.agents,repOf(n),[2,5,-8]);adjust(s,'authority',[0,-2,3]);
 }else if(e.type===1){
  if(!k)p.dues.push({kind:'rotate',left:1});
  adjust(s,'authority',[-2,4,-4]);adjust(s,'unity',[5,-6,1]);adjust(s,'board',[0,0,3]);
 }else if(e.type===2){
  adjust(r,'cred',[3,-4,1]);adjust(s,'unity',[0,-4,3]);adjust(s,'authority',[-2,2,0]);
  if(k===1)for(const n of roomRoster(g))if(!ruledOut(g,n))roomChange(g.club.squad[n],'energy',-3);
 }else{
  adjust(r.groups,e.weak,[7,-6,3]);adjust(r.groups,e.strong,[-4,4,3]);
  adjust(s,'authority',[0,2,-3]);adjust(s,'unity',[2,-3,1]);
  if(k===2)p.dues.push({kind:'share',left:1,groups:[e.weak,e.strong]});
 }
 adjust(p,'heat',[[0,-5,7],[-6,8,-2],[-8,-3,4],[-3,6,0]][e.type]);
 pressureLog(g,INCIDENTS[e.type]+' · '+CRISIS_CHOICES[e.type][k][0]);
}
const CRISIS_CHOICES=[
 [['给我两场，至少上 60 分钟','达标撤回申请，失约会公开要求离开。'],['接受挂牌','经纪人关系 +5，权威 −2。夏天赛程可在转会窗出售，买家会压价。'],['合同还有年限，拒绝放行','权威 +3，球员士气 −10，代表关系 −8。']],
 [['本场至少换三个首发','凝聚力 +5，权威 −2。与上一场名单对比。'],['首发由我决定','权威 +4，凝聚力 −6，舆论升温。'],['请管理层主持会议','董事会 +3，权威 −4。']],
 [['统一回应，只确认已核实的部分','公信力 +3，权威 −2，舆论降温。'],['临时封闭合练','可用球员体能 −3，降低战术暴露，凝聚力 −4。'],['信任球员，维持原安排','凝聚力 +3。若流出的是首发，开场仍有暴露风险。']],
 [['优先听取弱势小组','弱势支持 +7，强势 −4。'],['让强势组维持秩序','强势支持 +4，弱势 −6，凝聚力 −3。'],['两组本场都要有人上场','两组支持各 +3，权威 −3。按实际出场核对。']]
];
function battleFactors(g,m){
 const p=g.pressure,l=p.level,prev=g.done.at(-1),e=crisisNow(g);
 const repeat=g.done.slice(-3).filter(v=>v.scheme===m.scheme).length;
 const short=prev&&(g.career?matchDay(m.id)-matchDay(prev.id):({U05:3,P12:3,P13:4,P14:3,U06:3,P15:5}[m.id]||6))<=3;
 const absences=roomRoster(g).filter(n=>ruledOut(g,n)).length;
 const result={
  客场:!SEASON[m.id].home&&!SEASON[m.id].neutral?l*2:0,
  密集赛程:short?l*2:0,
  阵型被研究:Math.max(0,repeat-1)*l*2,
  伤停与报名:Math.min(6,Math.floor(absences/2)*l),
  外界压力:Math.max(0,Math.floor((p.heat-40)/8)),
  更衣室:Math.max(0,Math.ceil((45-g.staff.unity)/5)),
  首发外泄:e?.lineup&&e.answer!==1?5:0
 };
 return result;
}
function battlePower(g,m,t,xi,up,risk){
 const l=g.pressure.level;
 const f=m.conditions;
 const tiring=xi.filter(n=>n&&liveEnergy(g,m,n,t)<55).length;
 const pressure=(Object.values(f).reduce((a,b)=>a+b,0)-(t>30?f.首发外泄:0)+tiring*l*.75)*.00095;
 const effort=[-.034,0,.018,.036][l]+pressure;
 return [up-effort*.73,risk+effort];
}
function settleRequests(g,m){
 const p=g.pressure,s=g.staff,r=s.room,e=crisisNow(g);
 const played=n=>m.ratings.find(v=>v.n===n)?.mins||0;
 if(e&&e.answer!==null){
  const settled=e.type===2&&e.answer===0||e.type===1&&e.answer===2||e.type===3&&e.answer===0;
  if(settled&&r.cred>=50){roomChange(s,'board',2);pressureLog(g,'回应得到认可 · 高层信任 +2。')}
 }
 if(e&&e.answer===null){
  roomChange(p,'heat',5);roomChange(s,'unity',-2);
  pressureLog(g,INCIDENTS[e.type]+'未回应 · 热度 +5，凝聚力 −2。');
 }
 for(const n of roomRoster(g)){
  if(!(m.available||m.roomAvailable).includes(n))continue;
  const v=g.club.squad[n],time=played(n);
  const demand=g.career?.contracts[n]?.role??(overall(n)>=80?2:1);
  p.frustration[n]=bound((p.frustration[n]||0)+(time>=60?-21:time>=25?-7:5+demand*4));
  if(time>=65)roomChange(v,'energy',[5,0,-3,-6][p.level]-(p.level>=2&&m.press===2?3:0));
  if(p.requests[n])roomChange(v,'mood',-2);
 }
 for(const d of p.dues){
  d.left--;
  let ok,label;
  if(d.kind==='player'){
   if(g.career?.sold[d.n]){d.left=0;continue}
   d.mins+=played(d.n);ok=d.mins>=60;label=SQUAD[d.n][0]+` · ${d.mins}/60 分钟`;
   if(!ok&&d.left&&hasNextRoom(g)){pressureLog(g,label+'，还剩一场。');continue}
   if(ok){delete p.requests[d.n];p.frustration[d.n]=0}
   else p.requests[d.n]={state:'公开求售',listed:true,since:g.done.length};
   roomChange(r.agents,repOf(d.n),ok?6:-9);roomChange(g.club.squad[d.n],'mood',ok?8:-9);
  }else if(d.kind==='rotate'){
   const count=m.xi.filter(n=>!g.done.at(-1)?.xi.includes(n)).length;
   label=`轮换 ${count}/3 人`;ok=count>=3;
  }else{
   ok=d.groups.every(i=>m.ratings.some(v=>circleOf(v.n)===i));label='两组共同出场';
  }
  d.left=0;
  roomChange(s,'unity',ok?4:-7);roomChange(s,'authority',ok?4:-5);roomChange(p,'heat',ok?-7:10);
  pressureLog(g,label+(ok?' · 承诺兑现。':' · 失约。发布会白板现在改成了欠条。'));
 }
 p.dues=p.dues.filter(d=>d.left);
 for(const [key,q] of Object.entries(p.requests)){
  const n=+key;
  if(g.career?.sold[n]){delete p.requests[n];continue}
  if(q.state!=='留队观察'&&q.since<g.done.length&&played(n)>=60&&g.club.squad[n].mood>=62){
   delete p.requests[n];p.frustration[n]=0;pressureLog(g,SQUAD[n][0]+'重新获得主力时间，撤回申请。');
  }else if(!q.listed&&g.done.length-q.since>=2){
   q.listed=true;q.state='公开求售';roomChange(p,'heat',7);pressureLog(g,SQUAD[n][0]+'通过经纪人公开要求转会。');
  }
 }
}
function settlePressure(g,m){
 const p=g.pressure,l=p.level,s=g.staff,r=s.room;
 settleRequests(g,m);
 const [a,b]=scoreOf(m),res=Math.sign(a-b);
 const league=games(g).filter(x=>SEASON[x.id].comp==='英超');
 const n=league.length,pts=league.reduce((v,x)=>v+points(scoreOf(x)),0);
 const objective=g.career?(n<=10?Math.ceil(n*14/10):Math.ceil(n*[1,1.25,1.45,1.6][l])):Math.ceil(n*(g.mode==='seven'?6/5:4/3));
 const failed=n>0&&pts<objective,canWarn=!g.career||n>=10;
 p.target={n,pts,objective};
 const drag=(r.cred<42?3:0)+(g.club.fans<35?3:0)+Math.min(6,Object.keys(p.requests).length*2);
 roomChange(p,'heat',(res<0?6+l*2:res>0?-13:-2)+drag);
 const cost=(res<0?l:0)+(p.heat>=75?2:0)+(failed&&l>=2&&SEASON[m.id].comp==='英超'?2:0)+(s.unity<37?2:0);
 roomChange(s,'board',-cost+(l===0?3:0));
 if(p.review){
  const q=p.review;q.points+=points([a,b]);q.left--;
  if(!q.left){
   const ok=q.points>=q.target;
   if(ok){
    s.board=Math.max(s.board,38);roomChange(p,'heat',-12);
    pressureLog(g,`复审通过 · 两场 ${q.points} 分，保住帅位。`);
   }else if(g.role==='coach'){
    p.exit={points:q.points,target:q.target,id:m.id};
    pressureLog(g,`复审失败 · 两场 ${q.points}/${q.target} 分。俱乐部宣布主教练离任。`);
   }else{
    s.board=43;s.authority=49;s.unity=48;p.heat=40;p.changes=(p.changes||0)+1;
    if(g.hero){
     const h=g.hero,v=m.personal,old=h.trust;
     h.trust=Math.round((h.trust+45)/2);h.priority=false;
     if(h.pro){
      h.pro.coach=50;
      if(h.pro.test){delete h.pro.test;v.life.push('临时主帅接手，旧教练的个人考核作废。')}
     }
     v.delta+=h.trust-old;v.trust=h.trust;
     v.note=(v.note||'')+'临时主帅接手，重新评估首发顺位。';
     m.log.push('换帅后个人信任调整至 '+h.trust+'。');
    }
    pressureLog(g,'复审未过 · 临时主帅接手，你留队重新竞争位置。');
   }
   delete p.review;
  }else pressureLog(g,`复审进度 · ${q.points}/${q.target} 分，余一场。`);
 }else if(canWarn&&s.board<30&&failed){
  const target=LEVELS[l][4];
  p.review={left:2,target,points:0};p.warnings++;
  pressureLog(g,`书面警告 · 信任 ${s.board}，联赛 ${pts}/${objective} 分。接下来两场正式比赛要拿 ${target} 分。`);
 }
 if(p.review&&fixtures(g).length-g.done.length-1<p.review.left)pressureLog(g,'本篇剩余场次不足，结局待复审。');
 if(!p.review&&!p.exit&&s.audit.includes('书面警告'))s.audit='高层关注 · 尚未进入正式复审。';
 if(p.review||p.exit)s.audit=p.exit?'复审失败，主帅离任。':`书面警告 · 复审 ${p.review.points}/${p.review.target} 分，剩 ${p.review.left} 场。`;
 m.final=[s.board,s.unity,s.authority,g.club.fans];
 m.log.push(...p.record.filter(v=>v.day===g.done.length).map(v=>v.line));
}
function pressureCommand(g,cmd){
 const k=cmd[2];
 if(cmd.length!==3||!Number.isInteger(k)||k<0||k>63)throw Error('无效管理指令');
 if(k<4)return startPressure(g,k);
 if(!g.pressure)throw Error('请先设置难度');
 if(k<7)return respondCrisis(g,k-4);
 throw Error('管理指令已失效');
}
