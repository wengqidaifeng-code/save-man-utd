const STAFF_METRICS=['高层信任','团队凝聚','主帅权威','球迷支持'];
const FORM_ROWS=[
 [[0],[4,3,2,1],[8,6,5,10],[9,7]],
 [[0],[4,3,2,1],[6,5],[8,7,10],[9]],
 [[0],[4,3,2,1],[6,5,7],[8,9,10]],
 [[0],[4,3,2,1],[6,5],[8,9,7,10]],
 [[0],[3,5,2],[4,6,7,1],[8,10],[9]],
 [[0],[4,3,2,1],[5],[8,6,7,10],[9]]
];
let staffPage=0;
function gauges(m){
 const values=[g.staff.board,g.staff.unity,g.staff.authority,g.club.fans];
 return `<section class="gauges">${values.map((v,i)=>`<span><small>${STAFF_METRICS[i]}</small><b>${v}</b>${m&&v!==m.initial[i]?`<em>${signed(v-m.initial[i])}</em>`:''}<i style="--v:${v}%;--t:${v<40?'#fa8c73':v>=65?'#79debd':'#e2bd78'}"></i></span>`).join('')}</section>`;
}
function pitchXI(xi,scheme){
 const s=SHAPES[scheme],m=g.current;
 return `<div class="coach-pitch">${FORM_ROWS[scheme].map(row=>`<div>${row.map(i=>{
  const n=xi[i],p=g.club.squad[n];
  if(!n)return '<span class="vacancy">红牌</span>';
  const energy=screen==='camp'?p.energy:liveEnergy(g,m,n);
  return `<button data-act="profile:${n}" class="${s.slice(6).includes(i)?'keyman':''} ${energy<55?'tired':''}" aria-label="${SQUAD[n][0]} 体能 ${energy}"><b>${shirt(g,n)}</b><small>${SQUAD[n][0]}</small><i style="--v:${energy}%"></i></button>`;
 }).join('')}</div>`).join('')}</div>`;
}
function staffSelect(id,label,opts,value){
 return `<label class="staff-select">${label}<select id="${id}">${opts.map((v,i)=>`<option value="${i}" ${i===value?'selected':''}>${v}</option>`).join('')}</select></label>`;
}
function tacticsUI(xi){
 const m=g.current,r=RIVALS[m.id],shape=draft[13],s=SHAPES[shape],engaged=s.slice(6).map(i=>xi[i]);
 const bond=g.staff.links[pairKey(...engaged)]||0;
 return `<div class="coachcols"><section class="map-pane">
 <div class="coach-head"><b>${s[0]}　${s[1]}</b><small>熟练 ${g.staff.familiar[shape]}/6</small></div>
 ${pitchXI(xi,shape)}
 <p class="coach-tip">金圈战术搭档 · ${engaged.map(n=>SQUAD[n][0]).join(' × ')} · 默契 ${bond}/8</p></section>
 <section class="calls">
 <b class="forecast">情报　${r[0]}</b><p>${SEASON[m.id].clue}</p>
 <div class="formations">${SHAPES.map(([name,f],i)=>`<button class="chip ${i===shape?'chosen':''}" data-act="plan:13:${i}" aria-pressed="${i===shape}">${name}<small>${f}</small></button>`).join('')}</div>
 <div class="analysis-strip"><b>${shape===r[2]?'对位有利':shape===r[3]?'容易被针对':'对位均衡'}</b>　${s[2]}${s[3]}${g.career&&g.done.slice(-4).filter(v=>v.scheme===shape).length>=2?'<br>对手已研究过这套打法，继续沿用会被针对。':''}<br>${flagged(draft[14],3)?'录像预警 · 下半场'+r[1]+'。':'录像课可提前查看下半场对手的变化。'}</div>
 ${[PRESS,DRILLS,['平常心','减压','施压']].map((list,i)=>`<div class="trainrow"><b>${['强度','热身','训话'][i]}</b>${list.map((v,j)=>chip(`plan:${[0,1,15][i]}:${j}`,v,draft[[0,1,15][i]]===j)).join('')}</div>`).join('')}
 <p>${['回收降低攻守节奏','均衡兼顾体能和进攻','高压增加机会、身后空当和吃牌风险'][draft[0]]}，外场踢满基础消耗 ${[28,38,52][draft[0]]}。${['首发恢复 7 体能。','配合提升衔接，士气 +4，体能 −2。','加强终结，首发体能 −5。'][draft[1]]}${['','减压能拉起低士气球员。','施压争开局，低士气队员可能紧张，末段容易乏力。'][draft[15]]}</p>
 </section></div>`;
}
function rosterUI(xi){
 const comp=compOf(g.current.id);
 const unavailable=rosterIds(g).filter(n=>ruledOut(g,n)),risk=xi.filter(n=>g.career?oneYellowAway(g,n,comp):g.club.squad[n].yellow[comp]===(comp==='英超'?4:3));
 const tired=xi.filter(n=>g.club.squad[n].energy<70);
 return `<div class="coach-head"><b>首发名单 · ${xi.length} 人</b>${g.role==='coach'?button('recommend','按状态轮换'):''}</div>
 <p>${g.role==='coach'?'点球员卡选择替补。兼任其他位置时，个人表现会略有折损。':'首发由主帅决定。'}${risk.length?'再吃一黄将停赛 · '+risk.map(n=>SQUAD[n][0]).join('、')+'。':''}${tired.length?'体能告急 · '+tired.map(n=>SQUAD[n][0]).join('、'):''}</p>
 <div class="absences">${unavailable.map(n=>`<span>${SQUAD[n][0]} · ${ruledOut(g,n)}</span>`).join('')}</div>
 <div class="cardgrid">${xi.map((n,i)=>playerTile(n,i)).join('')}</div>
 <p>${g.career?'伤停以医疗报告为准。国内红牌跨英超与联赛杯执行，欧战另计。点击医疗与停赛查看全部规则。':'开局黄牌、欧冠报名限制和新增伤停均为模拟设定。英超前 19 轮累计 5 黄停赛一轮，欧冠联赛阶段第 4、6、8 黄停赛。两黄变红后少打一人，本篇按同项赛事停一场结算。'}</p>`;
}
function weekUI(){
 const w=teamWeek(g),spent=g.staff.weeks[w],mask=draft[14];
 return `<div class="coach-head"><b>${g.career?TEAM_WEEKS[w]:WEEK_LABELS[w]}　行动 ${selectedTasks(spent|mask).length}/2</b><small>同周赛程共享</small></div>
 <p>每个自然周两次安排，同周双赛可以留点。开球时结算，未使用的点数下周清零。训练和首发热身单独计算。</p>
 <div class="agendas">${TASKS.map(([t,d],i)=>{
 const done=flagged(spent,i),chosen=flagged(mask,i);
 const reason=i===4&&(g.role!=='coach'||draft[9]!==8)?'仅主帅且 B 费首发可选':'';
 return `<button ${done||reason&&!chosen?'disabled':''} data-act="taskpick:${i}" aria-pressed="${chosen}" class="${chosen?'selected':''}"><b>${t}<small>${done?'已执行':chosen?'已安排':reason||'1 点'}</small></b><span>${d}</span></button>`;
 }).join('')}</div>
 <p>高层决定阶段考核，权威影响变阵速度，凝聚影响补位和接应，球迷支持影响主场气势。这些数值不会直接改变球员射术。</p>`;
}
function staffPrep(){
 if(g.hero)return pathPrep();
 const m=g.current,s=SEASON[m.id],xi=draft.slice(2,13),prior=g.club.history.find(e=>e.id===m.id);
 const after=m.id==='U06'?['球迷代表寄来了回信，队长把它钉在白板上。','记者还在问那扇没摇下来的车窗。','热身时，看台唱起了录音里那首歌。'][g.club.news[1]]:'';
 const warning=xi.filter(n=>g.club.squad[n].energy<70).length,week=teamWeek(g);
 const remaining=2-selectedTasks(g.staff.weeks[week]|draft[14]).length;
 return `${head('比赛中心')}<section class="staffbook">
 <div class="coach-head"><div><small>${s.date}　${s.comp} · ${s.neutral?'中立':s.home?'主':'客'}场　/　${ROLES[g.role]}</small><h2>曼联 <i>VS</i> ${s.opp}</h2></div>${button('schedule','赛程')}</div>
  ${g.career?careerDesk():''}${modern(g)?competitionDesk():''}
 ${g.pressure?pressureBar(g):''}${roomDesk()}${pressDesk(g)}${gauges()}${prior||after?`<p class="desk-note">${prior?prior.title+' · '+prior.effect:after}</p>`:''}
 ${g.staff.debrief?`<p class="desk-note">${g.staff.debrief}</p>`:''}
 ${g.role==='coach'&&['P13','P14'].includes(m.id)?`<p class="desk-note">青训约定 · 弗莱彻已踢 ${g.promise}/30 分钟。安排首发或在临场指挥中换上，按实际时间核算。</p>`:''}
 <div class="staff-tabs">${['战术部署',`阵容${warning?' · '+warning+'疲劳':''}`,`周计划 · 余${remaining}`].map((v,i)=>chip('staffpage:'+i,v,staffPage===i)).join('')}</div>
 <section class="staff-section">${[tacticsUI,rosterUI,weekUI][staffPage](xi)}</section>
 ${staffPage===0?agendaUI():''}
 <div class="startbar"><div>${SHAPES[draft[13]][1]} · ${PRESS[draft[0]]}<small>${selectedTasks(draft[14]).map(i=>TASKS[i][0]).join(' / ')||'本场不消耗行动点'}</small></div>${button('kickoff','确认开球','red','play')}</div></section>`;
}
function liveFeed(m){
 const a=totals(m,0),b=totals(m,1);
 const [u,v]=scoreOf(m);
 const feed=m.log.filter(t=>t.includes('′')||t.startsWith('半场'));
 const recent=feed.filter(t=>t.includes('进球')||t.includes('变红')||t.includes('红牌')).at(-1);
 return `<details class="livefeed"><summary>场边快报　射门 ${a[0]}–${b[0]}　xG ${a[2]}–${b[2]}${recent?`<small>${recent}</small>`:''}</summary>
 <p>射正 ${a[1]}–${b[1]}　近门机会 ${m.dangers.join('–')}</p>
 ${m.minute>=60&&u!==v?`<p>${u>v?'对手前提压迫，身后有反击空间。':'对手收紧防线，开始控制比赛节奏。'}</p>`:''}
 ${feed.map(t=>`<p>${t}</p>`).join('')||'<p>双方还在试探，暂无进球或出牌。</p>'}</details>`;
}
function staffSignal(){
 const m=g.current,xi=activeXI(m);
 const tired=xi.filter(n=>n&&liveEnergy(g,m,n)<48);
 const alert=m.cards.filter(c=>xi.includes(c.n)).map(c=>SQUAD[c.n][0]);
 return `<div class="desk-note">${m.minute>=45?'对手变招 · '+RIVALS[m.id][1]:'对手 · '+RIVALS[m.id][0]}　${planMatchup(m,m.scheme,m.minute+1)<0?'当前阵型受压':planMatchup(m,m.scheme,m.minute+1)>0?'对位有利':'对位均衡'}
 ${tired.length?'<br>体能低 · '+tired.map(n=>SQUAD[n][0]).join('、'):''}
 ${alert.length?'<br>已有黄牌 · '+alert.join('、'):''}
 ${m.rivalOff?'<br>对手红牌减员 · 10 人应战':''}
 ${Object.keys(m.off).length?`<br>红牌减员 · 场上 ${xi.filter(Boolean).length} 人`:''}
 ${m.minute<=70&&flagged(m.mask,4)&&xi.includes(8)?'<br>队长等你履行 70′ 前换下的约定。':''}</div>`;
}
function changePanel(){
 const m=g.current,xi=activeXI(m),can=m.subs<5&&(m.minute===45||m.windows<3);
 return `<div class="adjustment">
 <b>${m.minute===45?'中场不扣窗口':'本次多人同时替换只扣一窗'}　·　余 ${5-m.subs} 人 ${3-m.windows} 窗</b>
 ${liveFeed(m)}${staffSignal()}
 ${staffSelect('shapePick','打法',SHAPES.map(s=>s[0]+'　'+s[1]),m.scheme)}
 ${staffSelect('pressPick','强度',PRESS,m.press)}
 <div id="changeinfo">${SHAPES[m.scheme][3]}</div>
 <div class="benchline"><b>场上 · 当前体能</b><small>替补 · 体能</small></div>
 ${xi.map((n,i)=>{
 if(!n)return `<div class="benchline"><span>${POS[i]}　红牌离场</span>不能补人</div>`;
 const list=can?reservePool(g,i):[],energy=liveEnergy(g,m,n);
 return `<label class="benchline"><span><b>${SQUAD[n][0]}</b> <strong class="${energy<48?'drained':''}">${energy}</strong><small>${POS[i]}${m.cards.some(c=>c.n===n)?' · 已染黄':''}</small></span>
 <select data-bench="${i}" ${list.length?'':'disabled'} aria-label="替换${SQUAD[n][0]}"><option value="0">留在场上</option>${list.map(x=>`<option value="${x}">${SQUAD[x][0]} · ${g.club.squad[x].energy}</option>`).join('')}</select></label>`;
 }).join('')}
 <div class="benchfoot"><span id="change-count" role="status">暂不换人</span>${button('applychanges',g.screen==='touch'?'继续比赛':'执行调整','red')}</div></div>`;
}
function touchView(){
 const m=g.current;
 return `${head('临场指挥')}<section class="dugout pane">${scoreboard()}
 <h2>${m.minute===45?'中场休息':m.minute+'′ · 场边指挥'}</h2>
 ${changePanel()}</section>`;
}
function commandFromUI(){
 const cmd=[-1,+$('#shapePick').value,+$('#pressPick').value];
 document.querySelectorAll('.adjustment select[data-bench]').forEach(e=>{if(+e.value)cmd.push(+e.dataset.bench,+e.value)});
 return cmd;
}
document.addEventListener('change',e=>{
 if(!e.target.closest('.adjustment'))return;
 const cmd=commandFromUI(),err=changesError(g,cmd);
 $('#change-count').textContent=err||`本次换 ${Math.floor((cmd.length-3)/2)} 人`;
 $('#changeinfo').textContent=SHAPES[cmd[1]][3];
 document.querySelector('[data-act="applychanges"]').disabled=!!err;
});
function staffPanel(){
 const m=g.current;
 return `<div class="sideline"><b>${SHAPES[m.scheme][0]} · ${SHAPES[m.scheme][1]}</b>${g.role==='coach'&&!m.usedAt.includes(m.minute)?button('manage','临场指挥'):'<span>近门机会 '+m.dangers.join('–')+'</span>'}</div>${liveFeed(m)}${staffSignal()}`;
}
function audit(){
 const m=g.current;
 modal('教练复盘',`${gauges(m)}<p>${g.staff.audit}</p><p>近门机会 ${m.dangers.join('–')}　·　换人 ${m.subs}/5　窗口 ${m.windows}/3</p>
 ${m.log.map(t=>`<p class="review-line">${t}</p>`).join('')}
 <h4>临场方案</h4>${m.plans.map(([t,s,p])=>`<p>${t}′ ${SHAPES[s][0]} · ${PRESS[p]}</p>`).join('')}
 ${button('ratings','查看球员数据','full')}`);
}
function manageAction(cmd,val){
 switch(cmd){
 case 'staffpage':staffPage=+val;render(false);break;
 case 'taskpick':{
  const mask=draft[14]^(1<<+val);
  if(selectedTasks(mask|g.staff.weeks[teamWeek(g)]).length>2){notify('本周仅两点，先取消一项安排');return}
  draft[14]=mask;render(false);break;
 }
 case 'manage':modal('临场指挥 · '+g.current.minute+'′',changePanel());break;
 case 'applychanges':{
  const action=commandFromUI(),err=changesError(g,action);
  if(err){notify(err);return}
  commit(g,action);showGame();break;
 }
 case 'audit':audit();break;
 default:careerAction(cmd,val);break;
 }
}
