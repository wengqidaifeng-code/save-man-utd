// 各项为同人设计值，按位置加权。守门员单独使用扑救、手型、开球、反应、出击、站位。
const SQUAD={
 1:['拉门斯','GK',83,79,73,85,68,81,'门线救险'],
 12:['达洛','GK',75,72,69,78,63,73,'稳接高球'],
 22:['希顿','GK',73,76,71,76,48,80,'老将指挥'],
 45:['德莫特·米','GK',68,64,65,71,56,65,'快速出球'],
 2:['达洛特','RB',83,64,77,80,76,79,'内收接应'],
 3:['马兹拉维','RB',79,65,80,83,81,74,'小范围摆脱'],
 4:['德利赫特','CB',72,59,66,69,86,87,'正面封堵'],
 5:['马奎尔','CB',56,61,72,68,83,88,'禁区制空'],
 6:['利桑德罗','CB',73,56,79,78,84,81,'左脚出球'],
 13:['多古','LB',88,65,73,78,72,81,'套边冲刺'],
 15:['约罗','CB',81,42,69,73,79,77,'回追补位'],
 23:['卢克·肖','LB',75,59,82,80,79,78,'弧线传中'],
 26:['海文','CB',77,38,67,69,74,75,'贴身卡位'],
 41:['阿马斯','LB',78,46,70,74,65,64,'边线接力'],
 8:['B 费','CAM',73,86,92,86,66,78,'手术刀直塞'],
 17:['安德雷·桑托斯','CM',75,74,79,80,77,80,'后插上'],
 18:['蒂勒曼斯','CM',64,81,86,83,74,74,'远程调度'],
 20:['巴莱巴','CDM',82,63,76,81,80,85,'带球破压'],
 25:['乌加特','CDM',73,52,74,76,82,83,'扫荡拦截'],
 37:['梅努','CM',74,70,82,86,75,76,'转身摆脱'],
 38:['杰克·弗莱彻','CAM',73,66,74,74,54,62,'穿线传球'],
 39:['泰勒·弗莱彻','CM',71,60,71,72,64,65,'节奏转换'],
 7:['芒特','CAM',77,78,83,82,66,75,'无球压迫'],
 9:['拉什福德','LW',91,84,79,85,43,74,'纵深爆破'],
 10:['库尼亚','CAM',84,84,81,87,51,80,'后撤持球'],
 11:['齐尔克泽','ST',72,79,77,84,34,82,'支点回做'],
 16:['阿马德','RW',87,78,81,88,55,66,'内切低射'],
 19:['姆贝乌莫','RW',89,85,80,84,51,81,'斜插肋部'],
 30:['谢什科','ST',87,83,68,78,41,85,'空中支点'],
 31:['谢伊·莱西','RW',81,68,72,80,38,58,'变速过人']
};
const POS=['GK','RB','CB','CB','LB','CDM','CM','CAM','LW','ST','RW'];
const POOL=[[1,22,12,45],[2,3],[4,5,15,26],[6,15,5,26],[23,13,41],[20,25],[37,18,17,39],[8,7,10],[9,10],[11,19,10],[19,16,31]];
const numbers=Object.keys(SQUAD).map(Number);
const bound=(v,min=0,max=100)=>Math.min(max,Math.max(min,v));
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length;
function overall(n,values=null){
 const [,pos,...stats]=SQUAD[n];
 const weights=pos==='GK'?[3,2,1,3,0,2]:pos==='CB'?[1,0,1,0,5,3]:pos.endsWith('B')?[2,0,2,1,3,2]:
 pos==='CDM'?[1,0,2,1,3,3]:pos==='CM'?[1,1,3,2,2,1]:pos==='CAM'?[1,2,4,3,0,0]:pos==='ST'?[2,4,0,2,0,2]:[3,3,1,3,0,0];
 return Math.round(weights.reduce((s,w,i)=>s+w*(values||stats)[i],0)/weights.reduce((a,b)=>a+b));
}
const PRESS=['回收','均衡','高压'], DRILLS=['恢复','配合','射门'];
function initClub(seed){
 const squad={};
 for(const n of numbers)squad[n]={energy:n===30?35:82+Math.floor(roll(seed,910,n)*19),mood:54+Math.floor(roll(seed,911,n)*24),form:Math.floor(roll(seed,912,n)*3)-1,mins:0,goals:0};
 return {squad,fans:43,orders:[],news:[],history:[]};
}
function teamChoices(g,i){
 if(g.staff)return eligible(g,i);
 if(g.role!=='coach')return [POOL[i][0]];
 return POOL[i];
}
function suggested(g){
 const lineup=[];
 for(let i=0;i<11;i++){
  const rating=n=>overall(n)+readiness(g.club.squad[n])*.72;
  const options=teamChoices(g,i).filter(n=>!lineup.includes(n));
  lineup.push(options.sort((a,b)=>rating(b)-rating(a))[0]);
 }
 return [1,0,...lineup];
}
function readiness(p){return (p.energy-85)*.43+(p.mood-65)*.18+p.form*3}
function clubGate(g,m){
 const c=g.club;g.current=m;
 if(['P13','P14'].includes(m.id)&&c.news.length===(m.id==='P13'?0:1)){g.screen='news';return true}
 const order=c.orders[g.done.length];
 if(!order){g.screen='camp';return true}
 const [press,drill,...xi]=order;
 Object.assign(m,{xi,press,drill,changes:[]});
 return false;
}
function clubDecision(g,input){
 const c=g.club;
 if(g.screen==='camp'){
  if(!Array.isArray(input)||input.length!==13||!input.every(Number.isInteger))throw Error('阵容格式错误');
  const [press,drill,...xi]=input;
  if(!PRESS[press]||!DRILLS[drill]||new Set(xi).size!==11||!xi.every((n,i)=>teamChoices(g,i).includes(n)))throw Error('无效首发');
  c.orders.push(input.slice());
  for(const n of xi){
   const p=c.squad[n];p.energy=bound(p.energy+[7,-2,-5][drill]);p.mood=bound(p.mood+[0,4,0][drill]);
  }
 }else{
  if(![0,1,2].includes(input))throw Error('无效回应');
  const event=bulletin(g),[title,effect,mood,fans,energy]=event.options[input];
  c.news.push(input);c.fans=bound(c.fans+fans);
  for(const p of Object.values(c.squad)){p.mood=bound(p.mood+mood);p.energy=bound(p.energy+energy)}
  c.history.push({id:g.current.id,title,effect});
 }
 openMatch(g);
}
function bulletin(g){
 if(g.current.id==='P14')return {
  title:'大巴堵在卡灵顿',photo:104,place:'卡灵顿训练基地入口',
  fact:'12 月 5 日，抗议俱乐部所有权的球迷拦住曼联大巴。主场对考文垂的开球时间推迟至当地 16:35。',
  source:'https://www.theguardian.com/football/2026/dec/05/manchester-united-players-blocked-from-leaving-training-ground-before-coventry-game-protest',
  body:(g.club.fans<45?'车外有人举起一张印着积分榜的纸。':'人群里有孩子隔着车窗冲球员挥手。')+'车里，队友已经第二次系紧鞋带。随队联络员问，接下来怎么安排？',
  options:[
   ['请队长和球迷代表通话','队长答应把球迷的诉求带给俱乐部，车上热身时间缩短。',3,12,-5],
   ['留在车上，按小组重排热身','活动开了腿脚。车窗一直关着，场外有些失望。',-3,-6,8],
   ['全队一起给远道而来的球迷录音','队友们终于放下手机，跟着队长唱完一段看台歌。',9,3,-3]
  ]};
 const prev=g.done.at(-1),[a,b]=prev?scoreOf(prev):[0,4];
 return {title:b-a>=3?'终场前，座椅先红了':a>b?'留下来的人':'客队看台散了，主队还在等',photo:110,place:'曼联球迷',
  fact:'11 月 28 日，曼联在主场 0–4 不敌布伦特福德，部分球迷提前离场，终场响起嘘声。',
  source:'https://abcnews.com/Sports/wireStory/jeers-man-united-after-4-0-rout-pochettino-138500886',
  body:`你的时间线 · 主场 ${a}–${b}。`+(b-a>=3?'空座位一排排露出来。通道口，一个小球迷还举着围巾。':a>b?'看台喊起了队歌。还有几分钟就要赶回基地。':'球迷还在等一个交代。有人提议把赛后复盘搬到场边。'),
  options:[
   ['绕场致意，给小球迷签名','看台接过围巾，恢复课晚了十分钟。',3,9,-4],
   ['先回更衣室，让年轻人发言','老将留下来听完，混采区的记者扑了空。',8,-4,0],
   ['取消加练，全队提早休息','明天能多跑几趟，今晚的评论区先别打开。',-4,-7,8]
  ]};
}
function onPitch(m,t){
 const xi=m.xi.slice();
 for(const [at,i,n] of m.changes)if(t>at)xi[i]=n;
 return xi;
}
function changePlayers(g,m,index){
 if(!m.xi||g.role!=='coach')return;
 const first=!m.actions.length;
 function rotate(at,i,fixed){
  const n=fixed||POOL[i].find(n=>!m.xi.includes(n)&&!m.changes.some(x=>x[2]===n));
  if(n)m.changes.push([at,i,n]);
 }
 if(['P13','P14'].includes(m.id)&&first&&!index)rotate(60,7,38);
 if(m.id==='U05'&&first&&!index){rotate(45,6);rotate(45,4)}
 if(m.id==='P12'){
  if(first){rotate(55,1);rotate(55,6);rotate(66,4);rotate(66,2)}
  else rotate(74,index?10:5);
 }
}
function drain(m,i){return (i===0?12:[28,38,52][m.press])}
function clubPower(g,m,t){
 const xi=onPitch(m,t),ps=g.club.squad;
 const power=xi.map((n,i)=>{
  const entry=m.changes.find(x=>x[2]===n)?.[0]||0;
  const left=ps[n].energy-drain(m,i)*(t-entry)/90;
  return readiness(ps[n])-Math.max(0,53-left)*.75;
 });
 const attack=mean(xi.slice(5).map((n,j)=>{
  const s=SQUAD[n];return (.24*s[2]+.41*s[4]+.35*s[5]-80+power[j+5])*.0034;
 }));
 const defence=mean(xi.slice(1,6).map((n,j)=>{
  const s=SQUAD[n];return (.17*s[2]+.55*s[6]+.28*s[7]-80+power[j+1])*.0035;
 }));
 const crowd=SEASON[m.id].home?(g.club.fans-50)*.00065:0;
 const press=m.press-1;
 return {xi,up:attack+press*.047+crowd+(m.drill===1 ? .024 : 0),
  risk:-defence+press*.032-(m.drill===1 ? .013 : 0),power};
}
function finishShot(m,team,side,z,rnd){
 const i=z===2&&rnd(6)<.32?2: [7,8,9,9,10,6][Math.floor(rnd(7)*6)];
 const n=team.xi[side?0:i],s=SQUAD[n];
 const skill=side?(s[2]+s[3]+s[5]+s[7])/4:z===2?(s[7]+s[3])/2:s[3];
 const boost=(skill-(side?80:78))*.007+team.power[side?0:i]*.008+(!side&&m.drill===2 ? .105 : 0);
 return [rnd(2)/bound(1+(side?-boost:boost),.54,1.48),side?null:n];
}
function settleClub(g,m){
 const c=g.club,[a,b]=scoreOf(m),result=Math.sign(a-b);
 const minutes={},scorers={};
 m.xi.forEach((n,i)=>minutes[n]=90);
 for(const [at,i,n] of m.changes){minutes[m.xi[i]]=at;minutes[n]=90-at}
 for(const s of m.shots)if(s.scorer&&s.outcome==='进球')scorers[s.scorer]=(scorers[s.scorer]||0)+1;
 const gap={P11:3,U05:3,P12:4,P13:3,P14:3,U06:5,P15:0}[m.id];
 c.fans=bound(c.fans+result*8);
 const rows=[];
 for(const n of numbers){
  const p=c.squad[n],mins=minutes[n]||0,goals=scorers[n]||0;
  const slot=m.xi.includes(n)?m.xi.indexOf(n):m.changes.find(x=>x[2]===n)?.[1];
  const used=mins?Math.round((drain(m,slot)+(slot?g.load*2:0))*mins/90):0;
  const end=bound(p.energy-used);
  p.energy=bound(end+gap*(mins?10:13));
  p.mins+=mins;p.goals+=goals;
  p.mood=bound(p.mood+result*(mins?6:2)+(mins?1:-2)+goals*4);
  const rating=bound(6.3+result*.45+goals*1.25+(slot<=5&&!b ? .65 : 0)+roll(m.seed,960,n)*1.4-.7+p.form*.16,4,10);
  p.form=bound(mins?p.form+(rating>=7?1:rating<6?-1:0):p.form-Math.sign(p.form),-2,2);
  if(mins)rows.push({n,mins,goals,end,rating:rating.toFixed(1)});
 }
 m.ratings=rows.sort((a,b)=>b.rating-a.rating);
 m.terrace=scorers[5]?'中卫只是工位，九号才是归宿。':a>b&&m.id==='P14'?'大巴晚到了，三分准点签收。':a>b&&a<b+2?'监护仪先别拔，下轮还得用。':a>b?'今晚先把保级计算器关机。':a===b?'一分到手，积分榜刷新了八遍。':+totals(m,0)[2]>+totals(m,1)[2]?'预期进球赢了，预期积分能到账吗？':'下一场发布会，争取先扳一个。';
}
