const PATH_POS=['门将','中卫','边卫','后腰','中前卫','前腰','边锋','中锋'];
const PATH_SLOT=[0,2,1,5,6,7,10,9],PATH_CODE=['GK','CB','RB','CDM','CM','CAM','RW','ST'];
const PATH_TYPES=[
 ['八千万欧标王',78,40,84,'三次有效出场后按本位任务复审。'],
 ['卡灵顿青训',66,80,90,'先争取两次轮换，再确认主位置。'],
 ['免签老将',75,60,68,'带教能赢得信任，但下一场从替补席起步。']
];
const MAIN_POSITION={GK:0,CB:1,RB:2,LB:2,CDM:3,CM:4,CAM:5,LW:6,RW:6,ST:7};
const pathNumber=(o,i)=>600+8*o+i;
for(let o=0;o<3;o++)for(let i=0;i<8;i++){
 const [,v,,,]=PATH_TYPES[o],stat=[[-2,0,4,0,2,-4],[-7,-9,1,-4,8,7],[6,-7,2,2,2,-5],[-4,-4,3,0,5,0],[0,0,5,2,-4,-3],[1,4,6,4,-11,-4],[8,3,0,6,-12,-5],[0,8,-5,2,-10,5]][i];
 SQUAD[pathNumber(o,i)]=[['标王','青训','老将'][o]+' · '+PATH_POS[i],PATH_CODE[i],...stat.map(x=>v+x),'自建球员'];
}
function pathCommand(code,name=''){
 const data=[-1,60,code];
 if(name)for(const ch of name.padEnd(4,' ')){
  const u=ch.charCodeAt(0);data.push(u>>12,(u>>6)&63,u&63);
 }
 return data;
}
function pathInit(g,cmd){
 const code=cmd[2],custom=g.role==='rookie';
 if(!g.pressure||g.role==='coach'||g.hero||g.staff.moves.length!==1||!cmd.every(Number.isInteger)||!(cmd.length===3||cmd.length===15&&custom)||
 (custom?code<0||code>=24:!numbers.includes(code)))throw Error('角色设置无效');
 let alias='';
 for(let i=3;i<cmd.length;i+=3){
  const [a,b,c]=cmd.slice(i,i+3);
  if(a<0||a>15||b<0||b>63||c<0||c>63)throw Error('姓名编码无效');
  alias+=String.fromCharCode(a*4096+b*64+c);
 }
 if(!/^[a-zA-Z0-9\u3400-\u9fff ]{0,4}$/.test(alias))throw Error('请使用中文、英文或数字');
 const n=custom?600+code:code,pos=custom?code%8:MAIN_POSITION[SQUAD[n][1]],origin=custom?Math.floor(code/8):-1;
 if(custom){
  const [,v,patience,energy]=PATH_TYPES[origin];
  const p=g.club.squad[n]=structuredClone(g.club.squad[1]);
  Object.assign(p,{energy,mood:60,form:0,yellow:{英超:0,欧冠:0,联赛杯:0,足总杯:0}});
  if(g.career){
   const wage=[140,18,65][origin];
   g.career.contracts[n]={wage,role:1,end:2029,shirt:46,apps:0,starts:0};g.career.cap+=wage;
  }
 }
 g.hero={code,n,pos,origin,name:alias.trim()||SQUAD[n][0],trust:custom?[61,38,55][origin]:bound(overall(n)-22,38,65),
 patience:custom?PATH_TYPES[origin][2]:65,minutes:0,apps:0,starts:0,goals:0,assists:0,study:0,valid:0,tasks:0,met:0,streak:0,failed:0,marks:[],posts:[],training:{}};
}
function pathSlot(g){
 const h=g.hero,plan=h.training[g.done.length]??0;
 const slot=PATH_SLOT[h.pos];
 if(plan===1&&h.origin>=0&&h.pos!==0)return [0,5,3,1,5,6,9,10][h.pos];
 return h.origin<0?({23:4,13:4,41:4,6:3,26:3,9:8,31:8,10:8}[h.n]??slot):slot;
}
function pathStarts(g){
 const h=g.hero,p=g.club.squad[h.n];
 if(ruledOut(g,h.n)||h.restNext||p.energy<48)return false;
 const plan=h.training[g.done.length]??0;
 if(h.deal?.kind===4)return h.deal.i<g.done.length;
 if(h.deal?.kind===0&&h.deal.i===g.done.length)return false;
 if(h.deal?.kind===3)return true;
 if(plan===2)return false;
 if(h.origin===1&&h.apps<2&&plan!==1)return false;
 const incumbent=POOL[pathSlot(g)][0]===h.n;
 return h.trust+(h.pro?proSelection(h):0)-(h.patience<25?8:0)+(incumbent?10:0)+(plan===1?16:0)+p.form*3>=49||!!h.priority;
}
function pathOrder(g,base){
 const h=g.hero,i=pathSlot(g);
 if(pathStarts(g))base[i]=h.n;
 return base;
}
function pathPrepare(g,plan){
 if(!g.hero||g.screen!=='camp'||!Number.isInteger(plan)||plan<0||plan>3||plan===3&&!canNegotiate(g)||g.hero.training[g.done.length]!==undefined)throw Error('本场训练已结束');
 const h=g.hero,p=g.club.squad[h.n];
 if(plan===3)negotiateRole(g);
 h.training[g.done.length]=plan;
 if(ruledOut(g,h.n)){h.trust=bound(h.trust+1);return}
 if(plan===1){roomChange(p,'energy',-6);h.patience=bound(h.patience-4)}
 if(plan===2){roomChange(p,'energy',9);h.trust=bound(h.trust+2)}
}
function pathMatch(g,m){
 const h=g.hero,i=pathSlot(g),training=h.training[g.done.length]??0;
 const pos=pathPosition(g);
 m.personal={i,pos,training,tired:g.club.squad[h.n].energy<48,absent:ruledOut(g,h.n),start:m.xi.includes(h.n),tasks:[],partner:m.xi[i]};
 if(m.personal.start)h.priority=false;
 h.restNext=false;
}
function pathSub(g,m){
 const h=g.hero,v=m.personal,i=v.i,at=m.minute;
 if(v.absent||m.subs>=5||!activeXI(m)[i]||at>=90)return;
 let next;
 if(!v.start){
  if(i===0&&liveEnergy(g,m,v.partner,at)>30)return;
  next=h.n;
 }else{
  if(i===0||h.deal?.kind!==3&&liveEnergy(g,m,h.n,at)>49&&v.training!==1&&h.origin!==2)return;
  next=eligible(g,i).find(n=>!m.xi.includes(n));
 }
 if(!next)return;
 if(v.start)v.relief=true;
 m.changes.push([at,i,next]);m.subs++;if(at!==45)m.windows++;
 m.log.push(`${at}′ ${v.start?h.name:SQUAD[v.partner][0]} 下，${v.start?SQUAD[next][0]:h.name} 上`);
}
const PATH_PLAYS=[
 [['对手两人压到小禁区','起长球找边线','等第一人扑近再找后腰'],['高球越过第一点','出击把球击远','留在门线等第二下']],
 [['角球落点偏深','绕到后点争顶','带走最高的盯防人'],['对手准备直接反击','上抢截第一脚','退半步护住身后']],
 [['边锋回到脚下接球','套边扯开防线','内收接应中卫'],['对手打你身后','贴住持球人','先收窄保护后点']],
 [['中卫带球被围','回撤做第三中卫','侧身转移到弱侧'],['对手十号在两线之间','贴身切断传球','留在弧顶保护二点']],
 [['队友被夹在边线','接球后带一步脱身','回做后向前穿插'],['中场丢球','立即反抢','延缓推进等队友落位']],
 [['后场出球被锁住','回撤帮助出球','留在禁区前等最后一传'],['队友把球交回你脚下','直塞身后','叫另一名中场接应']],
 [['中锋拉到边路','斜插前点','留在弱侧等横传'],['对方边卫压上','回追到底线','留在中线准备反击']],
 [['两名中卫之间露出缝隙','抢前点','背身做墙给后插上队友'],['禁区前接到半高球','转身直接打门','把球让给弱侧队友']]
];
const PATH_STYLES=[
 ['control','cover','cover','control'],['attack','control','control','cover'],['attack','control','control','cover'],['cover','control','control','cover'],
 ['control','attack','control','cover'],['control','attack','attack','control'],['attack','control','cover','attack'],['attack','control','attack','control']
];
function pathCard(g,m){
 const h=g.hero,v=m.personal,j=m.actions.length;
 const active=activeXI(m).includes(h.n);
 if(!active){
  const status=v.absent|| (m.off[v.i]!=null?'本位红牌':v.start?'已离场':h.pos===0?'替补门将':'替补热身');
  return pair(status+' · 场边观察',`${h.n===30&&v.absent?'谢什科还没拿到队医的许可。':h.name+'未在场内。'}把一条信息交给队友，观察不算个人上场表现。`,
   choice('记录中卫的交接空当','attack','edge','提示跑位','判断可能过早','向前锋递交了跑位提示。'),
   choice('提醒远端有人包抄','cover','far','补后点','牺牲反击站位','替补席提醒防线向后看。'));
 }
 const [title,...labels]=PATH_PLAYS[v.pos][j],energy=liveEnergy(g,m,h.n);
 const brief=h.n===1&&!j?'后腰身边有'+(m.press===2||!SEASON[m.id].home?2:1)+'名对手。传到脚下也可能是坏球。':
  h.n===5&&v.screen?'你刚带走了最高的防守人。现在身后的空位谁来补？':
  h.n===19&&h.runs?'队友认得你上次抢前点的路线，正在等第二落点。':
  h.n===31&&h.trackBack?'教练记得你上次回防，今天还得跟住边卫。':
  h.n===8&&h.drops>=2?'队友又在等你回撤。继续包办会增加消耗。':h.n===31?'教练在边线提醒你，丢球后也要跟到底线。':h.n===5?'你向前一步，身后就得有人补位。':h.study?'用上你在场边记下的落点。':'看清站位，再决定下一步。';
 return pair(title,`${h.name} · ${PATH_POS[v.pos]}　体能 ${energy}。${brief}`, ...labels.map((label,k)=>{
  const style=PATH_STYLES[v.pos][j*2+k];
  return choice(label,style,style==='attack'?'box':style==='cover'?'far':'edge',
   style==='attack'?'打开射门空间':style==='cover'?'限制对手':'让队友接应',style==='attack'?'回防距离增加':style==='cover'?'反击少一人':'可能错失直传窗口',label+'。');
 }));
}
function pathAction(g,m,plan,proof,from,startShots,index,to){
 const h=g.hero,v=m.personal,n=h.n,active=lineupAt(m,from+1).includes(n);
 const end=Math.min(to,m.off[v.i]??to);
 const list=m.shots.slice(startShots).filter(x=>!active||parseInt(x.minute)<=end);
 const us=list.filter(x=>!x.side),them=list.filter(x=>x.side);
 const helped=plan.style==='attack'?us.some(onTarget):plan.style==='cover'?!them.some(onTarget):us.length>0;
 const target=v.pos===0?'门前处理':v.pos<=3?'限制近门机会':v.pos===4?'攻防衔接':'创造机会';
 const good=v.pos===0?!them.some(x=>x.outcome==='进球')&&them.some(onTarget):
 v.pos<=3?!them.some(x=>x.q>=.15):v.pos===4?us.length>=them.length&&us.length>0:us.length>0;
 const job=v.pos===0&&!them.some(onTarget)?null:good;
 let link=plan.style!=='attack'?helped:null;
 if(active)link=pathMoment(g,m,index,job,link);
 v.tasks.push({active,index,style:plan.style,job,exec:active?proof.success:helped,link});
 if(h.pro){
  const shield=!them.some(x=>x.q>=.15),shot=us.length>0;
  Object.assign(v.tasks.at(-1),{shield,shot,cover:shield&&shot,save:them.some(onTarget)&&!them.some(x=>x.outcome==='进球'),together:lineupAt(m,from+1).includes(h.pro.partner)});
 }
 if(!active)return {...proof,job:'观察反馈',success:helped};
 if(n===8&&!m.actions.length){h.drops=index?0:(h.drops||0)+1;if(h.drops>2)roomChange(g.club.squad[n],'energy',-4)}
 return {...proof,job:target+' · '+(job===null?'无样本':job?'完成':'未完成')+' / 动作执行'};
}
function personalSettle(g,m){
 const h=g.hero,v=m.personal,n=h.n;
 const mine=m.ratings.find(x=>x.n===n),mins=mine?.mins||0;
 const active=v.tasks.filter(x=>x.active),off=v.tasks.filter(x=>!x.active&&x.exec).length;
 const sum=(key)=>active.filter(x=>x[key]!==null);
 let weight=0,score=0;
 v.parts=['job','exec','link'].map((key,j)=>{
  const list=sum(key),total=list.length,ok=list.filter(x=>x[key]).length,w=[50,30,20][j];
  if(total){weight+=w;score+=w*ok/total}
  return [ok,total];
 });
 const valid=mins>=15&&active.length>0;
 v.mins=mins;v.grade=valid&&weight?Math.round(100*score/weight):null;
 if(valid){
  h.valid++;h.met+=v.parts[0][0];h.tasks+=v.parts[0][1];h.marks.push(v.grade);
  if(v.parts[0][0]&&!h.posts.includes(v.pos))h.posts.push(v.pos);
 }
 const before=h.trust;
 if(v.detail)v.note=v.detail;
 h.trust=bound(h.trust+(valid?(v.grade>=60?6:v.grade>=35?1:-4):0)+off*2+(v.bonus||0));
 if(Math.floor((h.study+off)/3)>Math.floor(h.study/3))h.priority=true;
 h.study+=off;h.minutes+=mins;h.apps+=+(mins>0);h.starts+=+v.start;
 h.goals+=mine?.goals||0;h.assists+=mine?.assists||0;
 if(h.origin>=0){
  h.patience=bound(h.patience+(v.absent?0:v.start?4:-5));
  if(h.origin===0&&!h.deal&&h.valid>=3&&v.training===0&&valid&&h.marks.slice(-3).every(n=>n>=65))h.delivered=true;
  if(h.origin===1&&h.apps>=2&&v.training===0&&valid&&!h.deal)h.confirmed=true;
  if(h.origin===2&&v.training===1&&mins){h.restNext=true;h.trust=bound(h.trust+4);v.note=(v.note||'')+'带教完成，下场按约轮休。'}
  if(valid&&h.valid%3===0){
   const pass=h.marks.slice(-3).reduce((a,b)=>a+b,0)>=165;
   h.failed=pass?0:h.failed+1;
   h.trust=bound(h.trust+(pass?6:-6));v.note=`三场复审${pass?'通过':'未达标'}。`+(v.note||'');
  }
 }
 settlePathDeal(g,v,valid);
 if(!v.start&&mins)h.subbed=true;
 if(v.start&&h.subbed&&v.parts[0][0])h.promoted=true;
 h.streak=v.parts[2][0]?h.streak+1:0;
 if(h.streak>=2)h.leader=true;
 h.space=(h.space||0)+active.filter(x=>x.style==='control'&&x.link).length;
 if(h.pro)proSettle(g,m);
 v.delta=h.trust-before;v.trust=h.trust;
 m.log.push(`${h.name} · ${mins} 分钟，教练信任 ${v.delta>=0?'+':''}${v.delta}。${v.note||''}`);
}
function personalTitle(g){
 const h=g.hero;
 if(h.origin<0){
  if(!h.apps&&h.study>=2)return ['穿着外套踢完比赛','你没上场，但队友收到了至少两条有效提醒。'];
  if(h.leader)return ['更衣室的另一把钥匙','连续两场，队友都接住了你的信号。'];
  if(!h.goals&&h.space>=3)return ['镜头以外','进球集锦里没有你，队友记得你拉开的那一步。'];
  if(h.promoted)return ['赛前名单最后一行','你习惯先看替补席，今天名字挪到了上面。'];
  return ['下次还叫我','回去看录像，下一场继续磨。'];
 }
 if(h.origin===0&&h.delivered)return ['把价签撕下来','看台开始喊你的名字，转会费终于进了括号。'];
 if(h.posts.length>=2&&h.confirmed)return ['万金油有自己的位置','今天教练先问你想站哪儿。'];
 if(h.failed>=2)return ['冬窗前的谈话','经纪人拿出合同，这一回先谈出场条件。'];
 if(h.valid>=3&&h.tasks&&h.met/h.tasks>=.7)return ['说明书找到了','队友终于知道球该往哪儿传。'];
 return ['球衣刚好合身','下个主场，球员通道里有人知道怎么念你的名字了。'];
}
function pathPosition(g){
 const h=g.hero,slot=pathSlot(g);
 return h.origin<0||slot===PATH_SLOT[h.pos]?h.pos:[0,2,1,1,2,3,4,5,6,7,6][slot];
}
function canNegotiate(g){
 const h=g.hero;
 return !h.deal&&!h.pro?.test&&(!h.nextTalk||g.done.length>=h.nextTalk)&&!ruledOut(g,h.n)&&g.done.length+1<fixtures(g).length;
}
function pathDeal(g){
 const h=g.hero;
 if(h.origin===0)return ['谈三场本位考核','今天先让出首发。接下来三次本位出场，平均 65 分兑现身价。'];
 if(h.origin===1)return ['争取固定位置',h.apps<2?'还缺轮换经验，教练可能拒绝。':'两次有效出场不补缺，本职任务至少成功两次。'];
 if(h.origin===2)return ['带新人合练','消耗 5 体能，争取两次协作成功。下场从替补席起步。'];
 if(h.pos&&pathStarts(g))return ['主动提前交班','把最后一段时间让给队友。完成本职任务，再按约下场。'];
 return ['争取轮换承诺','让出本场首发，换下一次符合条件时的首发机会。信任低于 40 可能被拒。'];
}
function pathTerms(g){
 const h=g.hero,d=h.deal;
 if(h.reply?.i===g.done.length)return h.reply.text+' ';
 if(!d)return '';
 return `约定「${d.title}」 · ${d.count}/${d.need}。${d.kind===0?'只计本位有效出场。':d.kind===4?'下次体能足够且可出场时优先首发。':'客串会影响履约。'} `;
}
function negotiateRole(g){
 const h=g.hero,kind=h.origin>=0?h.origin:h.pos&&pathStarts(g)?3:4;
 const [title]=pathDeal(g);
 const refused=kind===1&&h.apps<2||kind===4&&h.trust<40;
 h.nextTalk=g.done.length+(refused?2:4);
 const text=refused?'助教拒绝了提议。先用轮换表现说话，两场后再谈。':`助教记下了「${title}」。`;
 h.reply={i:g.done.length,text};
 if(refused)return;
 h.deal={title,kind,i:g.done.length,need:[3,2,2,1,1][kind],count:0,total:0};
 if(kind===2)roomChange(g.club.squad[h.n],'energy',-5);
}
function settlePathDeal(g,v,valid){
 const h=g.hero,d=h.deal;
 if(h.reply?.i===g.done.length)v.note=h.reply.text+(v.note||'');
 if(!d)return;
 const today=d.i===g.done.length;
 if(d.kind===2&&today)h.restNext=true;
 if(d.kind===4&&(today||v.absent||!v.start&&v.tired))return;
 if(d.kind<=2&&(!valid||d.kind===0&&v.pos!==h.pos))return;
 d.count++;
 d.total+=[v.grade,v.pos===h.pos?v.parts[0][0]:-2,v.parts[2][0],+(v.relief&&v.parts[0][0]>0),+v.start][d.kind];
 if(d.count<d.need){v.note=(v.note||'')+`「${d.title}」进度 ${d.count}/${d.need}。`;return}
 const ok=d.total>=[195,2,2,1,1][d.kind];
 h.trust=bound(h.trust+(ok?7:-5));
 h.patience=bound(h.patience+(ok?8:-8));
 if(ok&&d.kind===0)h.delivered=true;
 if(ok&&d.kind===1)h.confirmed=true;
 v.note=(v.note||'')+`「${d.title}」${ok?'兑现，信任 +7':'未达标，信任 −5'}。`;
 delete h.deal;
}
function pathMoment(g,m,index,job,link){
 const h=g.hero,v=m.personal,late=m.actions.length>0;
 if(h.n===1&&!late){
  const markers=m.press===2||!SEASON[m.id].home?2:1;
  v.markers=markers;
  if(index&&markers===2){link=false;v.detail='短传到位，后腰一转身却有两个人。配合未达标。'}
 }
 if(h.n===5&&!late&&index){v.screen=true;v.detail='牵走最高的中卫。下一步要决定谁补你身后。';link=true}
 if(h.n===5&&late&&v.screen){
  link=!!index||job;v.detail=index?'你已回到保护位置，后腰可以去抢第二点。':job?'搭档顶住了这次反击。':'前场停留太久，搭档没能封住禁区。';
 }
 if(h.n===31&&late){
  h.trackBack=index===0;
  v.bonus=index?-2:2;
  v.detail=index?'留在前场等反击，助教记下了未回防。':'你一路跟到底线，助教向你竖了大拇指。';
 }
 if(h.n===19&&!late&&!index){
  h.runs=(h.runs||0)+1;link=job;
  v.detail=job?'你带走一人，队友从身后跟上完成射门。':'前点路线跑出来了，队友没有跟上。';
 }
 if(h.n===8&&late&&index&&h.drops>=2){
  h.drops=0;v.detail='队友开始主动接球，你终于不用从禁区跑回中圈。';v.bonus=2;
 }
 return link;
}
