// 顺序即存档编号。每条报道与玩家能改变的部分分开，追加条目时不重排。
const PRESS_FILES=[
 {id:'P02',date:'08.25',tag:'引援',title:'体检单上的问号',
 fact:'曼联从布莱顿签下卡洛斯·巴莱巴。新援到队时已有伤在身，加盟并不意味着立即可以首发。',
 links:[['曼联官网','https://www.manutd.com/en/teams/mens-team/carlos-baleba'],['伤情更新','https://www.manutd.com/en/news/baleba-closing-on-return-to-fitness-brighton-16-sept']],
 ask:'选择后按带伤报到推演，巴莱巴暂离可用阵容。医疗组估算常规康复需 46 天。如何安排？',
 options:[['拨 £150k 做专项康复','每 4 天多恢复 1 天。复出更早，但初期再伤风险更高。'],['先养好，稳妥复出','不额外支出。复出体能 86，再伤风险较低。']]},
 {id:'K03',date:'09.16',tag:'联赛杯',title:'旧东家来敲门',
 fact:'联赛杯第三轮，曼联在老特拉福德对阵布莱顿。赛前卡里克表示，巴莱巴仍在恢复，预计要等国际比赛日后才能参赛。',
 links:[['曼联官网','https://www.manutd.com/en/news/baleba-closing-on-return-to-fitness-brighton-16-sept']],
 ask:'录像室里，助教按下暂停。谁来讲布莱顿的第一脚出球？',
 options:[['让巴莱巴画出接应点','团结 +2。即使还在养伤，也能通过讲解让全队开局半小时反抢更有威胁。'],['分析师重新拆解录像','权威 +2。开场半小时降低失位风险，进攻投入也略少。']]},
 {id:'P08',date:'10.21',tag:'客场看台',title:'远征军还在等人',
 fact:'曼联在欧冠客场 1 比 4 负于科莫。卡里克赛后向随队远征的球迷道歉，谈到球队在强度上的不足。',
 links:[['曼联官网','https://www.manutd.com/en/news/press-conference-q-and-a-carrick-apologises-to-fans-after-como']],
 ask:'球迷联络员想收一段给远征军的语音。周末主场，敢把什么话说满？',
 options:[['承诺从开场就高压','球迷 +3。下一场用最高档压迫开局，赛后看台会对账。'],['不许诺场面，先守住后场','团结 +2。下一场失球不超过 1 个，董事会才认可。']]},
 {id:'P11',date:'11.19',tag:'训练保密',title:'卡灵顿上空的十二分钟',
 fact:'波切蒂诺带曼联首训，一架无人机拍下训练，约 12 分钟的片段被传到 YouTube。11 月 20 日，拍摄者表示已撤下视频并道歉。没有证据表明利物浦看过录像。',
 links:[['曼联首训','https://www.manutd.com/en/news/training-update-ahead-of-anfield-clash-nov-2026'],['天空体育','https://www.skysports.com/football/news/13614159/manchester-united-drone-footage-of-mauricio-pochettinos-first-training'],['撤片回应','https://www.skysports.com/football/news/13614271/manchester-united-drone-operator-removes-training-footage-of-mauricio-pochettinos-first-training-session-and-apologises']],
 ask:'距安菲尔德开球还有两天。队长拿着两套角球手势走过来。「教练，明天还练原来那套吗？」',
 options:[['关门重练，换掉口令','可出场球员体能 −3。上半场回防更稳，前 20 分钟磨合会拖慢进攻。'],['保留口令，给球员放半天假','可出场球员体能 +3。要求上半场不变阵，去里斯本时复盘执行情况。'],['只在白板上改第一套跑位','权威 −2。开场 20 分钟进攻更积极，身后空当也更大。']]},
 {id:'U05',date:'11.25',tag:'欧冠客场',title:'里斯本的客队更衣室',
 fact:'离开葡萄牙体育将近七年，布鲁诺·费尔南德斯以曼联球员身份重返老东家。他说自己仍会看葡体的比赛。',
 links:[['曼联官网','https://www.manutd.com/en/news/bruno-i-still-watch-sportings-games-nov-2026?t=y']],
 ask:'客队通道口，老熟人都想和 B 费打个招呼。赛前最后十分钟交给谁？',
 options:[['让 B 费带队认场','队长士气 +4。上半场他在场时，进攻组织更顺畅。'],['助教领队，给旧友留点时间','团结 +3。安排其他人分担组织，队长休息至少 20 分钟再奖励士气。']]},
 {id:'P13',date:'11.29',tag:'球迷联络',title:'训练基地门外，警车来了',
 fact:'一小群球迷在卡灵顿训练基地抗议，警方接报到场，抗议和平结束。这次发生在对布伦特福德的比赛之后。',
 links:[['天空新闻','https://news.sky.com/story/police-called-to-manchester-uniteds-training-ground-after-protest-13617991']],
 ask:'散场了，联络员的手机上还有几条未读消息。要不要给球迷代表留一条直线？',
 options:[['留电话，承诺下次直接对话','球迷 +5、董事会 −3。下回遇到抗议，队长需要接电话。'],['请俱乐部统一回复','董事会 +3、球迷 −3。下回若愿意开口，还有机会修复关系。']]},
 {id:'P13',date:'12.01',tag:'管理层',title:'总监走了，谁签冬窗计划？',
 fact:'曼联发布公告，足球总监杰森·威尔科克斯离任。距离一月转会窗还有一个月。',
 links:[['曼联官网','https://www.manutd.com/en/news/club-statement-jason-wilcox-departs-role-at-man-united']],
 ask:'球探报告堆在桌边。新负责人要接手一份怎样的预算？',
 options:[['保住工资空间，先谈续约','董事会 +3。新版长赛季在预算和三档上限允许时，将 £5.20m 转会费折成每周 £100k 薪资空间。'],['不动引援预算，要求成绩背书','权威 +3。接下来两轮联赛至少拿 4 分，否则董事会追责。']]},
 {id:'U06',date:'12.06',tag:'高层回应',title:'大巴开走了，问题还在',
 fact:'对考文垂一战后，阿夫拉姆·格雷泽表示能理解球迷的挫败感，同时对抗议者采取的做法感到失望。',
 links:[['卫报','https://www.theguardian.com/football/2026/dec/06/manchester-united-coventry-protest-glazer-family-jim-ratcliffe']],
 ask:'记者把话筒推过来。「车上答应的事，谁来跟进？」',
 options:[['公布球迷意见回执','董事会 −3。大巴上直接沟通过，球迷 +6。若当时关窗，球迷 +2。'],['让球员专心备战欧冠','团结 +3、球迷 −2。主场赢球才能挽回看台。']]},
 {id:'P15',date:'12.11',tag:'更衣室',title:'缺席战术会，晚饭谁请？',
 fact:'波切蒂诺谈到伤员也要参加战术会议。利桑德罗·马丁内斯主动要求参会，另一位未具名的伤员缺席后，主帅提到了请客吃饭。',
 links:[['独立报','https://www.independent.co.uk/bulletin/sport/man-utd-mauricio-pochettino-injured-player-demands-b3101238.html']],
 ask:'白板前多摆几把椅子，还是让康复组自己安排时间？',
 options:[['伤员也来讲对手的跑位','团结 +3、权威 −1。存档中有伤员参会，前半小时协防更稳。'],['送录像到康复室','权威 +2。每名伤员士气 +5，不改变医疗恢复日期。']]}
];
function pressRecord(g,i){return g.staff.press?.find(r=>r.i===i)}
function pressSquad(g){return g.career?registered(g):numbers}
function pressInjured(g){return pressSquad(g).filter(n=>g.career?g.club.squad[n].med:g.club.squad[n].injury||n===30)}
function pressReady(g,i){
 const story=PRESS_FILES[i];
 return g.screen==='camp'&&story&&story.id===g.current.id&&!pressRecord(g,i);
}
function pressMissing(g,i,k){
 if(i===0&&k===0&&g.career.fund<150)return '专项康复需要 £150k，预算不足';
 if(i===4&&k===0)return ruledOut(g,8);
 return '';
}
function respondPress(g,cmd){
 const code=cmd[2],i=Math.floor(code/3),k=code%3;
 if(cmd.length!==3||!Number.isInteger(code)||!pressReady(g,i)||!PRESS_FILES[i].options[k]||pressMissing(g,i,k))throw Error('该事件当前不可处理');
 const s=g.staff,c=g.club,p=c.squad,r={i,k,notes:[]},a=k===0;
 (s.press??=[]).push(r);
 const adjust=(obj,key,d)=>obj[key]=bound(obj[key]+d);
 switch(i){
 case 0:
  noteInjury(g,20,'带伤加盟 · 复健计划',46);
  p[20].med.plan=a?1:2;p[20].med.setAt=g.current.id;
  if(a){g.career.fund-=150;g.career.ledger.unshift('巴莱巴专项康复 · 支出 £150k')}
  r.notes.push('巴莱巴进入康复室。下一场起教练可调整康复计划。');
  break;
 case 1:adjust(s,a?'unity':'authority',2);break;
 case 2:adjust(a?c:s,a?'fans':'unity',a?3:2);break;
 case 3:
  if(k===2)adjust(s,'authority',-2);
  else for(const n of pressSquad(g))if(!ruledOut(g,n))adjust(p[n],'energy',a?-3:3);
  break;
 case 4:adjust(a?p[8]:s,a?'mood':'unity',a?4:3);break;
 case 5:adjust(c,'fans',a?5:-3);adjust(s,'board',a?-3:3);break;
 case 6:{
  adjust(s,a?'board':'authority',3);
  if(a&&g.career?.escrow!==undefined){
   const b=g.career,w=b.rebalance<3&&b.fund>=5200?100:0;
   if(w)b.rebalance++;
   b.fund-=52*w;b.cap+=w;
   const msg=!w?'预算不足一档或已到上限，维持原分配。':`冬窗规划 · 转会费 ${gameMoney(52*w)} 转为周薪空间 £${w}k。`;
   b.ledger.unshift(msg);r.notes.push(msg);
  }
  break;
 }
 case 7:adjust(s,a?'board':'unity',a?-3:3);adjust(c,'fans',a?(c.news[1]===1?2:6):-2);break;
 case 8:
  r.present=pressInjured(g);
  adjust(s,'authority',a?-1:2);
  if(a)adjust(s,'unity',3);
  else for(const n of r.present)adjust(p[n],'mood',5);
  break;
 }
 return r;
}
function pressPower(g,m,t,xi,up,risk){
 if(m.id==='P11'&&t<=45){
  const k=pressRecord(g,3)?.k;
  if(k===0){risk-=.023;if(t<=20)up-=.016}
  if(k===2&&t<=20){up+=.035;risk+=.018}
 }
 if(m.id==='K03'&&t<=30){
  const k=pressRecord(g,1)?.k;
  if(k===0)up+=.026;
  if(k===1){risk-=.021;up-=.009}
 }
 if(m.id==='U05'&&t<=45&&pressRecord(g,4)?.k===0&&xi.includes(8))up+=.024;
 const meeting=pressRecord(g,8);
 if(m.id==='P15'&&t<=30&&meeting?.k===0&&meeting.present.length)risk-=.018;
 return [up,risk];
}
function settlePress(g,m){
 const s=g.staff,c=g.club,[a,b]=scoreOf(m),pts=a>b?3:a===b?1:0;
 const mins=n=>m.ratings.find(row=>row.n===n)?.mins||0;
 for(const r of s.press){
  const first=r.k===0;
  function note(msg,obj,key,delta){
   if(obj){
    const prev=obj[key];obj[key]=bound(prev+delta);
    const label={fans:'球迷',authority:'权威',board:'董事会',mood:'士气',unity:'团结'}[key];
    msg+=` · ${label} ${obj[key]-prev>=0?'+':''}${obj[key]-prev}`;
   }
   r.notes.push(`${SEASON[m.id].date}　${msg}`);
   (m.pressReport??=[]).push(msg);m.log.push(msg);
  }
  switch(m.id){
  case 'P06':
   if(r.i===0)note(c.squad[20].med&&mins(20)===0?'巴莱巴仍在康复，继续保护。':`巴莱巴回到可选名单，出场 ${mins(20)} 分钟。`);
   break;
  case 'K03':
   if(r.i===1)note(first?'巴莱巴的讲解用在了开局反抢中。':'开场半小时优先守住身后。');
   break;
  case 'P08':
   if(r.i===2){
    if(first)note(m.plans[0][2]===2?'兑现开场高压':'开场强度没达到承诺',c,'fans',m.plans[0][2]===2?4:-6);
    else note(`主场丢了 ${b} 球`,s,'board',b<=1?3:-3);
   }
   break;
  case 'P11':
   if(r.i===3){
    r.changed=m.plans.some(([t,shape])=>t<45&&shape!==m.plans[0][1]);
    note(['上半场用了新口令，开局多花了些时间磨合。',r.changed?'上半场临时改阵，队长记在了本子上。':'半场没改阵，队长把白板拍了下来。','新跑位只在开局二十分钟投入使用。'][r.k]);
   }
   break;
  case 'U05':
   if(r.i===3&&r.k===1)note(r.changed?'里斯本复盘，半场前打破约定':'里斯本复盘，保留原阵兑现约定',s,'unity',r.changed?-3:3);
   if(r.i===4){
    if(first)note(`回到里斯本，B 费上场 ${mins(8)} 分钟。`);
    else if(!g.career?.sold[8])note(`B 费上场 ${mins(8)} 分钟`,c.squad[8],'mood',mins(8)<=70?4:0);
   }
   break;
  case 'P13':
   if(r.i===6&&!first)r.first=pts;
   break;
  case 'P14':
   if(r.i===5){
    const call=c.news[1]===0;
    note(first?(call?'队长接通了之前留下的电话':'留了电话，却没等到队长回电'):'俱乐部统一回复后的第一次接触',c,'fans',first?(call?5:-6):(c.news[1]===1?0:3));
   }
   if(r.i===6&&!first)note(`总监离任后两轮拿到 ${r.first+pts} 分`,s,'board',r.first+pts>=4?5:-5);
   break;
  case 'U06':
   if(r.i===7&&!first)note(pts===3?'主场取胜，看台回应了球员':'没能用胜利平息追问',c,'fans',pts===3?4:-2);
   break;
  case 'P15':
   if(r.i===8)note(`康复组 ${r.present.length} 人${first?'参加会议':'收到录像'}，恢复计划不变。`);
  }
 }
}
