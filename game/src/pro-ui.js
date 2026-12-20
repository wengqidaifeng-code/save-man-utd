const PRO_PAGES=['成长训练','更衣室','经纪合同','我的故事'];
const proCash=v=>'£'+Math.round(v).toLocaleString('en-GB');
const proRate=d=>d.agent<0?0:PRO_AGENTS[d.agent][1];
function proEntry(){
 const h=g.hero,d=h.pro;
 if(!d)return button('proact:0','从本场开启成长和合同','full');
 const a=d.activity[g.done.length]||{},scene=proScene(g),s=d.pending;
 const subs=[a.lesson?'本场已练':`总评 ${proOverall(h)}`,`主帅 ${d.coach}`,d.offer?'报价待回':`£${d.contract.wage}k / 周`,scene?'有新消息':s?'进行中':'已读'];
 return `<section class="pro-entry"><div class="pro-tabs">${PRO_PAGES.map((p,i)=>`<button data-act="protab:${i}"><b>${p}</b><small>${subs[i]}</small></button>`).join('')}</div>
 <button class="pro-inbox" data-act="protab:${d.offer?2:3}"><b>${d.offer?'续约报价':scene?'个人来信':s?'当前约定':'生涯手记'}</b><span>${d.offer?`£${d.offer.wage}k / 周 · ${d.offer.expires===g.done.length?'本场':'下场'}开球前回复`:scene?scene[0]:s?PRO_TASKS[s.key]:d.log[0]||'去训练场安排第一堂个人课'}</span> ›</button></section>`;
}
function proButton(k,title,text,off='',n){
 return `<button class="pro-pick" ${off?'disabled':`data-act="proact:${k}${n===undefined?'':':'+n}"`}><strong>${title}</strong><span>${off||text}</span></button>`;
}
function proTrain(){
 const h=g.hero,d=h.pro,a=d.activity[g.done.length]||{},names=PRO_SKILLS[d.skills];
 return `<div class="pro-head"><span>${h.name} · 能力变化</span><b>${overall(h.n)} → ${proOverall(h)}</b></div>
 <p>每场一堂个人课，可另做赛前安排。专项消耗 4 体能，每周同项一次。每满 ${d.cycle} 格能力 +1，每项赛季最多 +5。完成本职任务也能积累熟练度。</p>
 <div class="pro-attributes">${names.map((name,i)=>{
 const base=d.base[i],gain=d.gain[i],cap=gain===5||base+gain>=99;
 const off=a.lesson?'已安排':proLessonError(g,i+1);
 return `<button ${off?'disabled':`data-act="proact:${i+1}"`}><span>${name} <b>${base+gain}</b>${gain?`<em>+${gain}</em>`:''}</span><meter min="0" max="${d.cycle}" value="${cap?d.cycle:d.xp[i]}"></meter><small>${PRO_DRILLS[d.skills][i]} · ${cap?'已满':d.xp[i]+'/'+d.cycle}</small><strong>${a.lesson===i+1?'已训练':off||'加练 −4'}</strong></button>`;
 }).join('')}</div>
 ${a.lesson?'':proButton(7,'录像课','研究对手，开场前 65 分钟在场有效。')+proButton(8,'恢复课',`体能 +${d.cycle===6?6:9}，不能解除伤停或红牌。`)}
 <p>在场能力影响攻防，成长总评与主帅关系影响首发。短期状态单独计算。</p>`;
}
function proRoom(){
 const h=g.hero,d=h.pro,a=d.activity[g.done.length]||{},t=d.test;
 const peers=Object.keys(d.peers).map(Number).filter(n=>!g.career?.sold[n]&&!(n===20&&g.current.id==='P01')).sort((x,y)=>d.peers[y]-d.peers[x]);
 return `<div class="pro-head"><span>主帅关系 ${d.coach}</span><b>选人修正 ${signed(proSelection(h))}</b></div>
 <p>每场一次会面。主帅信任 ${h.trust} 决定出场顺位，私人关系、合同身份与能力进步共同修正。换帅后私人关系回到 50。</p>
 ${t?`<p>个人考核还剩 ${t.left} 次有效出场，已达标 ${t.met} 次。</p>`:''}
 ${a.social?`<p class="pro-feedback">本场已会面 · ${['合练','聚餐','接受考核','争取首发','单独复盘'][a.social-10]}</p>`:
 proButton(12,'主动接下考核','两次有效出场中拿一次 65 分，信任 +7；失败 −5。',t||h.deal||ruledOut(g,h.n)?'已有约定或无法出场':'')+
 proButton(13,'要求解释首发顺位','有替补出场记录且关系达到 45，信任 +4。否则信任 −3。')+
 proButton(14,'单独复盘','主帅关系 +4，士气 +2。')}
 <h4>搭档 · ${SQUAD[d.partner][0]}　${d.peers[d.partner]}</h4>
 <p>默契超过 50 时，两人同时在场可改善攻防。低于 50 时容易脱节。换掉默契达到 65 的搭档，原搭档默契 −3。</p>
 <select id="pro-peer" aria-label="选择队友">${peers.map(n=>`<option ${n===d.partner?'selected':''} value="${n}">${SQUAD[n][0]} · ${d.peers[n]} ${ruledOut(g,n)||''}</option>`).join('')}</select>
 ${a.social?'':proButton(10,'双人合练','搭档默契 +8，自己体能 −3，搭档 −2。',ruledOut(g,h.n)||g.club.squad[h.n].energy<45?'请先恢复体能或等待复出':'','peer')+proButton(11,'一起吃顿饭','搭档默契 +5，士气 +3。违约记录不会消失。','','peer')}`;
}
function proTerms(c){
 return `<div class="pro-contract"><div><small>固定周薪</small><b>£${c.wage}k</b></div><div><small>合同到期</small><b>${c.end}.06</b></div><div><small>队内定位</small><b>${STATUS_NAMES[c.role]}</b></div></div>
 <p>出场奖 £${c.app}k · 个人考核达到 70 分另加 £${c.merit}k</p>`;
}
function proCounterForm(c,o){
 const years=Array.from({length:2031-c.end},(_,i)=>c.end+i+1);
 return `<div class="pro-counter"><label>周薪再加<select id="pro-raise">${[1,2,3,5,8,10,15,20,25].map(n=>`<option value="${n}">+£${n}k</option>`).join('')}</select></label><label>续约至<select id="pro-end">${years.map(y=>`<option value="${y-2026}" ${o.end===y?'selected':''}>${y} 年</option>`).join('')}</select></label></div>
 ${proButton(27,'提交还价','让出 £1k 出场奖。年限越短，要价越高，越难谈成。只有一次机会，失败冷却 2–3 场。')}`;
}
function proDesk(){
 const h=g.hero,d=h.pro,c=d.contract,q=d.promise,o=d.offer,i=g.done.length;
 let next='';
 if(d.agent<0)next='<h4>选择本期经纪人</h4>'+PRO_AGENTS.map(([name,rate,tip],j)=>proButton(20+j,name+' · '+rate+'%',tip+' 本期签约后锁定。')).join('');
 else if(c.signed)next=q?`<p>顺位复核 · 三场可用比赛已过 ${q.games} 场，首发 ${q.starts}/${q.need} 次。</p>`:'<p>本期续约完成，合同已生效。</p>';
 else if(h.n===20&&g.current.id==='P01')next='<p>报到后可谈判。</p>';
 else if(d.wait>i)next=`<p>谈判冷却中，还需 ${d.wait-i} 场。</p>`;
 else if(o)next=`<h4>曼联${o.counter?'最终':'首轮'}报价</h4>${proTerms(o)}
 <p>谈判筹码 ${o.leverage} · ${i===o.expires?'本场':'下场'}开球前答复。新合同要求未来三场可出战比赛至少首发 ${o.role+1} 次，未兑现会影响士气和关系。</p>
 ${proButton(26,'接受并签字','从比赛日当天按新薪结算，每个赛季只能续约一次。')}
 ${o.counter?'':proCounterForm(c,o)}
 ${proButton(28,'保留原合同','暂缓一场。经纪人关系 −4。')}`;
 else next=`<h4>给经纪人下达谈判目标</h4><p>可用周薪空间 £${proBudget(g)}k。教练评价、首发、近三次考核、经纪人关系和难度决定报价。</p>`+['提高底薪','争取奖金','争取主力顺位'].map((name,k)=>{
  const f=proOffer(g,k);
  return proButton(23+k,name,`预计 £${f.wage}k / 周 · ${STATUS_NAMES[f.role]} · 出场 £${f.app}k · 表现 £${f.merit}k`);
 }).join('');
 return `<div class="pro-head"><span>${d.agent<0?'尚未委托':PRO_AGENTS[d.agent][0]+' · '+proRate(d)+'%'}</span><b>关系 ${d.rapport}</b></div>
 ${proTerms(c)}<p>本期税前 ${proCash(d.paid)}，含奖金 ${proCash(d.bonus)}。服务费 ${proCash(d.fees)}，扣费后 ${proCash(d.paid-d.fees)}。</p>
 ${next}<p>金额、顺位及代理关系均为游戏设定。参考 <a href="https://www.thepfa.com/-/media/the-pfa/agent-guidance.pdf" target="_blank" rel="noopener">PFA 球员代理指南 ↗</a></p>`;
}
function proJournal(){
 const h=g.hero,d=h.pro,s=proScene(g),p=d.pending;
 return `<div class="pro-head"><span>${h.name} · 个人手记</span><b>已兑现 ${d.history.filter(t=>t.ok).length}/${d.history.length}</b></div>
 ${s?`<h3>${s[0]}</h3><p>${s[1]}</p>`+[0,1].map(i=>proButton(30+i,s[2+i],(i?'找搭档，默契 +3':'向主帅表态，关系 +2')+'。目标为'+PRO_TASKS[s[4+i]]+'。')).join('')+'<p>两次合资格的机会内完成一次即可。第一项押上主帅信任，第二项押上搭档关系。</p>':
 p?`<h3>${p.title}</h3><p>你选了「${p.choice}」。目标为${PRO_TASKS[p.key]}，还剩 ${p.left} 次机会。${p.key==='study'?'上场后也可用有效配合兑现。':'缺席或不足 15 分钟不消耗次数。'}</p>`:'<p>今天没有新的约定。先看上一场留下的记录。</p>'}
 <h4>更衣室记录</h4>${d.log.map(line=>`<p class="pro-line">${line}</p>`).join('')||'<p>还没有记录。</p>'}<p>对白和人物反应均为球迷创作。</p>`;
}
function proUI(cmd,k,idx){
 let page=k,message='';
 if(cmd==='proact'){
  const n=idx==='peer'?Number($('#pro-peer').value):undefined;
  page=k<10?0:k<20?1:k<30?2:3;
  try{commit(g,k===27?[-1,59,27,+$('#pro-raise').value,+$('#pro-end').value]:proMove(k,n))}catch(e){message=e.message}
  draft=staffDraft(g);save();render(false);
 }
 const d=g.hero.pro;
 const info=message?`<div class="pro-feedback">${message}</div>`:cmd==='proact'&&d.log.length?`<div class="pro-feedback">${d.log[0]}</div>`:'';
 modal(PRO_PAGES[page],`<section class="pro-body"><div class="pro-tabs">${PRO_PAGES.map((name,i)=>`<button aria-pressed="${page===i}" data-act="protab:${i}">${name}</button>`).join('')}</div>${info}${[proTrain,proRoom,proDesk,proJournal][page]()}${button('close','返回比赛日','full')}</section>`);
}
function proResult(m){
 const v=m.personal,p=v.pay;
 return `<details class="pro-pay" ${v.life.length?'open':''}><summary>赛后手记 · 结算 ${proCash(p.gross-p.fee)}</summary>${v.life.map(s=>`<p>${s}</p>`).join('')}<p>${p.days} 天底薪 ${proCash(p.salary)}，奖金 ${proCash(p.bonus*1000)}，服务费 ${proCash(p.fee)}。未计税。</p></details>`;
}
function proFinal(h){
 const d=h.pro;
 return `<div class="utd-foot">总评 ${overall(h.n)} → ${proOverall(h)}　·　剧情兑现 ${d.history.filter(q=>q.ok).length}/${d.history.length}<br>合同至 ${d.contract.end} 年 · 本期扣费后 ${proCash(d.paid-d.fees)}</div>`;
}
