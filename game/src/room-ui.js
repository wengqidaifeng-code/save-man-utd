let micTrial=null;
const HOUSE_TABS=['更衣室','教练组','董事会','经纪人','纪要'];
const roomBtn=(act,label,note,off=false)=>`<button class="room-pick" data-act="${act}" ${off?'disabled':''}><b>${label}</b><small>${note}</small></button>`;
const roomWrap=body=>`<div class="room-ui">${body}</div>`;
const roomStat=(label,n)=>`<span>${label}<b>${n}</b><i style="--v:${n}%"></i></span>`;
function roomDesk(){
 const d=today(g),r=roomOf(g);
 return `<div class="room-bar">${button('house:0','俱乐部事务')}${button('mic:0',d.pre?'赛前实录':'赛前发布会','red')}</div>
 ${r.pledges.length?`<p class="desk-note">发布会约定 · 青训 ${r.pledges[0].mins}/30 分钟，余 ${r.pledges[0].left} 场。</p>`:''}`;
}
function roomResult(){
 const d=today(g);
 return `<div class="room-bar">${button('house:4','本场纪要')}${button('mic:0',d.post?'赛后实录':'赛后发布会','red')}</div>`+
 (d.verdict?`<p class="desk-note">${d.verdict}</p>`:'')+(d.post?`<p class="desk-note">模拟标题 · ${d.post.head}</p>`:'');
}
function roomAgentLink(n){
 const i=repOf(n);
 return roomBtn('rep:'+n,`${REPS[i]} · 关系 ${roomOf(g).agents[i]}`,`虚构代理 · 周薪修正 ${signedRoom(repDelta(g,n))}%　查看沟通选项`);
}
function housePanel(tab=0,pick=-1){
 const r=roomOf(g),d=today(g),roster=roomRoster(g),live=g.screen==='camp';
 let html=`<nav>${HOUSE_TABS.map((t,i)=>`<button data-act="house:${i}" aria-pressed="${tab===i}">${t}</button>`).join('')}</nav>`;
 const gameLabel=`${SEASON[g.current.id].date} · ${live?g.role==='coach'?'赛前管理':'向教练组建言':'赛后回顾'}`;
 if(tab===0){
  html+=`<p>每场一次私聊。兑现约定会影响队友和同一经纪公司的客户。性格、圈子与关系均为虚构。</p>
  ${d.talk?`<aside>本场约定 · ${SQUAD[d.talk.n][0]} ${d.talk.ask}</aside>`:''}`;
  CIRCLES.forEach((name,i)=>{
   const players=roster.filter(n=>circleOf(n)===i).sort((a,b)=>g.club.squad[a].mood-g.club.squad[b].mood);
   if(!players.length)return;
   html+=`<h4>${name}　支持 ${r.groups[i]}</h4><div class="room-grid">${players.map(n=>roomBtn('member:'+n,SQUAD[n][0],`${TRAITS[traitOf(n)]} · 士气 ${g.club.squad[n].mood}`)).join('')}</div>`;
  });
  html+='<p>组内至少一半球员士气低于 50 会降低支持。低于 35 或超过 70 时，赛后会牵动全队凝聚力。</p>';
 }
 if(tab===1){
  const late=!g.career||matchDay(g.current.id)>=dayNumber('11.18');
  const staff=late?['赫苏斯·佩雷斯','米格尔·达戈斯蒂诺','托尼·希门尼斯','塞巴斯蒂亚诺·波切蒂诺']:['史蒂夫·霍兰德','乔纳森·伍德盖特','克雷格·莫森','体能组'];
  const jobs=['前 35 分钟改善进攻组织','全场降低防线失位风险','60 分钟后加强门前保护','给体能最低的三名可用球员恢复最多 6 点体能'];
  html+=`<h4>${late?'波切蒂诺':'卡里克'}时期 · ${late?'11 月接管后':'夏季班底'}</h4><p>选两项专项工作。连续带课每场降低 20% 效率，最低 40%。轮休一场恢复 40%。分工与数值为模拟。</p>`;
  if(d.jobs)html+=`<aside>本场已安排 · ${d.jobs.map(i=>JOBS[i]).join('、')}</aside>`;
  else if(pick>=0)html+=`<aside>${JOBS[pick]} 已选，再点另一项确认。</aside>`;
  html+=JOBS.map((job,i)=>roomBtn(pick<0?'work:'+i:'submitroom:2:'+(Math.min(i,pick)*4+Math.max(i,pick)),`${job} · ${staff[i]}`,`${Math.round((d.quality?.[i]||1-r.work[i]*.2)*100)}%　${jobs[i]}`,!live||!!d.jobs||pick===i)).join('');
  html+=external(late?'https://www.manutd.com/en/news/pochettino-and-staff-officially-start-work-at-man-united':'https://www.manutd.com/en/news/manchester-united-confirm-michael-carrick-coaching-staff-2026','曼联公布的教练名单');
 }
 if(tab===2){
  const q=r.motion;
  html+=`<div class="room-stats">${CHAIRS.map((x,i)=>roomStat(x,r.seats[i])).join('')}</div><p>模拟三方博弈。足球运营看权威和近况，财务看董事会信任，管理层看球迷与公信力。倾向达到 50 即投赞成，两票通过。动用支持会消耗下次游说的余地。</p>`;
  if(q)html+=`<aside>${MOTIONS[q.k]} · 余 ${q.left} 场<br>积分 ${q.points}　青训 ${q.mins} 分钟　高薪签约 ${q.spend}</aside>`;
  if(d.vote)html+=`<p>表决记录 · ${MOTIONS[d.vote.k]} ${d.vote.pass?'通过':'否决'}<br>${d.vote.votes.map((v,i)=>CHAIRS[i]+(v.yes?' 赞成':' 反对')).join(' / ')}</p>`;
  if(live&&!q&&!d.vote){
   html+=d.lobby?`<aside>已争取${CHAIRS[d.lobby.k]}支持。下方为最新票数预测。</aside>`:`<details><summary>会前游说 · 可以争取一方支持</summary>${['争取竞技主导权','让财务先审工资单','让管理层牵头球迷沟通'].map((t,i)=>roomBtn('submitroom:6:'+i,t,CHAIRS[i]+' +9，'+CHAIRS[(i+1)%3]+' −7，权威 −2')).join('')}</details>`;
  }
  const plans=['三场拿 5 分',g.career?.edition===8?'三场内不签周薪达到 £150k 的正式新约或续约':'三场拿 3 分，降低成绩要求','三场合计给青训 90 分钟'];
  html+=MOTIONS.map((label,i)=>{
   const votes=roomPolicy(g,i);
   return roomBtn('submitroom:3:'+i,`${label} · ${plans[i]}`,'预计 '+votes.map((v,j)=>['足球','财务','管理'][j]+' '+v.weight+(v.yes?' 赞成':' 反对')).join(' / '),!live||!!q||!!d.vote);
  }).join('');
  html+=`<p>每场最多提案一次。通过加 3 权威，否决减 3。达标与否影响 7 点董事会信任，收官不足三场时按比例复审。现实治理背景见${external('https://www.manutd.com/en/news/man-utd-reaches-agreement-for-sir-jim-ratcliffe-to-acquire-25-per-cent-shareholding?os=io__','俱乐部公告')}。投票与分歧为虚构。</p>`;
 }
 if(tab===3){
  html+=`<p>每场约谈一名代表。经纪公司及代理名单为虚构，关系每提升 5 点，旗下球员要价约降 1%。新版夏天赛程的续约与正式签约实际采用这一报价。</p>`;
  REPS.forEach((name,i)=>{
   const list=roster.filter(n=>repOf(n)===i);
   html+=`<h4>${name}　${r.agents[i]} / 100</h4><p>${list.map(n=>SQUAD[n][0]).join('、')}</p>`;
   if(list.length)html+=roomAgentLink(list[0]);
  });
  html+=external('https://www.thefa.com/news/2026/apr/01/agent-fees-and-transactions','英足总经纪业务披露');
 }
 if(tab===4){
  html+=`<h4>公信力 ${r.cred}　·　团结 ${g.staff.unity}　·　权威 ${g.staff.authority}</h4>`;
  const days=Object.keys(r.days).reverse();
  html+=days.length?days.map(key=>{
   const rec=r.days[key],s=SEASON[rec.id];
   return `<details ${+key===g.done.length?'open':''}><summary>${s.date}　${s.opp}</summary>${(rec.notes||[]).map(t=>`<p>${t}</p>`).join('')}${['pre','post'].map(k=>rec[k]?button('archiveDay:'+key+':'+k,k==='pre'?'赛前实录':'赛后实录'):'').join('')}</details>`;
  }).join(''):'<p>暂时没有纪要。这里会保存约谈、表决和记者会记录。</p>';
 }
 modal(gameLabel,roomWrap(html));
}
function memberPanel(n){
 const t=traitOf(n),r=roomOf(g),p=g.club.squad[n],i=circleOf(n),d=today(g);
 const blocked=ruledOut(g,n);
 const labels=['首发带队','出场至少 30 分钟','不超过 70 分钟','与同组队友都获得出场'];
 const choices=['把第一声招呼交给你，带大家站稳。','不把你叫起来热身三次又坐回去。','赛程够挤了，我会控制你的负荷。','你和同组至少一位队友都会有机会。'];
 modal(SQUAD[n][0]+' · 私聊',roomWrap(`<h4>${CIRCLES[i]}　/　${TRAITS[t]}</h4><div class="room-stats">${roomStat('个人信任',r.trust[n]??50)}${roomStat('士气',p.mood)}${roomStat('圈内支持',r.groups[i])}</div>
 <p>${['想承担责任，愿意替队友发声。','靠出场时间建立信心，最怕空头支票。','需要鼓励，强行压担子可能适得其反。','连坐两场会失落，在意机会是否公平。'][t]}　${REPS[repOf(n)]}</p>
 <aside>${blocked||(!d.talk?'谈妥后，按本场实际使用情况结算。':'本场私聊已经完成。')}</aside>
 ${labels.map((label,k)=>roomBtn('submitroom:0:'+(n*3+k),label,choices[k],!!d.talk||!!blocked||g.screen!=='camp')).join('')}${button('house:0','回更衣室')}`));
}
function repPanel(n){
 const t=g.career?.contracts[n],r=roomOf(g);
 modal(REPS[repOf(n)]+' · 虚构代理',roomWrap(`<h4>${SQUAD[n][0]}　关系 ${r.agents[repOf(n)]}</h4>
 <p>同公司共享关系。正式谈判还价 −4，签约 +4。私聊失约会让代表重新评估俱乐部。</p>
 ${g.career?.edition===8?`<aside>当前要价 £${playerQuote(g,n).wage}k / 周　修正 ${signedRoom(repDelta(g,n))}%</aside>`:''}
 ${['沟通轮换计划','优先安排谈判','坚持薪资红线'].map((v,k)=>roomBtn('submitroom:1:'+(n*3+k),v,['关系 +4','关系 +9，董事会 −3','关系 −5，董事会 +3'][k],g.screen!=='camp'||!!today(g).agent)).join('')}
 ${today(g).agent?'<p>本场约谈已用。</p>':''}
 ${g.career?.edition===8&&g.screen==='camp'?button((t?'contract:':'target:')+n,'查看合同谈判'):''}${button('house:3','代理名单')}`));
}
function micPanel(game,first,archive){
 const post=game.screen==='result',day=today(game),trial=game===micTrial;
 const report=archive||(post?day.post:day.pre),s=SEASON[game.current.id],stage=Number.isInteger(first)?1:0;
 const part=post?'终场媒体席':s.comp==='欧冠'?'欧冠赛前媒体日':stage?'第二部分 · 延后刊发':'第一部分 · 公开提问';
 const title=archive?'发布会实录':trial?'独立试玩 · 不写存档':post?'赛后发布会':'赛前发布会';
 let html=`<div class="mic-head"><small>MUFC　/　${archive?'媒体档案':part}</small><h2>${archive?'记者问答':post?'曼联 '+scoreOf(game.current).join(' – ')+' '+s.opp:'曼联 vs '+s.opp}</h2></div>
 <p>真实媒体名称 · 模拟问答及标题，非真实引述</p>`;
 if(report){
  html+=`<aside>模拟标题　${report.head}</aside>`+report.q.map((q,i)=>`<h4>${report.by[i]}</h4><p>${q}</p><blockquote>${report.lines[i]}</blockquote>`).join('');
  if(trial)html+=post?button('storymode:seven','正式接管曼联','red full')+button('showmedia','重试发布会'):button('mockgame','推演比赛，出席赛后发布会','red full');
  else html+=button('house:4','查看纪要')+button('close','返回');
 }else{
  const x=mediaScript(game,post,first);
  if(stage)html+=`<blockquote>${x.one[first][0]}</blockquote>`;
  else if(post&&day.verdict)html+=`<aside>${day.verdict}</aside>`;
  else if(!post&&roomOf(game).pledges.length)html+=`<aside>上一场承诺仍在，青训已踢 ${roomOf(game).pledges[0].mins} 分钟。</aside>`;
  html+=`<h4>${x.outlets[stage]}　·　${stage+1} / 2</h4><p class="mic-q">${stage?x.q2:x.q1}</p>`+
   (stage?x.two:x.one).map(([label,desc],i)=>{
    const blocked=stage&&!i&&x.why;
    return roomBtn((stage?'answer':'followup')+':'+Number(trial)+':'+(stage?first*3+i:i),label,blocked||desc,!!blocked);
   }).join('');
  if(stage)html+=button('mic:'+Number(trial),'重选第一问');
  html+=`<p>答完两问确认。公信力 ${roomOf(game).cred}。${external('https://www.manutd.com/en/news/inside-story-mauricio-meets-the-media-first-press-conference','发布会流程参考')}</p>`;
 }
 modal(title,roomWrap(html));
}
function roomUI(cmd,val,idx){
 const n=+val,x=+idx;
 if(cmd==='showmedia'){
  micTrial=newGame('seven','coach',20261118,false,0,true,true);commit(micTrial,0);return micPanel(micTrial);
 }
 if(cmd==='mockgame'){
  const t=micTrial;
  commit(t,staffDraft(t));
  while(t.screen!=='result')commit(t,t.screen==='touch'?[-1,t.current.scheme,1]:0);
  return micPanel(t);
 }
 if(cmd==='mic'||cmd==='followup')return micPanel(n?micTrial:g,cmd==='followup'?x:undefined);
 if(cmd==='archiveDay')return micPanel(g,undefined,roomOf(g).days[n][idx]);
 if(cmd==='house')return housePanel(n);
 if(cmd==='member')return memberPanel(n);
 if(cmd==='work')return housePanel(1,n);
 if(cmd==='rep')return repPanel(n);
 const game=cmd==='answer'&&n?micTrial:g;
 const type=cmd==='answer'?(game.screen==='result'?5:4):n;
 commit(game,roomAction(type,x));
 if(game===micTrial)return micPanel(game);
 if(game.screen==='camp'&&g.role!=='coach')draft.splice(2,11,...autoXI(g));
 save();render(false);
 if(type===6)return housePanel(2);
 if(type>=4)return micPanel(game);
 if(type===1)return repPanel(Math.floor(x/3));
 return housePanel(type===0?4:type-1);
}
