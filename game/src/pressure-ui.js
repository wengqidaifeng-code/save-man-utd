let chosenLevel=2;
const PAST_CASES=[
 ['2010.10','鲁尼公开表达离队意愿','鲁尼通过声明确认想离开曼联。游戏让经纪人带着出场记录来谈，队内解决和转会谈判都可能改变结果。','https://www.theguardian.com/football/2010/oct/20/wayne-rooney-manchester-united'],
 ['2015.09','队员向范加尔反映问题','鲁尼和卡里克曾就更衣室气氛与范加尔沟通。游戏中代表团要求变阵或轮换属于虚构升级。','https://www.theguardian.com/football/2015/sep/11/louis-van-gaal-manchester-united'],
 ['2024.12','曼市德比前首发外泄','阿莫林谈到首发阵容提前流出的问题。没有必要给某个球员贴上泄密者标签，比赛也不会因此直接判负。','https://www.independent.co.uk/sport/football/ruben-amorim-man-utd-leak-team-b2664980.html'],
 ['2023.12','更衣室分裂的报道遭否认','滕哈格否认了有关队内不和的报道。游戏把匿名消息和真实的组内支持度分开计算。','https://www.theguardian.com/football/2023/dec/05/erik-ten-hag-denies-reports-of-disunity-in-manchester-united-dressing-room'],
 ['2021 → 2025','离开老特拉福德之后','索尔斯克亚离开曼联后，2025 年在贝西克塔斯签约。游戏只结算执教曼联期间的战绩。','https://www.bjk.com.tr/en/news/90734/signing-ceremony-for-new-besiktas-head-coach-solskjaer.html']
];
function difficultyMenu(){
 const info=LEVELS[chosenLevel];
 return `<section class="difficulty"><div class="section-label">比赛难度 · 开局锁定</div><div class="tiers">${LEVELS.map(([name],i)=>chip('level:'+i,name,i===chosenLevel)).join('')}</div>
 <p>${info[1]}${mode==='summer'?` 转会 £${info[2]}m，初始周薪余量 £${info[3]}k。`:''}</p>
 <div class="tier-links"><button data-act="origins">真实事件原型</button><button data-act="verdict">预览结算称号</button></div></section>`;
}
function originsPanel(){
 modal('真实事件原型',roomWrap(PAST_CASES.map(([date,title,desc,url])=>`<h4>${date}　${title}</h4><p>${desc} ${external(url,'出处')}</p>`).join('')+button('verdict','查看结算示例','red full')));
}
function pressureBar(game){
 const p=game.pressure,e=crisisNow(game),live=game.screen==='camp';
 const items=p.record.filter(x=>x.day===game.done.length);
 const urgent=e&&e.answer===null&&live;
 const summary=urgent?`待处理 · ${INCIDENTS[e.type]}`:live?'查看压力与承诺':'复盘场外影响';
 return `<section class="crisis-bar ${urgent?'urgent':''}"><button data-act="riskdesk"><b>${LEVELS[p.level][0]} · 热度 ${p.heat}</b><span>${summary}</span></button>
 ${p.review?`<p>书面警告 · ${p.review.points}/${p.review.target} 分，剩 ${p.review.left} 场${fixtures(game).length-game.done.length-(live?0:1)<p.review.left?' · 本篇结束时待复审':''}</p>`:''}
 ${live?p.dues.map(d=>`<p>${d.kind==='player'?SQUAD[d.n][0]+' '+d.mins+'/60 分钟':d.kind==='rotate'?'更换至少三名首发':'两组都要出场'} · 剩 ${d.left} 场</p>`).join(''):items.slice(-2).map(x=>`<p>${x.line}</p>`).join('')}</section>`;
}
function crisisText(e){
 const p=g.pressure;
 if(e.type===0)return `${SQUAD[e.n][0]}的代表带来了书面转会申请。近三场合计出场 ${e.minutes} 分钟，不满 ${p.frustration[e.n]||0}/100。「热身背心都快洗掉色了。」`;
 if(e.type===1)return `队委会代表要求闭门谈话。主帅权威 ${g.staff.authority}，凝聚力 ${g.staff.unity}。「战术板上有十一块磁铁，替补席不是充电座。」要不要调整首发？`;
 if(e.type===2)return e.lineup?'匿名账号提前发了一份疑似首发。队里没人知道它从哪儿来。是把训练场围起来，还是按原计划进行？':'匿名消息称教练组已经失去更衣室支持。报道未经证实，队内支持度仍要看四个小组的实际反馈。';
 return `${CIRCLES[e.weak]}要求解释轮换标准，${CIRCLES[e.strong]}强调比赛不能拿来练兵。两组支持分别为 ${g.staff.room.groups[e.weak]} 和 ${g.staff.room.groups[e.strong]}。`;
}
function riskPanel(){
 const p=g.pressure,e=crisisNow(g),live=g.screen==='camp',data=p.target;
 const factors=live?battleFactors(g,{...g.current,scheme:draft[13]}):g.current.conditions;
 const labels=Object.entries(factors||{}).filter(([,v])=>v).map(([k,v])=>`<span>${k} +${v}</span>`).join('');
 const cards=Object.entries(p.requests).map(([key,q])=>{
  const n=+key,allowed=live&&g.role==='coach'&&g.career?.edition===8&&windowNow(g)&&forSale(g,n);
  return roomBtn('exitdeal:'+n,`${SQUAD[n][0]} · ${q.state}`,(q.listed?'求售压价 15%。':'')+(allowed?'进入出售谈判':g.career?'等待转会窗或检查出售资格':'短篇记录意愿，不办理转会'),!allowed);
 }).join('');
 modal('主帅办公室',roomWrap(`<div class="risk-title"><small>${LEVELS[p.level][0]}　/　${SEASON[g.current.id].date}</small><h2>${e?INCIDENTS[e.type]:'本场压力'}</h2></div>
 ${e?`<p>${crisisText(e)}</p><p>虚构推演 · ${external(PAST_CASES[e.type][3],'历史背景')}</p>`:''}
 ${e&&live&&e.answer===null?CRISIS_CHOICES[e.type].map(([t,d],i)=>roomBtn('crisis:'+i,t,d)).join('')+'<p>不回应直接开球，赛后热度 +5、凝聚力 −2。公信力达到 50 时，妥善沟通可获高层信任。</p>':''}
 <div class="room-stats">${roomStat('舆论热度',p.heat)}${roomStat('高层信任',g.staff.board)}${roomStat('公信力',g.staff.room.cred)}</div>
 <aside>${data?`联赛 ${data.n} 场 · ${data.pts} 分 / 阶段目标 ${data.objective} 分。`:''}${g.career?'第十轮起，':''}未达目标且信任低于 30，先警告，再用两场正式比赛复审。${p.review?`已拿 ${p.review.points}/${p.review.target} 分。`:LEVELS[p.level][1]}</aside>
 <h4>本场压力来源</h4><div class="factor-list">${labels||'暂无额外压力'}</div>
 <p>数值表示相对压力。对手研究、疲劳和客场环境会改变攻防成功率，泄密风险仅限开场半小时。</p>
 ${cards?'<h4>离队申请</h4>'+cards:''}
 <h4>办公室记录</h4>${p.record.slice(-10).reverse().map(x=>`<p>${SEASON[x.id].date}　${x.line}</p>`).join('')||'<p>暂无新消息。</p>'}
 ${button('origins','现实原型')}${button('close','返回','red')}`));
}
function pressureUI(cmd,val){
 switch(cmd){
 case 'level':chosenLevel=+val;render(false);break;
 case 'pressurestart':chosenLevel=3;dispatch('storymode:seven');break;
 case 'origins':originsPanel();break;
 case 'riskdesk':riskPanel();break;
 case 'crisis':commit(g,pressureMove(4+Number(val)));save();render(false);riskPanel();break;
 case 'verdict':sampleAward();break;
 }
}
