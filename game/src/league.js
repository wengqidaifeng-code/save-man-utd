// 以周次锁定快照，排名只看已结束的整轮，不把未来的比分带入当前存档。
const POWER={ARS:93,MCI:91,LIV:88,CHE:86,AVL:84,NEW:82,BHA:80,TOT:80,BRE:78,EVE:77,BOU:78,FUL:76,NFO:76,CRY:75,LEE:74,SUN:74,HUL:71,COV:70,IPS:71,MUN:80};
const leagueId=r=>r===10?'A10':'P'+String(r).padStart(2,'0');
const roundOf=id=>id==='A10'?10:id[0]==='P'?Number(id.slice(1,3)):0;
const dayNumber=date=>{
 const [mo,d]=date.split('.').map(Number);
 return Math.round((Date.UTC(mo>=8?2026:2027,mo-1,d)-Date.UTC(2026,7,17))/86400000);
};
const matchDay=id=>dayNumber(SEASON[id].date);
const SUMMER_MODE={name:'夏天重来',tag:'08.22 从零开始',intro:'从赫尔城客场开始。夏窗还剩十天，先顾第一场，还是把钱留给冬窗？打进欧冠决赛，赛季就踢到 6 月 5 日。',names:['一线队主帅','B 费 · 队长','青训中场 · 架空'],tasks:['掌控转会、续约和医疗计划。可逐场执教，也能交给助教。','以队长视角参与整季，转会与合同只供查阅。','从第一次随队出征开始。欧战未报名，只能提供观察。']};
MODES.summer=SUMMER_MODE;
const CUP_DATA={
 U01:['09.10','萨巴赫',true,[4,0],.77],U02:['10.13','马德里竞技',false,[0,2],1.21],U03:['10.21','科莫',false,[1,4],1.07],
 U04:['11.03','罗马',true,[3,2],1.08],U07:['01.20','拜仁慕尼黑',true,null,1.29],U08:['01.27','比利亚雷亚尔',false,null,1.08],
 K03:['09.16','布莱顿',true,[2,3],1.02],K04:['10.28','曼城',false,null,1.26],K05:['12.15','布拉德福德',true,null,.72]
};
const MEETINGS={
 P01:['长球开到两线之间','边翼收窄抢二点',0,3],P02:['低位防守，丢球后压上','双人封住边线',2,5],
 P03:['压上争抢高球','撤掉后腰打双锋',0,1],U01:['密集防守，边路留人','直塞找中卫身后',3,4],
 P04:['门将参与传导','边中卫持球推进',1,3],K03:['边路连续套上','双前锋争后点',1,5],
 P05:['前锋盯门将出球','边路锁回传',4,5],P06:['高位逼抢节奏很快','回收反击',4,1],
 U02:['收紧禁区守低位','收第二落点',2,1],P07:['边路持续对抗','打身后找单刀',1,3],
 U03:['拉开边线转移','连续冲击后腰',0,3],P08:['前场压迫回传','反抢第一脚',4,5],
 K04:['短传诱导前压','斜传打弱侧',0,1],P09:['边锋等反击','后腰前插打身后',5,3],
 U04:['中卫守住第一点','改为双后腰',2,3],A10:['锋线埋伏反击','门前堆高点',0,3],
 K05:['争顶后抢第二点','用两翼拖住边卫',0,3],P16:['弧顶传切','底线倒三角',0,3],
 U07:['前场换位压迫','两翼直冲肋部',4,3],U08:['双线间斜传','后腰前压反抢',0,5]
};
const SUMMER_FIXTURES=[];
for(const [round,date,h,a,x,y] of LEAGUE_GAMES){
 if(h!=='MUN'&&a!=='MUN')continue;
 const home=h==='MUN',opp=home?a:h,id=leagueId(round);
 SUMMER_FIXTURES.push(id);
 if(SEASON[id])continue;
 SEASON[id]={date,home,opp:LEAGUE_NAMES[opp],comp:'英超',base:x===undefined?null:home?[x,y]:[y,x],factor:(POWER[opp]+(home?-3:4))/78};
}
for(const [id,[date,opp,home,base,factor]] of Object.entries(CUP_DATA)){
 SEASON[id]={date,home,opp,base,factor,comp:id[0]==='K'?'联赛杯':'欧冠'};
 if(!['K04','K05'].includes(id))SUMMER_FIXTURES.push(id);
}
SUMMER_FIXTURES.push('U05','U06');
SUMMER_FIXTURES.sort((a,b)=>matchDay(a)-matchDay(b));

