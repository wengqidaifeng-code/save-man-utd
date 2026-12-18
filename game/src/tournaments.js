// 赛程分支只记录在对应存档。相同比赛键始终描述同一对阵，包括主客和改期。
const modern=g=>g?.career?.edition===8;
const UEFA_ROUNDS=['附加赛','十六强','八强','半决赛','决赛'];
const FA_ROUNDS=['第三轮','第四轮','第五轮','八强','半决赛','决赛'];
const CUP_DATES={
 F:[['01.10'],['02.13'],['03.06'],['04.03'],['04.24'],['05.22']],
 K:[['01.13','02.03'],['03.21']],
 U:[['02.17','02.24'],['03.10','03.17'],['04.07','04.14'],['04.28','05.05'],['06.05']]
};
const TROPHIES={F:'足总杯',K:'联赛杯',U:'欧冠'};
const MANCHESTER=EURO_TEAMS.indexOf('曼联');
const FA_POWER=Object.fromEntries(Object.entries(LEAGUE_NAMES).map(([id,name])=>[name,POWER[id]]));
const clubStrength=name=>EURO_POWER[EURO_TEAMS.indexOf(name)]||FA_POWER[name]||(['狼队','西汉姆联','南安普顿','伯恩利','谢菲联','米德尔斯堡','莱斯特城','西布朗'].includes(name)?69:58);
function euroTable(g,current=null){
 const united=games(g).filter(m=>/^U0[1-8]$/.test(m.id));
 if(current&&!united.includes(current))united.push(current);
 const rows=EURO_TEAMS.map((name,id)=>({name,id,p:0,w:0,l:0,d:0,gf:0,ga:0,gd:0,pts:0,away:0,aw:0,rivals:[]}));
 for(let i=0;i<united.length*18;i++){
  const [h,a,x,y]=EURO_GAMES[i],u=united[Math.floor(i/18)];
  let score=[x,y];
  if(h===MANCHESTER||a===MANCHESTER)score=h===MANCHESTER?scoreOf(u):[...scoreOf(u)].reverse();
  else if(x===undefined){
   const edge=(EURO_POWER[h]-EURO_POWER[a])*.049;
   const goals=(mu,j)=>Array.from({length:14},(_,k)=>roll(g.seed,6200+i,k+j)<bound(mu,.4,3.6)/14).filter(Boolean).length;
   score=[goals(1.66+edge,0),goals(1.32-edge,16)];
  }
  for(const [id,v,other] of [[h,0,a],[a,1,h]]){
   const t=rows[id],f=score[v],c=score[1-v];
   t.p++;t.rivals.push(other);t.gf+=f;t.ga+=c;t.gd+=f-c;t.pts+=points([f,c]);
   t[f>c?'w':f<c?'l':'d']++;
   if(v){t.away+=f;t.aw+=+(f>c)}
  }
 }
 for(const t of rows)t.tie=['pts','gd','gf'].map(k=>t.rivals.reduce((sum,i)=>sum+rows[i][k],0));
 rows.sort((a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf||b.away-a.away||b.w-a.w||b.aw-a.aw||b.tie[0]-a.tie[0]||b.tie[1]-a.tie[1]||b.tie[2]-a.tie[2]||a.id-b.id);
 rows.forEach((t,i)=>t.rank=i+1);
 return {rows,team:rows.find(t=>t.id===MANCHESTER)};
}
// 固定本局签位，模拟其余对阵。只有曼联晋级才把下一轮对手加入赛程。
function knockoutRoute(g,kind,rows){
 const path=[];
 let turn=0;
 const chance=()=>roll(g.seed,7500+kind.charCodeAt(0),turn++);
 const shuffle=items=>{
  const list=items.slice();
  for(let i=list.length-1;i>0;i--){
   const j=Math.floor(chance()*(i+1));
   [list[i],list[j]]=[list[j],list[i]];
  }
  return list;
 };
 const tie=(a,b,stage,firstHome=false)=>{
  if(a==='曼联'||b==='曼联'){
   path.push({opp:a==='曼联'?b:a,stage,firstHome:a==='曼联'?firstHome:!firstHome});
   return '曼联';
  }
  return chance()<bound(.5+(clubStrength(a)-clubStrength(b))*.021,.05,.95)?a:b;
 };
 const round=(teams,stage,firstHome)=>teams.flatMap((name,i)=>i%2?[]:[tie(name,teams[i+1],stage,firstHome)]);
 if(kind==='F'){
  let teams=FA_DRAW;
  for(let i=0;i<6;i++)teams=shuffle(round(teams,i,true));
 }else if(kind==='K'){
  const semis=shuffle(['曼联',tie('水晶宫','桑德兰'),tie('利物浦','伯恩茅斯'),tie('弗利特伍德','埃弗顿')]);
  round(round(semis,0,true),1,true);
 }else{
  // 欧冠按名次两两分组抽签，9/10 对 23/24，直到 15/16 对 17/18。
  const names=rows.slice(0,24).map(t=>t.name);
  const seeds=names.flatMap((name,i)=>i%2?[]:shuffle([name,names[i+1]]));
  const last16=seeds.slice(0,8).map((team,i)=>{
   const winner=tie(seeds[15-i],seeds[16+i],0);
   return tie(team,winner,1);
  });
  const tree=[0,7,3,4,1,6,2,5].map(i=>last16[i]);
  round(round(round(tree,2,false),3,false),4,true);
 }
 return path;
}
function addFixture(g,id,s,pattern){
 if(!SEASON[id]){
  const rival=pattern||OPP_PLANS[Math.floor(clubStrength(s.opp))%6];
  RIVALS[id]=rival;
  SEASON[id]={span:[45,76,94],clock:['中场','76′'],weak:['cover','attack','attack','attack','control','control'][rival[2]],factor:(clubStrength(s.opp)+(s.neutral?0:s.home?-3:4))/78,clue:`对方${rival[0]}，先试${SHAPES[rival[2]][0]}。中场提防${rival[1]}。`,...s};
 }
 const list=g.career.calendar;
 if(!list.includes(id))list.push(id);
 list.sort((a,b)=>matchDay(a)-matchDay(b));
}
function bookRound(g,kind){
 const c=g.career,draw=c.paths[kind].shift();
 const {stage,opp,firstHome}=draw,dates=CUP_DATES[kind][stage],two=dates.length===2;
 const label=(kind==='U'?UEFA_ROUNDS:kind==='F'?FA_ROUNDS:['半决赛','决赛'])[stage];
 const neutral=kind==='F'?stage>=4:!two;
 const final=stage===CUP_DATES[kind].length-1;
 // 决赛或半决赛撞上联赛时，先移动对应的联赛，保证轮次先后顺序。
 const collision={'03.21':['P30','03.24'],'04.24':['P33','04.21'],'05.22':['P37','05.19']}[dates[0]];
 if(collision){
  const [old,date]=collision,index=c.calendar.indexOf(old);
  if(index>=0){
   c.calendar.splice(index,1);
   addFixture(g,old+'_moved',{...SEASON[old],date,moved:SEASON[old].date},RIVALS[old]);
   c.movesLog.push(`${TROPHIES[kind]}${label}撞期 · 对${SEASON[old].opp}的英超改至 ${date}`);
  }
 }
 dates.forEach((date,i)=>{
  const home=i?!firstHome:firstHome,leg=two?i+1:0;
  const id=`${kind}X${stage}_${leg}_${home?1:0}_${opp}`;
  addFixture(g,id,{comp:TROPHIES[kind],date,opp,home,leg,final,neutral,stage,roundName:label+(two?i?'次回合':'首回合':''),base:null});
 });
 c.status[kind]=`${label} · ${opp}`;
}
function initKnockouts(g){
 const c=g.career;
 c.paths={F:knockoutRoute(g,'F'),K:knockoutRoute(g,'K'),U:[]};
 c.titles=[];c.movesLog=[];c.status={U:'联赛阶段',K:'第三轮',F:''};
 bookRound(g,'F');
}
function firstLeg(g,m){
 const s=SEASON[m.id];
 return g.done.find(t=>{const x=SEASON[t.id];return x.comp===s.comp&&x.stage===s.stage&&x.leg===1});
}
function trophyGate(g,m){
 const c=g.career,s=SEASON[m.id],kind=m.id[0];
 if(roundOf(m.id))return;
 if(kind==='U'&&!s.roundName){
  if(m.id!=='U08')return;
  const {rows,team}=euroTable(g,m);
  if(team.rank<=24){
   c.paths.U=knockoutRoute(g,'U',rows);bookRound(g,'U');
  }else c.status.U='联赛阶段出局';
  m.verdict=`联赛阶段第 ${team.rank} 名 · ${team.pts} 分。${team.rank<=8?'直通十六强。':team.rank<=24?'进入附加赛。':'欧战止步。'}`;
 }else if(kind==='K'&&!s.roundName){
  cupGate(g,m);
  if(m.id==='K05'&&c.cup.startsWith('晋级四强'))bookRound(g,'K');
  else c.status.K=c.cup;
  m.verdict=`${m.pens?'点球 '+m.pens.join('–')+' · ':''}联赛杯${c.status.K}`;
 }else if(s.leg===1){
  m.verdict=`首回合 ${scoreOf(m).join('–')}，次回合见分晓。`;
 }else{
  const prior=s.leg===2?scoreOf(firstLeg(g,m)):[0,0];
  const aggregate=()=>scoreOf(m).map((v,i)=>v+prior[i]);
  const level=()=>{const [a,b]=aggregate();return a===b};
  if(level()){
   m.extra=true;
   m.log.push('常规时间战平，进入加时。加时体能消耗计入赛后负荷。');
   simulate(g,m,90,105,null);simulate(g,m,105,120,null);
   m.minute=120;
   if(level())m.pens=penalty(m.seed);
  }
  const total=aggregate(),score=m.pens||total,win=score[0]>score[1];
  m.aggregate=total;
  if(!win)c.status[kind]=s.roundName.replace('次回合','')+'止步';
  else if(s.final){c.titles.push(s.comp);c.status[kind]='冠军'}
  else bookRound(g,kind);
  m.verdict=`${s.leg?'总比分 ':''}${total.join('–')}${m.extra?'（加时）':''}${m.pens?' · 点球 '+m.pens.join('–'):''}。${win?s.final?'捧起'+s.comp+'！':'晋级'+c.status[kind]+'。':s.comp+'出局。'}`;
 }
 if(m.verdict)m.log.push(m.verdict);
}

function tieChoice(g,m,s,phase){
 const previous=s.leg===2?scoreOf(firstLeg(g,m)):[0,0];
 const [us,them]=scoreOf(m).map((v,i)=>v+previous[i]),behind=us<them,lead=us>them;
 const context=s.leg===1?'首回合打平也会进入次回合。':s.leg===2?`首回合 ${previous.join('–')}，目前总比分 ${us}–${them}。没有客场进球优势。`:'单场定胜负。';
 const extra=s.leg!==1&&us===them?'平局将进入加时，体能要扛 120 分钟。':'';
 const venue=s.neutral?(m.id[0]==='U'?'马德里大都会球场':'温布利'):(s.home?'老特拉福德':'客场');
 const plan=behind?'需要进球，边后卫已经向前压。':lead?'对方派人盯住后腰，准备抢第二点。':'对面还没有让出中路。';
 const title=phase?lead?'把时间留在角旗区？':behind?'禁区里还缺一个人':'最后一次冒险？':`${s.comp}${s.roundName} · ${venue}`;
 const cautious=behind?choice('十号位回撤再打身后','control','edge','串起中场','少一个禁区接应点','从中路重新组织。'):
 choice(lead?'多留一个人防反击':'中场控球，等对手前压','cover','guard','保护第二点','让出对方半场','中场加了一道保护。');
 const attack=choice(phase&&behind?'中卫也去争顶':'两翼包抄后点','attack','box','多一名抢点球员','回追需要更多体能','弱侧球员进入禁区。');
 return pair(title,`${context}${extra}${plan}`,cautious,attack);
}
