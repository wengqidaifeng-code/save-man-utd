let selectedPro=8,newOrigin=0,newPos=5,newAlias='';
const PATH_JOB=['化解射正，守住球门','不让对方在门前获得高质量机会','封住内线，限制近门机会','保护中卫，不给近门机会','制造射门，出手机会不少于对手','为球队创造射门','给禁区送去射门机会','把进攻变成射门'];
document.addEventListener('input',e=>{
 if(e.target.id==='path-alias')newAlias=e.target.value.replace(/[^a-zA-Z0-9\u3400-\u9fff]/g,'').slice(0,4);
});
document.addEventListener('change',e=>{
 if(e.target.id==='path-pro'){selectedPro=+e.target.value;render(false)}
 if(e.target.id==='path-alias')e.target.value=newAlias;
});
function selectionPanel(r){
 if(r==='player'){
  const n=selectedPro,pos=MAIN_POSITION[SQUAD[n][1]];
  return `<div class="path-select"><label>选择曼联球员 · ${numbers.length} 人<select id="path-pro">${numbers.map(id=>`<option value="${id}" ${id===n?'selected':''}>${id}　${SQUAD[id][0]}　·　${PATH_POS[MAIN_POSITION[SQUAD[id][1]]]}　${overall(id)}</option>`).join('')}</select></label>
  <p>${PATH_JOB[pos]}。${n===30&&mode!=='summer'?'短赛程全程伤停，可从看台提供建议。':mode==='summer'&&n===20?'8 月 25 日才报到。':[38,39,41,45].includes(n)?'本赛段欧冠未报名。':'首发要看教练信任、状态和体能。'}</p></div>`;
 }
 const [label,v,pat,energy,tip]=PATH_TYPES[newOrigin];
 return `<div class="path-select"><label>球衣名<input type="text" id="path-alias" value="${newAlias}" maxlength="4" placeholder="选填 · 1–4 个汉字、字母或数字"></label>
 <div class="path-opts">${PATH_TYPES.map(([name],i)=>chip('origin:'+i,name,i===newOrigin)).join('')}</div>
 <div class="path-opts roles">${PATH_POS.map((name,i)=>chip('position:'+i,name,i===newPos)).join('')}</div>
 <p>${label} · 能力基准 ${v}　耐心 ${pat}　体能 ${energy}<br>${tip} 欧冠未报名，只能场边观察。</p></div>`;
}
function pathMeeting(run){
 const s=meeting(run),h=run.hero,i=run.notes.length;
 s.voice=[`${h.name}，助教请你从${PATH_POS[h.pos]}的角度提意见。先练哪一套？`,`过去三场踢了 ${h.minutes} 分钟。队医和助教都想听听你的意见。`,`定位球教练把笔递给你。最后一轮，建议全队怎么练？`][i];
 if(!i){s.options[0][0]='建议练回传逼抢';s.options[1][0]='建议练双层保护'}
 if(i===1)s.options[0][0]='建议给全队放一天假';
 return s;
}
function pathSummary(){
 const h=g.hero,p=g.club.squad[h.n];
 const metrics=[[h.trust,'信任'],[p.energy,'体能'],[p.mood,'士气'],h.origin<0?[FORM[p.form+2],'状态']:[h.patience,'耐心']];
 return `<div class="path-id"><div class="path-kit">${h.origin<0?playerTile(h.n,-1,true):`<div class="shirt46"><small>UNITED</small><b>46</b></div>`}</div>
 <div><small>${h.origin<0?'一线队 · '+SQUAD[h.n][1]:PATH_TYPES[h.origin][0]}　/　${PATH_POS[h.pos]}</small><h2>${h.name}</h2><span>${h.starts} 首发　${h.apps} 出场　${h.minutes}′</span><p>${h.goals} 球 · ${h.assists} 助攻　任务 ${h.met}/${h.tasks}</p></div></div>
 <div class="utd-grid">${metrics.map(([v,k])=>`<span><b>${v}</b>${k}</span>`).join('')}</div>`;
}
function pathPrep(){
 const h=g.hero,m=g.current,s=SEASON[m.id],absent=ruledOut(g,h.n),start=draft.slice(2,13).includes(h.n);
 const plan=h.training[g.done.length],mate=draft[2+pathSlot(g)];
 const pos=pathPosition(g);
 const press=h.origin===2?'带教队友':h.origin>=0&&h.pos!==0?'接受客串':'加练争首发';
 const actions=absent?[['录像分析','教练信任 +1，观察不计入出场']]:[
  ['专攻本位',PATH_JOB[h.pos]],[press,`首发竞争 +16，体能 −6${h.origin>=0?'，耐心 −4':''}${h.origin===2?'。出场后下场轮休':''}`],['主动轮休','从替补席开始，体能 +9，信任 +2']];
 if(plan===3)actions.push(['位置谈判',h.reply.text]);
 else if(!absent&&canNegotiate(g))actions.push(pathDeal(g));
 const review=h.origin<0?`场边有效提醒 ${h.study} 次。每 3 次获得一次首发优先权。`:`下次复审还需 ${3-h.valid%3} 次有效出场，平均 55 分过关。耐心低于 25 时，首发竞争 −8。`;
 return `${head('我的比赛日')}<section class="path-book pane"><div class="coach-head"><div><small>${s.date}　${s.comp} · ${s.neutral?'中立':s.home?'主':'客'}场</small><h2>曼联 <i>VS</i> ${s.opp}</h2></div>${button('schedule','赛程')}</div>
 ${pathSummary()}
 ${proEntry()}
 <div class="path-order"><b>${absent|| (start?'预计首发':'替补待命')}</b>　${absent?'只能在场下协助队友':start?PATH_POS[pos]+' · '+PATH_JOB[pos]:`本位首发 ${SQUAD[mate][0]}，等教练通知`}</div>
 <div class="section-label">${plan===undefined?'赛前选择 · 每场一次':'赛前安排已确认'}</div>
 <div class="path-drills">${actions.map(([title,tip],i)=>plan===undefined||plan===i?`<button data-act="pathtrain:${i}" ${plan!==undefined?'disabled':''}><strong>${title}</strong><span>${tip}</span></button>`:'').join('')}</div>
 <p class="path-fine">${h.pos===0?'门将只在同位置队友体能告急时替补上场。 ':''}${plan===3?'':pathTerms(g)}${review}</p>
 ${button('kickoff',absent?'进入场边观察':start?'走进球员通道':'前往替补席','red full','play')}</section>`;
}
function pathSignal(){
 const h=g.hero,m=g.current,v=m.personal;
 return activeXI(m).includes(h.n)?`${PATH_POS[v.pos]} · ${PATH_JOB[v.pos]}`:v.absent|| (v.start?'已离场 · 场边观察':'替补席 · 场边观察');
}
function personalResult(m){
 const h=g.hero,v=m.personal,final=g.mode==='seven'&&m.id==='P15';
 const detail=g.mode==='rescue'?`联赛累计 ${table(g).earned} 分。`:final?`五轮英超积 ${table(g).earned} 分。`:`对阵${SEASON[m.id].opp}后，`;
 return [v.absent||(v.start?'首发出战':v.mins?'替补登场':'替补未登场'),detail+`你累计为曼联出场 ${h.apps} 次，${h.minutes} 分钟。`,v.note||`有效提醒 ${h.study} 次，场上任务完成 ${h.met}/${h.tasks}。`];
}
function pathReview(m){
 const v=m.personal;
 return `${v.pay?proResult(m):''}<section class="path-review"><strong>${g.hero.name}　${v.mins}′　${v.grade===null?'不评分':v.grade+' 分'}</strong><b>信任 ${signed(v.delta)}</b>
 <p>${v.grade===null?'场边观察或上场不足 15 分钟，不计个人考核。':v.parts.map(([ok,t],i)=>['本职 50%','执行 30%','配合 20%'][i]+'　'+(t?ok+'/'+t:'无样本')).join('　')+'。缺项按其余权重折算。'}</p></section>`;
}
