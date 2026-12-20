// 0.6 的赛程按输入重演。0.5 和旧版沿用原来的结算路径。
const SHAPES=[
 ['中位封中','4-4-2','前腰顶到锋线挡后腰，双中场合围。','放出边路，远端盯人吃紧。',-.016,-.045,5,6],
 ['单侧围抢','4-2-3-1','边锋封线，十号锁住回传。','被斜长传越过时，身后就是空地。',.036,.027,10,7],
 ['左侧过载','4-3-3','左卫套上，左中场和边锋交叉。','右路留守，禁区少一个抢点人。',.028,.014,4,8],
 ['双点冲击','4-2-4','前腰前插当二前锋，提前传中抢二点。','中场少一人，对手能直接带球冲线。',.069,.078,7,9],
 ['三人出球','3-4-2-1','后腰回落成三中卫，边卫推高。','翼卫被压回去时，前场会断线。',.005,-.021,5,2],
 ['控球守势','4-1-4-1','保留中锋接应，传到弱侧拖慢节奏。','失去纵深，落后时追分困难。',-.072,-.066,6,9]
];
const RIVALS={
 P11:['双锋堵住中卫出球','两翼收窄，逼翼卫回传',4,2],
 U05:['两侧拉满宽度','后腰补进后卫线，放空弧顶',1,3],
 P12:['长传中锋，抢后点','边锋内收抢第二落点',0,4],
 P13:['两名前锋追着出球跑','边锋封住两名翼卫',4,5],
 P14:['边卫压得很高','后腰回撤，双中卫守住禁区',3,1],
 U06:['丢球后就地反抢','右中场回撤，堵左侧走廊',2,5],
 P15:['禁区堆人，弧顶空着','边路提速，抢后点落球',2,3]
};
const TASKS=[
 ['理疗恢复','最疲惫的两名首发各恢复 6 点体能。'],
 ['定位球','首个后点争顶增加一次跑位优势。'],
 ['防线合练','首发中卫增加默契，首次后点传中有人补位。'],
 ['录像分析','提前看到对方中场调整，减轻被针对的损失。'],
 ['私人谈话','与首发队长约好 70′ 前换下。兑现提升权威，失信影响士气。'],
 ['专项训练','本场打法熟练度 +1，参与的两名球员体能 −4。'],
 ['队友聚餐','缓和更衣室关系，凝聚 +6，最低士气的三人 +6。'],
 ['公开承诺','公开承诺本场不败。成功提升高层信任，失利会遭追问。']
];
const WEEKS={P11:0,U05:1,P12:1,P13:2,P14:2,U06:3,P15:3};
const WEEK_LABELS=['11.16–22','11.23–29','11.30–12.06','12.07–13'];
const staffSlots=[[1,12,22,45],[2,3,15,41],[4,5,15,26,6],[6,15,5,26,4,23],[23,13,41,3,2],[20,25,17,18,37],[37,18,17,39,7,25],[8,7,10,38,18,39],[9,10,31,7,13,16],[11,19,10,9,7],[19,16,31,9,7]];
const compOf=id=>id[0]==='U'?'欧冠':id[0]==='K'?'联赛杯':id[0]==='F'?'足总杯':'英超';
const spanOf=m=>SEASON[m.id].span||[60,82,94];
const flagged=(mask,i)=>!!(mask&(1<<i));
const selectedTasks=mask=>TASKS.map((t,i)=>i).filter(i=>flagged(mask,i));
const pairKey=(a,b)=>[a,b].sort((x,y)=>x-y).join('-');
function createStaff(g){
 g.staff={moves:[],weeks:[0,0,0,0],authority:55,unity:50,board:48,links:{},familiar:[1,2,0,0,1,1],audit:'',debrief:''};
 for(const n of numbers){
  const p=g.club.squad[n];
  Object.assign(p,{injury:0,ban:{英超:0,欧冠:0},yellow:{英超:[2,25].includes(n)?4:[4,6,20].includes(n)?3:n%3,欧冠:n===6?3:n%2},assists:0,streak:0});
 }
}
function ruledOut(g,n,id=g.current.id){
 if(n===g.hero?.n&&g.role==='rookie'&&compOf(id)==='欧冠')return '欧冠未报名';
 if(g.career)return careerRestriction(g,n,id);
 const p=g.club.squad[n],comp=compOf(id);
 if(n===30)return '伤停观察';
 if(p.injury)return '伤停 '+p.injury+' 场';
 if(p.ban[comp])return comp+'停赛';
 if(comp==='欧冠'&&[38,39,41,45].includes(n))return '欧冠未报名';
 return '';
}
function eligible(g,i){
 if(g.hero?.origin>=0&&pathSlot(g)===i&&!ruledOut(g,g.hero.n))return [g.hero.n,...(g.career?careerPool(g,i):staffSlots[i].filter(n=>!ruledOut(g,n)))];
 if(g.career)return careerPool(g,i);
 return staffSlots[i].filter(n=>!ruledOut(g,n));
}
function autoXI(g,carry=true){
 const xi=[],previous=g.club.orders.at(-1)?.slice(2)||POOL.map(slot=>slot[0]);
 function fill(i){
  if(i===11)return true;
  const value=n=>overall(n)+readiness(g.club.squad[n])*.75+(carry&&previous?.[i]===n?100:0)+(POOL[i].includes(n)||g.career&&(RECRUITS[n]||n===30)?5:0)+(g.role==='player'&&n===8?100:0);
  for(const n of eligible(g,i).filter(n=>n!==g.hero?.n&&!xi.includes(n)).sort((a,b)=>value(b)-value(a))){
   xi.push(n);if(fill(i+1))return true;xi.pop();
  }
  return false;
 }
 if(!fill(0))throw Error('阵容不足');
 return g.hero?pathOrder(g,xi):xi;
}
function staffDraft(g){
 const prev=g.done.at(-1),mask=g.staff.weeks[g.career?teamWeek(g):WEEKS[g.current.id]];
 return [1,0,...autoXI(g),prev?.scheme??1,mask?0:1,0,0];
}
function planError(g,o){
 if(!Array.isArray(o)||o.length!==17||!o.every(Number.isInteger))return '备战安排不完整';
 const [press,drill]=o,xi=o.slice(2,13),[shape,mask,talk]=o.slice(13);
 if(!PRESS[press]||!DRILLS[drill]||!SHAPES[shape]||mask<0||mask>255||talk<0||talk>2||![0,1].includes(o[16]))return '安排不在范围内';
 const spent=g.staff.weeks[g.career?teamWeek(g):WEEKS[g.current.id]];
 if(mask&spent||selectedTasks(mask|spent).length>2)return '本周行动点不足或重复安排';
 if(flagged(mask,4)&&(g.role!=='coach'||xi[7]!==8))return '私人谈话需要主帅安排 B 费首发';
 if(new Set(xi).size!==11||!xi.every((n,i)=>eligible(g,i).includes(n)))return '存在重复、伤停或不合资格的球员';
 if(g.role!=='coach'&&autoXI(g).some((n,i)=>xi[i]!==n))return '首发由教练组决定';
 return '';
}
function weekly(g,o){
 const s=g.staff,ps=g.club.squad,xi=o.slice(2,13),[shape,mask,talk]=o.slice(13),log=[];
 const initial=[s.board,s.unity,s.authority,g.club.fans],issue=handleIssue(g,o,log);
 s.weeks[g.career?teamWeek(g):WEEKS[g.current.id]]|=mask;
 const targets=key=>xi.slice().sort((a,b)=>ps[a][key]-ps[b][key]);
 const names=ns=>ns.map(n=>SQUAD[n][0]).join('、');
 if(flagged(mask,0)){
  const ns=targets('energy').slice(0,2);
  for(const n of ns)ps[n].energy=bound(ps[n].energy+6);
  log.push('额外恢复 · '+names(ns));
 }
 if(flagged(mask,2))linkUp(s,xi[2],xi[3],2);
 if(flagged(mask,5)){
  const ns=SHAPES[shape].slice(6).map(i=>xi[i]);s.familiar[shape]=bound(s.familiar[shape]+1,0,6);
  for(const n of ns)ps[n].energy=bound(ps[n].energy-4);
  log.push('专项 · '+names(ns)+' 体能 −4');
 }
 if(flagged(mask,6)){
  s.unity=bound(s.unity+6);
  for(const n of targets('mood').slice(0,3))ps[n].mood=bound(ps[n].mood+6);
 }
 if(talk===1){
  for(const n of xi)ps[n].mood=bound(ps[n].mood+(ps[n].mood<60?7:1));
  s.unity=bound(s.unity+2);
 }else if(talk===2){
  for(const n of xi)ps[n].mood=bound(ps[n].mood+(ps[n].mood<60?-5:5));
 }
 s.pending={shape,mask,talk,log,issue,initial};
}
function linkUp(s,a,b,v=1){
 if(a&&b){const k=pairKey(a,b);s.links[k]=bound((s.links[k]||0)+v,0,8)}
}
function startStaffMatch(g,m){
 const {shape,mask,talk,log,initial,issue}=g.staff.pending;
 const [a,b,end]=spanOf(m);
 Object.assign(m,{scheme:shape,mask,talk,log,minute:0,off:{},cards:[],breaks:[],plans:[],usedAt:[],effects:[],dangers:[0,0],initial,issue});
 if(g.career)m.available=registered(g).filter(n=>!ruledOut(g,n));
 else if(g.staff.room)m.roomAvailable=roomRoster(g).filter(n=>!ruledOut(g,n));
 m.ticks=[...new Set([a,b,end,...(g.role==='coach'?[45,b<70?60:70]:[])])].sort((x,y)=>x-y);
 if(g.hero)pathMatch(g,m);
 m.plans.push([0,shape,m.press]);
 if(g.pressure)m.conditions=battleFactors(g,m);
 stepClock(g,m);
}
function stepClock(g,m,plan,index){
 const from=m.minute,to=m.ticks.find(t=>t>from);
 const startShots=m.shots.length;
 let proof=simulate(g,m,from,to,plan);
 if(plan&&g.hero)proof=pathAction(g,m,plan,proof,from,startShots,index,to);
 m.minute=to;
 if(g.hero&&plan&&!m.extra&&!m.actions.length)pathSub(g,m);
 if(spanOf(m).slice(0,2).includes(to))g.screen='match';
 else if(to<=90)g.screen='touch';
 if(from<45&&to>=45)m.log.push('半场 · 对方调整为'+RIVALS[m.id][1]);
 return proof;
}
function lineupAt(m,t){
 const xi=onPitch(m,t);
 for(const [k,min] of Object.entries(m.off))if(t>min)xi[+k]=0;
 return xi;
}
function activeXI(m){return lineupAt(m,m.minute+1)}
function playerSpell(m,n,limit=m.extra?120:90){
 const row=m.changes.find(c=>c[2]===n);
 const start=row?.[0]||0,i=row?.[1]??m.xi.indexOf(n);
 if(i<0||start>=limit)return {mins:0,drain:0,i};
 const max=m.extra?120:90;
 const end=Math.min(limit,max,m.off[i]??max,m.changes.find(c=>c[1]===i&&c[0]>start)?.[0]??max);
 let drain=0;
 m.plans.forEach(([t,shape,press],j)=>{
  const dt=Math.max(0,Math.min(end,m.plans[j+1]?.[0]??end)-Math.max(t,start));
  drain+=dt*(i===0?12:[28,38,52][press]+(SHAPES[shape].slice(6).includes(i)?4:0))/90;
 });
 return {mins:Math.max(0,end-start),drain:Math.round(drain),i};
}
function liveEnergy(g,m,n,t=m.minute){return bound(g.club.squad[n].energy-playerSpell(m,n,t).drain)}
function reservePool(g,i){
 const m=g.current;
 return eligible(g,i).filter(n=>!m.xi.includes(n)&&!m.changes.some(c=>c[2]===n));
}
function changesError(g,cmd){
 const m=g.current;
 if(!['match','touch'].includes(g.screen)||g.role!=='coach'||m.usedAt.includes(m.minute))return '本次调整已经完成';
 if(!Array.isArray(cmd)||cmd.length<3||cmd.length>13||cmd.length%2!==1||!cmd.every(Number.isInteger)||cmd[0]!==-1||!SHAPES[cmd[1]]||!PRESS[cmd[2]])return '调整指令异常';
 if(m.subs+(cmd.length-3)/2>5||cmd.length>3&&m.minute!==45&&m.windows>=3)return '没有足够的换人名额或窗口';
 const seen=new Set(),used=new Set();
 for(let j=3;j<cmd.length;j+=2){
  const i=cmd[j],n=cmd[j+1];
  if(!activeXI(m)[i]||seen.has(i)||used.has(n)||!reservePool(g,i).includes(n))return '同一人不能重复换入，红牌空位不能补人';
  seen.add(i);used.add(n);
 }
 return '';
}
function doChanges(g,cmd){
 const err=changesError(g,cmd);if(err)throw Error(err);
 const m=g.current,t=m.minute;
 m.usedAt.push(t);
 if(m.scheme!==cmd[1]||m.press!==cmd[2]){
  m.scheme=cmd[1];m.press=cmd[2];m.plans.push([t,m.scheme,m.press]);
  m.log.push(`${t}′ 改打${SHAPES[m.scheme][0]} · ${PRESS[m.press]}`);
 }
 const xi=activeXI(m);
 for(let j=3;j<cmd.length;j+=2){
  const i=cmd[j],n=cmd[j+1];
  m.changes.push([t,i,n]);m.subs++;
  m.log.push(`${t}′ ${SQUAD[xi[i]][0]} 下，${SQUAD[n][0]} 上`);
 }
 if(cmd.length>3&&t!==45)m.windows++;
 if(g.screen==='touch')stepClock(g,m);
}
function staffCard(g,m,c){
 if(g.role==='player'&&!activeXI(m).includes(8))return pair('队长在场边', 'B 费本场无法继续上阵。你可以把一条观察递给教练组。',choice('提醒后点补位','cover','guard','减少空位','只有部分队友听得到','教练组收到防守提醒。'),choice('建议转移到弱侧','control','wide','缓解中路压力','传递指令需要时间','队友尝试横向转移。'));
 if(g.role!=='coach')return c;
 const phase=m.actions.length;
 if(m.id==='U05'&&!phase)return pair('里斯本的半场','对面替补席上两匹快马正在热身。先在临场指挥中安排人员，再定下半场的第一段节奏。',
  choice('收窄两线','cover','guard','减少纵向空隙','让出边线','两个中场靠拢。'),
  choice('趁对手立足未稳','attack','press','抢开局','回追更费力','全队前提抢第一脚。'));
 if(m.id==='P12'&&phase)return pair('第二点还是纵深？',`还剩 ${5-m.subs} 人、${3-m.windows} 窗。后腰和边锋都望向教练席，换人由你在临场指挥里决定。`,
  choice('后腰保护落点','cover','guard','守住中路','禁区里少人','后腰留在弧顶。'),
  choice('边锋留高位','attack','wide','接第一脚反击','边卫需要保护','边锋顶住防线。'));
 if(['P13','P14'].includes(m.id)&&!phase){
  const played=playerSpell(m,38,m.minute).mins;
  return pair('那半小时，谁来扛？',`两场累计承诺 30 分钟，已经踢了 ${g.promise+played} 分钟。${activeXI(m).includes(38)?'弗莱彻在场上。':ruledOut(g,38)||'点临场指挥可检查替补名单。'} 下一个回合怎么打？`,
   choice('向前压住防线','attack','wide','争取边路一对一','后场少人保护','前腰贴向边线。'),
   choice('两线之间接球','control','edge','撑住中场','推进放缓','前腰回撤接球。'));
 }
 return c;
}
function noteEffect(m,k,msg){
 if(m.effects.includes(k))return false;
 m.effects.push(k);m.log.push(msg);return true;
}
function book(g,m,minute,slot){
 const xi=lineupAt(m,minute);
 if(roll(m.seed,slot,64)>.04+m.press*.022+(m.issue==='cards0'?-.024:m.issue==='cards1'?.018:0)+(m.scheme===1 ? .014 : 0))return;
 const i=[1,2,3,4,5,5,6,7,8,10][Math.floor(roll(m.seed,slot,65)*10)],n=xi[i];
 if(!n||minute>=(m.extra?120:90))return;
 if(g.career&&roll(m.seed,slot,68)<.015){
  const straight=roll(m.seed,slot,69)<.55?'破坏明显进球机会':'严重犯规';
  m.off[i]=minute;m.cards.push({n,minute,second:false,straight});
  m.log.push(`${minute}′ ${SQUAD[n][0]} ${straight}，直接红牌，少一人应战。`);return;
 }
 const second=m.cards.some(c=>c.n===n);
 if(second&&roll(m.seed,slot,66)>(g.career ? .19 : .26))return;
 if(second)m.off[i]=minute;
 m.cards.push({n,minute,second});
 m.log.push(`${minute}′ ${SQUAD[n][0]}${second?'两黄变红，少一人作战':'吃到黄牌'}`);
}
function planMatchup(m,scheme,t){
 const rival=RIVALS[m.id],counter=t>45;
 if(counter&&rival[2]===scheme)return flagged(m.mask,3)?-.008:-.044;
 if(!counter&&rival[2]===scheme||counter&&[0,1,5,0,2,4][rival[2]]===scheme)return .043;
 return rival[3]===scheme?-.023:0;
}
function staffPower(g,m,minute,slot){
 book(g,m,minute,slot);
 if(g.career&&!m.rivalOff&&minute<(m.extra?120:90)&&roll(m.seed,slot,70)<.00165){
  m.rivalOff=minute;
  m.log.push(`${minute}′ ${SEASON[m.id].opp}后卫拉倒单刀球员，直接红牌。`);
 }
 const xi=lineupAt(m,minute),s=g.staff,ps=g.club.squad;
 const power=xi.map((n,i)=>{
  if(!n)return -45;
  const fatigue=Math.max(0,55-liveEnergy(g,m,n,minute));
  return readiness(ps[n])-fatigue*.85-(POOL[i].includes(n)||g.career&&(RECRUITS[n]||n===30)?0:3)-(m.cards.some(c=>c.n===n)?4:0);
 });
 const attack=mean(xi.slice(5).map((n,j)=>n?(SQUAD[n][2]*.24+SQUAD[n][4]*.41+SQUAD[n][5]*.35-80+power[j+5])*.0034:-.28));
 const defence=mean(xi.slice(1,6).map((n,j)=>n?(SQUAD[n][2]*.17+SQUAD[n][6]*.55+SQUAD[n][7]*.28-80+power[j+1])*.0035:-.32));
 const shape=SHAPES[m.scheme],pair=shape.slice(6).map(i=>xi[i]),bond=s.links[pairKey(...pair)]||0;
 const know=((s.familiar[m.scheme]-1)*.005+bond*.003+(s.unity-50)*.00065)*(g.career ? .32 : 1);
 const fit=planMatchup(m,m.scheme,minute);
 const crowd=SEASON[m.id].home&&!SEASON[m.id].neutral?(g.club.fans-50)*(g.career ? .00034 : .00075):0;
 const press=m.press-1,short=xi.filter(n=>!n).length;
 const [a,b]=scoreOf(m);
 const rival=minute>=60?Math.sign(a-b):0;
 const change=m.plans.at(-1)[0],adapting=change&&minute-change<=9?(s.authority<55?.035:.012):0;
 const demand=m.talk===2?(minute<=25?.033:minute>70?-.025:0):0;
 let up=(m.issue==='far0'?-.023:m.issue==='tired0'&&minute<=25?-.04:m.issue==='cards1'?.016:0)+attack+press*.042+crowd+shape[4]+fit+know-adapting+disruption(short)+demand+(m.drill===1?.024:0);
 let risk=(m.issue==='cards0'?.015:0)-defence+press*.031+shape[5]-fit*.63-know+adapting+short*.024+rival*.042-(m.drill===1?.013:0);
 if(s.press)[up,risk]=pressPower(g,m,minute,xi,up,risk);
 if(g.hero?.pro)[up,risk]=proPower(g,m,minute,xi,up,risk);
 if(s.room)[up,risk]=roomPower(g,m,minute,xi,up,risk);
 // 长赛季对手会针对连续使用的阵型，场上优势也有上限。
 if(g.career){
  const repeats=g.done.slice(-4).filter(v=>v.scheme===m.scheme).length;
  const studied=Math.max(0,repeats-1)*.009-(m.rivalOff ? .068 : 0);
  up=bound(up,-.18,.095)-studied-.044;risk=bound(risk,-.088,.21)+studied+.058;
 }
 if(g.pressure)[up,risk]=battlePower(g,m,minute,xi,up,risk);
 return {xi,power,up,risk};
 function disruption(missing){return -missing*.03+rival*.018}
}
function staffFinish(g,m,team,minute,side,z,rnd){
 if(side)return finishShot(m,team,side,z,rnd);
 const pool=(z===2?[2,3,9,9,7]:[6,7,8,9,9,10,...(m.scheme===3?[7,9]:m.scheme===2?[8,8]:[])]).filter(i=>team.xi[i]);
 const i=pool[Math.floor(rnd(7)*pool.length)]??team.xi.findIndex(Boolean),n=team.xi[i];
 const a=SQUAD[n],skill=z===2?(a[7]+a[3])/2:a[3];
 const boost=(m.issue==='finish0'&&[8,9,10].includes(i)?.09:0)+(skill-78)*.007+team.power[i]*.008+(m.drill===2?.105:0);
 const support=[1,4,6,7,8,10].map(k=>team.xi[k]).filter(k=>k&&k!==n);
 return [rnd(2)/bound(1+boost,.54,1.48),n,support[Math.floor(rnd(8)*support.length)]];
}
function shapeChance(m,team,side,z,t){
 if(side&&m.issue==='far1'&&z===0)return .04;
 if(z!==2)return 0;
 if(!side&&flagged(m.mask,1)&&noteEffect(m,'set',`${t}′ 定位球演练 · 后点先启动，形成射门的机会增加。`))return .09;
 if(side&&flagged(m.mask,2)&&team.xi[2]===m.xi[2]&&team.xi[3]===m.xi[3]&&noteEffect(m,'cover',`${t}′ 中卫合练 · 两人守住后点，降低对手起脚机会。`))return -.1;
 return side&&m.issue==='far0'?-.085:side&&m.issue==='far1'?-.055:0;
}