const OPP_PLANS=[['中路短传渗透','拉边抢后点',0,3],['两翼套上','长传找远端',1,2],['右路前压','边翼回收到后场',2,4],['双中卫站位靠前','后腰沉入防线',3,0],['双前锋高压','边锋紧盯翼卫',4,5],['低位等反击','边锋内切围抢',5,3]];
for(const id of [...SUMMER_FIXTURES,'K04','K05']){
 const m=SEASON[id];if(m.clue)continue;
 const r=MEETINGS[id]||OPP_PLANS[(roundOf(id)+m.opp.length*3)%6];
 RIVALS[id]=r;
 m.weak=['cover','attack','attack','attack','control','control'][r[2]];
 m.clue=`${m.opp}习惯${r[0]}。教练建议试试${SHAPES[r[2]][0]}，注意${SHAPES[r[2]][3]}`;
 m.span=[45,76,94];m.clock=['中场','76′'];
}

const TEAM_WEEKS=Array.from({length:43},(_,i)=>{
 const fmt=k=>new Date(Date.UTC(2026,7,17+k)).toISOString().slice(5,10).replace('-','.');
 return fmt(i*7)+'–'+fmt(i*7+6);
});
function teamWeek(g){return g.career?Math.floor(matchDay(g.current.id)/7):WEEKS[g.current.id]}
function leagueRound(g){
 return Math.max(g.mode==='seven'?10:g.mode==='rescue'?12:0,...games(g).map(m=>roundOf(m.id)));
}
function simulatedFixture(seed,n,h,a){
 const sample=(mu,side)=>{
  let v=0;
  for(let i=0;i<14;i++)if(roll(seed,3400+n,side*16+i)<mu/14)v++;
  return v;
 };
 const gap=(POWER[h]-POWER[a])*.048;
 return [sample(bound(1.55+gap,.42,3.4),0),sample(bound(1.23-gap,.35,3.1),1)];
}
function leagueSnapshot(g,through=leagueRound(g),baseline=false){
 const t={},matches=[],played={};
 for(const id in LEAGUE_NAMES)t[id]={id,p:0,w:0,d:0,l:0,gf:0,ga:0,gd:0,pts:0,form:[]};
 if(!baseline)for(const m of games(g))if(roundOf(m.id))played[roundOf(m.id)]=scoreOf(m);
 for(let i=0;i<through*10;i++){
  let [r,date,h,a,x,y]=LEAGUE_GAMES[i];
  const changed=played[r]&&(h==='MUN'||a==='MUN');
  if(changed)[x,y]=h==='MUN'?played[r]:[...played[r]].reverse();
  else if(x===undefined)[x,y]=simulatedFixture(g.seed,i,h,a);
  matches.push({r,date,h,a,x,y});
  for(const [key,f,c] of [[h,x,y],[a,y,x]]){
   const v=t[key];v.p++;v.gf+=f;v.ga+=c;v.gd+=f-c;v.pts+=points([f,c]);
   const res=f>c?'w':f===c?'d':'l';v[res]++;v.form.push(res);
  }
 }
 const cmp=(a,b)=>b.pts-a.pts||b.gd-a.gd||b.gf-a.gf;
 const rows=Object.values(t).sort((a,b)=>cmp(a,b)||a.id.localeCompare(b.id));
 rows.forEach((v,i)=>{v.rank=i&&cmp(rows[i-1],v)===0?rows[i-1].rank:i+1});
 return {rows,matches,team:t.MUN};
}
function summerSummary(g){
 const {team}=leagueSnapshot(g),base=leagueSnapshot(g,Math.min(15,team.p),true).team.pts;
 return {earned:team.pts,pts:team.pts,base,delta:team.pts-base,gd:team.gd,rank:team.rank};
}
function episodeId(id){return id==='A10'?'P10':id.startsWith('K')?'C'+id.slice(1):id}
function careerCard(g,m){
 const s=SEASON[m.id],phase=m.actions.length,ep=EPISODES[episodeId(m.id)],score=scoreOf(m);
 if(s.roundName&&g.role==='coach')return tieChoice(g,m,s,phase);
 if(CARDS[m.id])return staffCard(g,m,CARDS[m.id][g.role][phase]);
 if(g.role==='rookie'&&s.comp==='欧冠'||g.role==='player'&&!activeXI(m).includes(8)){
  return pair('看台上的第二双眼睛',`你这场无法在场上踢球。${RIVALS[m.id][phase]}，给场边递什么消息？`,choice('标出回追空当','cover','guard','提醒保护','只能间接影响场上','助教收到保护线路。'),choice('记下弱侧接应','control','wide','提示转移','可能传达太迟','教练组尝试调度。'));
 }
 const [u,v]=score,need=u<v,up=u>v;
 if(!phase&&ep){
  const labels=ep[1+teamIndex(g.role)];
  const context={P02:['禁区里谁来接应','保留主攻手冲击禁区，负荷累积','让边锋内收接下一次回做，中路容易拥堵'],P03:['客场的两条边路','两翼轮流压上，放慢推进节奏','双翼压满禁区，回防只留两线'],U01:['四天，两套首发','中轴留后保护，两翼消耗大','中路前插抢落点，阵型容易脱节'],K03:['第三轮的第二点'],P06:['回到同一张战术板','沿用熟悉的套路，变化较少','试验新站位，队友必须加速补位'],P07:['白色看台下的黄牌','让近侧后腰保护，远侧肋部露空','避免主动上抢，容许对手向前带球'],K04:['又一场曼市德比','前锋轮流回撤，牺牲前场压迫','中路小范围传切，身后容易漏人'],U04:['谁还留在禁区外面','把中卫送到后点，留一名后腰兜底','减少边路冲刺，改走地面小配合'],A10:['维拉的第二落点']}[m.id];
  const options=(g.role==='coach'&&context?.length===3?context.slice(1):labels).map((t,i)=>{
   const [name,...rest]=t.split('，'),style=/收|防守|回追|保护|封|撤|拦截|稳/.test(name)?'cover':/冲|压|前插|打|追|突/.test(name)||i?'attack':'control';
   return choice(name,style,style==='cover'?'guard':style==='control'?'edge':'wide',rest.join('，')||'调整场上分工',style==='attack'?'压上后留出身后':'前场接应可能减少','调整跑位和分工。');
  });
  return pair(context?.[0]||ep[0],`半场 ${u}–${v}。${s.opp}转为${RIVALS[m.id][1]}。${g.role==='coach'?'人员调整在临场指挥里单独执行。':'按你的角色给出建议。'}`,...options);
 }
 const task=phase?'最后一段':s.home?'主场的第一道考验':'客场的第一道考验';
 const scoreLine=up?'手里还有领先优势。':need?'必须先把比分追回来。':'还差一脚决定胜负。';
 return pair(`${task} · ${up?'守住还是再打一个':need?'怎么追分':'谁先出手'}？`,`${scoreLine} 对手${RIVALS[m.id][phase]}。${s.comp==='联赛杯'?'打平直接点球决胜。':`近门机会 ${m.dangers.join('–')}。`}`,
 choice(up?'控球拖慢节奏':'中场再加一道接应',up?'cover':'control','guard','减少失去球权','禁区内少一个抢点','中场主动接回第一传。'),
 choice(need?'前插抢第二点':'弱侧边锋斜插','attack','box','冲击禁区','被反击时少一人保护','远端队员插入空当。'));
}
