function oneYellowAway(g,n,comp){
 const p=g.club.squad[n],r=roundOf(g.current.id),y=p.yellow[comp];
 if(comp==='英超')return y===4&&r<=19||y===9&&r<=32||y===14;
 return comp==='欧冠'?y>=3&&y%2===1:y===1;
}
function jerseyCard(n){
 return `<span class="academy"><b>${overall(n)} <small>${SQUAD[n][1]}</small></b><strong>${n>=600?46:shirt(g,n)}</strong><em>${SQUAD[n][8]}</em></span>`;
}
function careerDesk(){
 const c=g.career,u=leagueSnapshot(g).team,w=windowNow(g);
 const out=registered(g).filter(n=>g.club.squad[n].med||Object.values(g.club.squad[n].red).some(Boolean)||Object.values(g.club.squad[n].ban).some(Boolean));
 const next=fixtures(g)[g.done.length+1];
 return `<div class="clubdesk">
 <button data-act="office"><small>${w?w+'开放':'合同管理'}</small><b>转会与合同</b><span>${gameMoney(c.fund)} 可用</span></button>
 <button data-act="doctor"><small>${out.length?'伤停 '+out.length+' 人':'无伤停'}</small><b>医疗与停赛</b><span>${next?nextGap(g)+' 天后再战':'赛季收官'}</span></button>
 <button data-act="league"><small>${u.p?'第 '+u.rank+' 名':'未开赛'}</small><b>英超积分榜</b><span>${u.p} 场 · ${u.pts} 分</span></button>
 </div>${signDesk()}<div class="delegate"><span>${g.current.id==='P01'?'8.25 巴莱巴将报到，已预留周薪':g.current.id==='P02'?'巴莱巴已报到 · 夏窗最后一次报价':g.current.id==='P19'?'冬窗开启 · 2 月 1 日截止':g.current.id==='P23'?'冬窗最后一次报价':next?'下场 '+SEASON[next].date+' · '+SEASON[next].opp:'联赛最后一轮'}</span><button data-act="assistant">委托助教本场 ›</button></div>`;
}
function careerResult(g,m){
 const c=g.career,u=leagueSnapshot(g).team,s=SEASON[m.id],[a,b]=scoreOf(m);
 const changed=m.log.filter(l=>/伤|复出|停 \d|停 \d+ 场|康复|休息|次机会|复审|价签|触球的价格|红牌/.test(l));
 if(m.verdict)return trophyReport(g,m,changed);
 const title=m.id==='P38'?`联赛收官 · 第 ${u.rank} 名`:m.id==='P15'?'圣诞前复盘':m.pens?'点球大战 '+m.pens.join('–'):a>b?'赢下比赛':a===b?'战成平局':'没能拿下';
 const detail=m.id==='P38'?`${u.w} 胜 ${u.d} 平 ${u.l} 负，进 ${u.gf} 球，失 ${u.ga} 球。${u.rank===1?'英超冠军！':u.rank>17?'跌入降级区。':'赛季共拿到 '+u.pts+' 分。'} 欧冠联赛阶段 ${c.eu} 分。`:
 m.id==='P15'?`15 轮 ${u.pts} 分，第 ${u.rank} 名，净胜球 ${signed(u.gd)}。相比原赛季的 11 分，变化 ${signed(u.pts-11)} 分。接下来对阵阿森纳。`:
 s.comp==='联赛杯'?`联赛杯 · ${c.cup}。杯赛不计入联赛。`:s.comp==='欧冠'?`欧冠已得 ${c.eu} 分。英超仍为 ${u.pts} 分。`:
 `英超 ${u.p} 轮 ${u.pts} 分，排名第 ${u.rank}，净胜球 ${signed(u.gd)}。${s.base?'原赛季本场 '+s.base.join('–')+'。':''}`;
 return [title,detail,changed.join(' ')||`董事会信任 ${g.staff.board}　更衣室凝聚 ${g.staff.unity}　球迷支持 ${g.club.fans}`];
}
function careerSchedule(){
 if(modern(g))return tournamentCalendar();
 const c=g.career,played=games(g),stage=c.checkpoint;
 const rows=fixtures(g).map((id,i)=>{
  const s=SEASON[id],m=played[i];
  return `<button class="fixture ${id===g.current.id?'nowgame':''}" ${m?`data-act="past:${i}"`:'disabled'}><span>${s.date}　${roundOf(id)?'英超 '+roundOf(id):s.comp}</span><b>${s.opp} · ${s.home?'主':'客'}${['K04','K05'].includes(id)?'⁕':''}</b><span>${m?scoreOf(m).join('–')+(m.pens?' 点':'')+' ›':i===g.done.length?'本场':'待赛'}</span></button>`;
 });
 modal('2026/27 · 赛季日历',`${button('league','英超积分榜 · 20 队','full')}${button('leaders','队内数据 · 出场 / 进球 / 助攻','full')}
 <p>已完成 ${played.length}/${rows.length} 场　·　欧冠 ${c.eu} 分<br>联赛杯 · ${c.cup}</p>
 <p>${c.review||'11.12 董事会复审 · 前十轮目标 14 分。'}<br>${stage?`圣诞档案 · 第 ${stage.rank}，${stage.pts} 分，净胜球 ${signed(stage.gd)}`:'第 15 轮后保留圣诞前成绩。'}</p>
 <p class="fine">含全部联赛、欧冠联赛阶段及联赛杯至八强。⁕ 为杯赛晋级后追加的架空对阵。后半程赛期按初始赛历模拟。</p>
 ${played.length?`<details ${played.length===rows.length?'open':''}><summary>已赛战报 · ${played.length} 场</summary>${rows.slice(0,played.length).join('')}</details>`:''}${rows.slice(played.length).join('')}`);
}
function leagueView(r=leagueRound(g)){
 const last=leagueRound(g),{rows,matches,team}=leagueSnapshot(g,r);
 const results=r?matches.slice(-10):[];
 modal('英超积分榜',`<div class="ranknav">${r>0?button('league:'+(r-1),'‹ 上轮'):'<span></span>'}<b>${r?'第 '+r+' 轮 / 38':'揭幕前'}</b>${r<last?button('league:'+(r+1),'下轮 ›'):'<span></span>'}</div>
 <table class="league"><thead><tr>${'名 队名 赛 胜 平 负 进 失 净 分'.split(' ').map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody>
 ${rows.map(v=>`<tr class="${v.id==='MUN'?'united':''} ${v.rank>17?'bottom3':''}">${[v.rank,LEAGUE_NAMES[v.id],v.p,v.w,v.d,v.l,v.gf,v.ga,signed(v.gd),v.pts].map(a=>`<td>${a}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p class="fine">按积分、净胜球、进球数排序，同值并列。每轮全部结算，杯赛不计分。前 15 轮其他球队沿用策划数据，之后模拟赛果。</p>
 ${r?`<h4>第 ${r} 轮 · 10 场赛果</h4><p>曼联近况　${team.form.slice(-5).map(v=>({w:'胜',d:'平',l:'负'})[v]).join('　')}</p>${results.map(m=>`<div class="leaguepair"><span>${LEAGUE_NAMES[m.h]}</span><b>${m.x} – ${m.y}</b><span>${LEAGUE_NAMES[m.a]}</span></div>`).join('')}`:''}
 ${button('schedule','赛程与战报','full')}`);
}
function budgetLine(){
 const c=g.career;
 return `<div class="balance"><span>可用资金<b>${gameMoney(c.fund)}</b></span><span>周薪余量<b>£${remainingPay(g)}k</b></span><span>下季应付<b>${gameMoney(c.deferred)}</b></span></div>`;
}
function marketView(tab=0,msg=''){
 if(modern(g))return recruitmentView(tab,msg);
 const c=g.career,w=windowNow(g),manager=g.role==='coach';
 const playerRow=(n,subtitle,action,btn)=>`<button class="dealrow" ${action?`data-act="${action}"`:'disabled'}><strong>${overall(n)}</strong><span><b>${SQUAD[n][0]} · ${SQUAD[n][1]}</b><small>${subtitle}</small></span><em>${btn}</em></button>`;
 let items;
 if(tab===0){
  items=Object.keys(RECRUITS).map(Number).filter(n=>!c.contracts[n]).map(n=>{
   const o=activeOffer(g,n),a=RECRUITS[n];
   return playerRow(n,`${a[2]} · ${a[3]} 岁 · ${a[0][8]}<br>估价 £${a[4]}m　周薪 £${a[5]}k`,manager&&w&&!o.closed?'deal:'+n:'',o.closed?'已退出':!w?'休市':o.fee?'谈合同 ›':o.round?'再报价 ›':'报价 ›');
  }).join('')||'<p>已签下全部目标。</p>';
 }else if(tab===1){
  items=registered(g).sort((a,b)=>c.contracts[a].end-c.contracts[b].end||c.contracts[b].wage-c.contracts[a].wage).map(n=>{
   const t=c.contracts[n],closed=activeOffer(g,n).closed;
   return playerRow(n,`£${t.wage}k / 周 · ${t.end} 年 · ${STATUS_NAMES[t.role]}${t.renewed?`<br>本期 ${t.apps%5} 次机会，首发 ${t.starts} 次 · 士气 ${g.club.squad[n].mood}`:''}`,manager&&!t.renewed&&!closed?'deal:'+n:'',t.renewed?'已签':closed?'暂停':t.end===2027?'即将到期 ›':'续约 ›');
  }).join('');
 }else if(tab===2){
  items=registered(g).filter(n=>BUYERS[n]&&!c.contracts[n].renewed).map(n=>{
   const [club,price]=BUYERS[n],closed=activeOffer(g,n).closed;
   return playerRow(n,`${club} · 报价 £${price}m<br>腾出 £${c.contracts[n].wage}k / 周`,manager&&w&&!closed?'sell:'+n:'',closed?'已退出':!w?'休市':'谈售价 ›');
  }).join('')||'<p>暂无意向买家。</p>';
 }else items=c.ledger.map(t=>`<p class="review-line">${t}</p>`).join('')||'<p>暂无交易记录。</p>';
 modal('转会与合同',`${budgetLine()}<p class="fine">${manager?'':'当前身份仅可查阅。'}${SEASON[g.current.id].date} · ${w?w+'开放':'休市，可续约'}　夏窗至 9.01，冬窗 1.01 – 2.01。每场备战时办理。虚构引援及模拟薪资，k 为千，m 为百万英镑。</p>
 <div class="dealnav">${['引援','合同','出售','记录'].map((label,i)=>chip('office:'+i,label,tab===i)).join('')}</div>
 ${msg||c.message?`<p class="negotiation">${msg||c.message}</p>`:''}
 ${tab===1?`<p class="fine">已用周薪 £${weeklyCost(g)}k / £${c.cap}k${g.current.id==='P01'?'，另为巴莱巴预留 £145k':''}。每五次可出场机会检查一次首发承诺，轮换至少 1 次，主力 3 次，核心 4 次。</p>`:tab===2?'<p class="fine">每季最多售出三人，伤员暂缓体检。已续约球员本季不再出售。</p>':''}${items}`);
}
function dealView(n,sell=false,msg=''){
 const c=g.career,t=c.contracts[n],o=activeOffer(g,n),a=RECRUITS[n],terms=!sell&&(t||o.fee),ask=agentRequest(g,n);
 const num=(id,label,v,lo,hi)=>`<label>${label}<input id="${id}" type="number" inputmode="numeric" min="${lo}" max="${hi}" value="${v}"></label>`;
 const select=(id,label,opts,index)=>`<label>${label}<select id="${id}">${opts.map((v,i)=>`<option value="${i}" ${i===index?'selected':''}>${v}</option>`).join('')}</select></label>`;
 const fields=sell?`${num('money','总价 · £m',o.ask||BUYERS[n][1],1,110)}`:
 terms?`${num('money','周薪 · £k',Math.ceil(ask.wage*(1.06-.025*o.round)),5,400)}${num('bonus','签字费 · £m',0,0,12)}${num('years','到 6 月 · 合同年数',ask.years,1,5)}${select('status','出场承诺',STATUS_NAMES,ask.role)}`:
 `${num('money','总报价 · £m',o.ask||a[4],1,140)}${select('later','付款方式',['全额现付','25%','50%'],0)}`;
 const intro=sell?`${BUYERS[n][0]}愿出 £${BUYERS[n][1]}m。报价被接受后立即离队。`:
 terms?`${t?`现有合同至 ${t.end} 年，周薪 £${t.wage}k。续约须延长年限。`:`成交时扣除 ${gameMoney(o.fee)}，另有 ${gameMoney(o.later)} 延后支付。下一场起注册，冬窗新援不参加欧冠联赛阶段。`} 经纪人期望周薪约 £${ask.wage}k，${STATUS_NAMES[ask.role]}待遇。承诺会影响士气。`:
 `${a[2]} · ${a[3]} 岁 · ${a[0][8]}。估价 £${a[4]}m，预计周薪 £${ask.wage}k。分期会抬高要价，累计延期上限 £40m。双方签字后才扣款。`;
 modal(`${SQUAD[n][0]} · ${sell?'谈售价':t?'续约':terms?'个人待遇':'俱乐部报价'}`,`${budgetLine()}<p>${intro}</p>
 ${!t?`<div class="skillset">${['速度','射门','传球','盘带','防守','身体'].map((k,i)=>`<span>${k}<b>${a[0][i+2]}</b></span>`).join('')}</div>`:''}
 ${msg?`<p class="negotiation">${msg}</p>`:''}
 <div class="termgrid">${fields}</div><p id="mathline" class="negotiation"></p><p class="fine">第 ${o.round+1} / 3 次报价 · 整数填写，谈崩后对方会暂停谈判。合同按 2027 年 6 月为第 1 年到期日。</p>
 <div class="row">${button('office:'+(sell?2:t?1:0),'返回')}${button((sell?'sold':terms?'terms':'bid')+':'+n,sell?'确认售价':terms?'提交合同':'提交报价','red')}</div>`);
 const update=()=>{
  const amount=$('#money').valueAsNumber;
  const cash=terms?(o.fee||0)+$('#bonus').valueAsNumber*1000:sell?-amount*1000:amount*(100-Number($('#later').value)*25)*10;
  const balance=c.fund-cash;
  const pay=remainingPay(g)+(t?.wage||0)-(terms?amount:0);
  $('#mathline').textContent=!Number.isFinite(balance+pay)?'请填入完整数字':balance<0||pay<0?'本次方案超出预算':`成交后余款 ${gameMoney(balance)} · ${terms||sell?'可用周薪 £'+pay+'k':'下季累计应付 '+gameMoney(c.deferred+amount*1000-cash)}`;
 };
 $('.termgrid').oninput=update;update();
}
function seasonLeaders(){
 const rows=rosterIds(g).map(n=>({n,...g.club.squad[n]})).filter(p=>p.mins).sort((a,b)=>b.goals-a.goals||b.assists-a.assists||b.mins-a.mins);
 modal('队内数据',`<p>各项赛事合计 · 包含已离队球员</p><table class="league"><thead><tr><th>号</th><th>球员</th><th>首发</th><th>分钟</th><th>进球</th><th>助攻</th></tr></thead><tbody>
 ${rows.map(p=>`<tr><td>${shirt(g,p.n)}</td><td>${SQUAD[p.n][0]}${g.career.sold[p.n]?'＊':''}</td><td>${games(g).filter(m=>m.xi.includes(p.n)).length}</td><td>${p.mins}</td><td>${p.goals}</td><td>${p.assists}</td></tr>`).join('')}</tbody></table>
 ${rows.length?'':'<p>首场结束后更新。</p>'}${button('schedule','返回赛程','full')}`);
}
function medicalView(msg=''){
 const c=g.career,roster=registered(g),ps=g.club.squad;
 const hurt=roster.filter(n=>ps[n].med||ps[n].risk);
 const bans=roster.filter(n=>Object.values(ps[n].red).some(Boolean)||Object.values(ps[n].ban).some(Boolean));
 const names=n=>`<b>${SQUAD[n][0]} · ${SQUAD[n][1]}</b>`;
 const near=roster.filter(n=>oneYellowAway(g,n,compOf(g.current.id)));
 modal('医疗与停赛',`<p>随队报告 · ${SEASON[g.current.id].date}　${gameMoney(c.fund)} 可用</p>
 ${msg?`<p class="negotiation">${msg}</p>`:''}
 <h4>伤病与复出 · ${hurt.length} 人</h4>
 ${hurt.map(n=>{
  const a=ps[n].med;
  if(!a)return `<p>${names(n)}<br>复出观察还剩 ${ps[n].risk} 场，超过 60 分钟会增加复发风险。</p>`;
  const target=fixtures(g).slice(g.done.length+1).find(id=>{
   const gap=matchDay(id)-matchDay(g.current.id);
   return gap+(a.plan===1?Math.floor((a.extra+gap)/4):0)>=a.left;
  });
  return `<div class="injury">${names(n)}<p>${a.title} · 余 ${a.left} 天 · ${['常规','专项','保守'][a.plan]}<br>${target?'预计 '+SEASON[target].date+' 可出战'+SEASON[target].opp:'预计本赛季无法再上阵'}</p><progress max="${a.days}" value="${a.days-a.left}"></progress>
  ${a.setAt!==g.current.id&&g.role==='coach'?`<div class="row">${a.plan!==2?button('rest:'+n,'保守恢复'):''}${a.plan!==1?button('rehab:'+n,'专项 £150k','red'):''}</div>`:''}</div>`;
 }).join('')||'<p>目前没有伤员。密集赛程下，连续首发和高压逼抢会增加风险。</p>'}
 <p class="fine">伤病按比赛间隔天数恢复。专项康复加快约 25%，复出观察 3 场。保守恢复免费，复出体能更好，观察 1 场。常规为 2 场。</p>
 <h4>停赛 · ${bans.length} 人</h4>
 ${bans.map(n=>`<p>${names(n)}<br>${Object.entries({'国内红牌':ps[n].red.domestic,'欧战红牌':ps[n].red.europe,...ps[n].ban}).filter(([,v])=>v).map(([k,v])=>`${k} ${v} 场`).join(' · ')}</p>`).join('')||'<p>目前无人停赛。</p>'}
 <p>本场再吃一黄将停赛　${near.map(n=>SQUAD[n][0]).join('、')||'无'}</p>
 <p class="fine">模拟规则 · 两黄或破坏明显进球机会停 1 场，严重犯规停 3 场。国内红牌跨英超和联赛杯，欧战单算。英超前 19 轮 5 黄、前 32 轮 10 黄、赛季 15 黄分别停 1、2、3 场。联赛杯、足总杯分别 2 黄，欧冠第 4、6、8 黄停 1 场。</p>`);
}
function careerAction(cmd,val){
 if(!g)return;
 if(modern(g)&&seasonAction(cmd,val))return;
 const n=Number(val),c=g.career,field=k=>$('#'+k).valueAsNumber,select=k=>Number($('#'+k).value);
 if(cmd==='league')return leagueView(val===undefined?undefined:n);
 if(cmd==='leaders')return seasonLeaders();
 if(cmd==='office')return marketView(n||0);
 if(cmd==='doctor')return medicalView();
 if(cmd==='deal'||cmd==='sell')return dealView(n,cmd==='sell');
 if(cmd==='assistant')return modal('委托本场比赛？',`<p>助教将重新挑选首发、制定战术并临场换人。已经办理的交易和康复方案保留，赛果及伤停会计入本赛季。</p><div class="row">${button('close','自己带队')}${button('delegate','委托并看战报','red')}</div>`);
 if(cmd==='delegate'){commit(g,[-4]);showGame();return}
 let action,tab=0;
 switch(cmd){
  case 'bid':action=[-2,0,n,field('money'),select('later')*25];break;
  case 'terms':action=[-2,1,n,field('money'),field('bonus'),field('years'),select('status')];tab=c.contracts[n]?1:0;break;
  case 'sold':action=[-2,2,n,field('money')];tab=2;break;
  case 'rest':case 'rehab':action=[-3,n,cmd==='rest'?2:1];break;
  default:return;
 }
 try{commit(g,action)}catch(e){return action[0]===-3?medicalView(e.message):dealView(n,cmd==='sold',e.message)}
 if(c.sold[n]&&draft.slice(2,13).includes(n))draft.splice(2,11,...autoXI(g));
 save();render(false);
 if(action[0]===-3)return medicalView(c.message);
 const o=activeOffer(g,n);
 if(!o.closed&&(o.fee||o.round))return dealView(n,cmd==='sold',c.message);
 marketView(tab,c.message);
}
