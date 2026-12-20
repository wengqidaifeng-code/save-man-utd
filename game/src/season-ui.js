function ground(s){return s.neutral?s.comp==='欧冠'?'马德里 · 大都会球场':'温布利':s.home?'主场':'客场'}
function competitionDesk(){
 const m=g.current,s=SEASON[m.id],first=s.leg===2?firstLeg(g,m):null,c=g.career;
 const intro=s.roundName?`${s.comp}${s.roundName} · ${ground(s)}${first?' · 首回合 '+scoreOf(first).join('–'):''}`:s.moved?`英超改期 · 原定 ${s.moved}`:'';
 return `<div class="campaignline"><button data-act="cups">杯赛进度</button><span>${intro||'欧冠 '+c.eu+' 分 · 足总杯 '+c.status.F}</span><button data-act="euro">欧冠排名</button></div>`;
}
function trophyReport(g,m,changed){
 const s=SEASON[m.id],c=g.career;
 const header=s.final?(m.verdict.includes('捧起')?'冠军 · '+s.comp:s.comp+' · 亚军'):s.comp+' · '+(s.roundName||'赛后简报');
 return [header,m.verdict,changed.join(' ')||`本季杯赛奖杯 ${c.titles.length} 座。${s.leg===1?'次回合按总比分决胜。':'联赛积分不变。'}`];
}
function tournamentCalendar(){
 const c=g.career,list=fixtures(g),played=games(g);
 const rows=list.map((id,i)=>{
  const s=SEASON[id],m=played[i];
  return `<button class="fixture calrow ${id===g.current.id?'nowgame':''}" ${m?`data-act="past:${i}"`:'disabled'}><span>${s.date}<small>${roundOf(id)?'英超 '+roundOf(id):s.comp}${s.moved?' · 改期':''}</small></span><b>${s.opp}<small>${ground(s)} ${s.roundName||''}</small></b><span>${m?scoreOf(m).join('–')+(m.pens?' 点':m.extra?' 加时':''):i===g.done.length?'本场':'待赛'}</span></button>`;
 });
 modal('赛季日历',`<div class="cupnav">${button('league','英超积分榜')}${button('cups','杯赛进度')}${button('leaders','队内数据')}</div>
 <p>已完成 ${played.length} 场 · 当前安排 ${list.length} 场。晋级后自动追加下一轮。</p>
 <p class="fine">${c.review||'11.12 目标复审 · 前十轮 14 分'}${c.checkpoint?`<br>圣诞档案 · 第 ${c.checkpoint.rank} 名，${c.checkpoint.pts} 分`:''}</p>
 ${c.movesLog.map(t=>`<p class="review-line">${t}</p>`).join('')}
 ${played.length?`<details ${played.length===list.length?'open':''}><summary>已赛战报 · ${played.length} 场</summary>${rows.slice(0,played.length).join('')}</details>`:''}${rows.slice(played.length).join('')}`);
}
function cupView(){
 const c=g.career;
 const stages={F:'斯坦福桥起步 · 单场淘汰，半决赛起移师温布利。',K:'八强前平局直接点球。半决赛两回合，决赛在温布利。',U:'36 队争夺 24 席。淘汰赛两回合，决赛单场。'};
 modal('杯赛进度',`<div class="cupboard">${Object.entries(TROPHIES).map(([k,name])=>{
  const ms=games(g).filter(m=>m.id[0]===k);
  const next=fixtures(g).slice(ms.length&&g.screen==='result'?g.done.length+1:g.done.length).find(id=>id[0]===k);
  return `<section><b>${name}</b><strong>${c.status[k]}</strong><p>${stages[k]}</p>
  ${next?`<p>下战 ${SEASON[next].date} · ${SEASON[next].opp} · ${ground(SEASON[next])}</p>`:''}
  ${ms.map(m=>`<button class="cupmatch" data-act="past:${games(g).indexOf(m)}"><span>${SEASON[m.id].date}　${SEASON[m.id].opp}<small>${SEASON[m.id].roundName||''}</small></span><b>${scoreOf(m).join('–')}${m.pens?' 点 '+m.pens.join('–'):m.extra?' 加时':''}</b></button>`).join('')}
  ${k==='U'?button('euro','查看欧冠联赛阶段','full'):''}</section>`;
 }).join('')}</div><p class="fine">足总杯第三轮和欧冠联赛阶段沿用公布的对阵。后续签位和改期按本局推演。总比分不计客场进球优势，战平加时 30 分钟，再平点球决胜。</p>${button('schedule','赛季日历','full')}`);
}
function euroView(){
 const {rows,team}=euroTable(g);
 modal('欧冠 · 联赛阶段',`<p>${team.p?`曼联第 ${team.rank} 名 · ${team.p} 场 ${team.pts} 分`:'每队 8 场，主客各 4 场'}　${team.p===8?g.career.status.U:''}</p>
 <div class="uclkey">1–8 直通　9–24 附加赛　25–36 出局</div>
 <table class="league euro"><thead><tr>${'名 球队 赛 胜 平 负 净 分'.split(' ').map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>
 ${rows.map(v=>`<tr class="${v.id===MANCHESTER?'united':''}">${[v.rank,v.name,v.p,v.w,v.d,v.l,signed(v.gd),v.pts].map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table>
 <p class="fine">其他队前六轮用公开赛果，最后两轮由游戏推演。依次比较积分、净胜球、进球、客场进球、胜场、客胜与对手合计表现。仍同分时按固定队序排序。</p>${button('cups','杯赛进度','full')}`);
}
let marketFilter={query:'',pos:'',sort:'value',limit:'',page:0};
const marketCount=12;
const cashEUR=v=>'€'+v+'m';
const wageText=d=>(d.wc==='EUR'?'€':'£')+d.wage+'k';
const digitField=(id,title,value,lo,hi)=>`<label>${title}<input id="${id}" type="number" min="${lo}" max="${hi}" inputmode="numeric" value="${value}"></label>`;
const pickField=(id,title,items,key)=>`<label>${title}<select id="${id}">${items.map(([a,b])=>`<option value="${a}" ${String(key)===String(a)?'selected':''}>${b}</option>`).join('')}</select></label>`;
function marketRows(){
 const f=marketFilter,q=f.query.trim().toLowerCase(),c=g.career;
 const sorters={value:(a,b)=>b.value-a.value,cheap:(a,b)=>a.value-b.value,wage:(a,b)=>gbpWeek(a)-gbpWeek(b),age:(a,b)=>b.born-a.born,ability:(a,b)=>overall(b.id)-overall(a.id)};
 const list=MARKET_DATA.filter(d=>{
  if(!represented(g,d.id)||f.pos&&f.pos!==d.pos)return false;
  if(q&&![d.en,d.name,d.club,d.pos].some(s=>s.toLowerCase().includes(q)))return false;
  if(f.limit==='loan')return loanable(d);
  if(f.limit==='watched')return c.watch.includes(d.id);
  if(f.limit==='terms')return !!activeOffer(g,d.id).fee;
  if(f.limit==='year')return d.contract===2027;
  if(f.limit==='cash')return clubQuote(g,d.id).ask*1000<=c.fund&&playerQuote(g,d.id).wage<=remainingPay(g);
  return !f.limit||valueGBP(d)<=Number(f.limit);
 }).sort(sorters[f.sort]);
 const pages=Math.max(1,Math.ceil(list.length/marketCount));
 f.page=bound(f.page,0,pages-1);
 const start=f.page*marketCount;
 const items=list.slice(start,start+marketCount).map(d=>{
  const o=activeOffer(g,d.id);
  const tag=o.closed?'暂停':o.fee?'谈合同':o.round?'回价':(2026-d.born)+' 岁';
  return `<button class="dealrow target" data-act="target:${d.id}"><strong>${overall(d.id)}</strong><span><b>${c.watch.includes(d.id)?'★ ':''}${d.name} · ${d.pos}</b><small>${d.club}　${tag}</small></span><em>${cashEUR(d.value)}<small>${wageText(d)}/周</small></em></button>`;
 }).join('');
 const pager=`<div class="ranknav"><button data-act="page:-1" ${!f.page?'disabled':''}>上页</button><b>${list.length} 人　${f.page+1} / ${pages}</b><button data-act="page:1" ${f.page+1>=pages?'disabled':''}>下页</button></div>`;
 $('#marketlist').innerHTML=pager+(items||'<p>没有符合条件的球员。可尝试其他位置或预算。</p>')+(list.length>7?pager:'');
}
function recruitmentView(tab=0,msg=''){
 const c=g.career,w=windowNow(g),coach=g.role==='coach';
 let items='';
 if(tab===0){
  const f=marketFilter;
  items=`<div class="filters"><input type="search" id="lookup" aria-label="检索球员" placeholder="搜中文名、英文名、俱乐部" autocomplete="off">
  ${pickField('position','位置',[['','全部'],...Object.keys(positionProfiles).map(k=>[k,k])],f.pos)}
  ${pickField('range','筛选',[['','全部球员'],['watched','我的关注'],['terms','待签合同'],['cash','预算内'],['loan','可租借'],['year','合同末年'],[15,'£15m 以内'],[35,'£35m 以内']],f.limit)}
  ${pickField('order','排序',[['value','身价最高'],['cheap','身价最低'],['wage','低薪优先'],['age','年轻优先'],['ability','能力最高']],f.sort)}</div><div id="marketlist"></div>`;
 }else if(tab===3){
  items=c.ledger.map(t=>`<p class="review-line">${t}</p>`).join('')||'<p>还没有谈判记录。</p>';
 }else{
  const players=registered(g).filter(n=>tab===1||forSale(g,n)).sort((a,b)=>c.contracts[a].end-c.contracts[b].end||c.contracts[b].wage-c.contracts[a].wage);
  items=tab===1?'<p class="fine">按合同到期时间排序。每五次可用机会考核新承诺，轮换、主力、核心分别应首发 1、3、4 场。</p>':'<p class="fine">意向买家和报价由游戏推演，每季最多出售四人。保护队长及剧情关键人选。</p>';
  items+=players.map(n=>{
   const t=c.contracts[n],p=g.club.squad[n],bid=tab===2?saleOffer(g,n):null;
   const text=bid?`${bid.buyer} · 意向 £${bid.price}m`:`${t.end} 年 · ${STATUS_NAMES[t.role]} · 士气 ${p.mood}`;
   return `<button class="dealrow target" data-act="${bid?'exitdeal':'contract'}:${n}"><strong>${shirt(g,n)}</strong><span><b>${SQUAD[n][0]} · ${SQUAD[n][1]}</b><small>${text}</small></span><em>£${t.wage}k<small>${bid?'可出售':t.loan?'租借':t.renewed?'已签':t.end===2027?'将到期':'合同'}</small></em></button>`;
  }).join('');
 }
 modal('转会与合同',`${budgetLine()}
 <div class="clubbar"><span>${SEASON[g.current.id].date} · ${w?w+'开放':'休市，可续约'}${coach?'':' · 只读'}</span>${button('finance','预算与报名')}</div>
 <div class="dealnav">${['引援','合同','出售','记录'].map((name,i)=>chip('office:'+i,name,i===tab)).join('')}</div>
 ${msg?`<p class="negotiation">${msg}</p>`:''}${items}
 <p class="fine">资料截面为 2026 年 12 月。身价来自 FotMob，周薪为 2026/27 税前固定薪资估计。能力、买家和报价为游戏推演。夏窗至 9 月 1 日，冬窗为 1 月 1 日至 2 月 1 日。</p>`);
 if(!tab){
  $('#lookup').value=marketFilter.query;
  $('.filters').oninput=()=>{
   marketFilter={query:$('#lookup').value,pos:$('#position').value,limit:$('#range').value,sort:$('#order').value,page:0};
   marketRows();
  };
  marketRows();
 }
}
function financesView(msg=''){
 const c=g.career,manager=g.role==='coach',winter=winterIds(g);
 modal('预算与报名',`${budgetLine()}${msg?`<p class="negotiation">${msg}</p>`:''}<p>已用周薪 £${weeklyCost(g)}k / £${c.cap}k${g.current.id==='P01'?'，另为巴莱巴预留 £150k':''}。本季浮动预留 ${gameMoney(c.escrow)}，已支付 ${gameMoney(c.bonusPaid)}。</p>
 <h4>调整预算分配</h4><p>按 52 周折算。£5.2m 转会费可换 £100k 周薪额度，最多上下三档。当前 ${signed(c.rebalance)} 档。</p>
 ${manager?`<div class="row">${button('budget:0','增加转会费')}${button('budget:1','增加周薪')}</div>`:''}
 <h4>冬窗欧冠补报 · ${winter.filter(n=>c.contracts[n].registered).length}/3</h4><p>冬窗新援仅在淘汰赛可用。按签约顺序自动补报前三人，可在 2 月 4 日前手动调整。</p>
 ${winter.map(n=>`<button class="benchpick" data-act="register:${n}" ${!manager||matchDay(g.current.id)>dayNumber('02.04')?'disabled':''}><b>${SQUAD[n][0]}</b><span>${c.contracts[n].registered?'已报 · 移除':'补报'}</span></button>`).join('')}
 <p class="fine">1 欧元按 £0.8555 固定折算，k 为千，m 为百万。欧冠仅模拟冬窗补报名额，其余注册规则简化。</p>${button('office','返回市场','full')}`);
}
function scoutProfile(n){
 const d=SCOUT[n],stats=SQUAD[n];
 const data=d?`<b>${d.en}</b><p>${d.club} · ${d.pos} · ${d.born} 年生 ·  ${d.contract?d.contract+' 年合同到期':'合同年限未披露'}</p>`:'';
 const source=d?.sourceWage||'https://fbref.com/en/squads/19538871/2026-2027/wages/Manchester-United-Wage-Details';
 const valuation=d?.sourceValue||'https://www.fotmob.com/teams/10260/squad/manchester-united';
 const wage=d?wageText(d):'£'+OWN_WAGES[n]+'k';
 const worth=d?d.value:OWN_VALUE[n];
 return `${d?signingTile(g,n,true)+portraitCredit(n):''}${data}<div class="scoutfacts"><div>估计身价<b>${cashEUR(worth)}</b><small>约 ${gameMoney(worth*EXCHANGE*1000)}</small></div><div>税前基本周薪<b>${wage}</b><small>约 £${d?gbpWeek(d):OWN_WAGES[n]}k</small></div></div>
 <div class="skillset">${(stats[1]==='GK'?['扑救','手型','开球','反应','出击','站位']:['速度','射门','传球','盘带','防守','身体']).map((k,i)=>`<span>${k}<b>${stats[i+2]}</b></span>`).join('')}</div>
 <p class="fine">2026.12 估值快照 · ${external(valuation,'FotMob')}　2026/27 估算周薪 · ${external(source,d?.wc==='GBP'?'Price of Sport':'FBref / Capology')}。能力值与谈判条件为模拟。</p>`;
}
function proposalView(n,tab=0,msg=''){
 const c=g.career,manager=g.role==='coach',w=windowNow(g),o=activeOffer(g,n),d=SCOUT[n],t=c.contracts[n];
 const name=SQUAD[n][0],sale=tab===2,terms=!sale&&(t||o.fee),bid=sale?saleOffer(g,n):null;
 const ask=playerQuote(g,n);
 let fields='',notes='',title='',action='';
 const allowed=manager&&!o.closed&&(tab===1?!t.renewed:!!w);
 if(sale){
  title='转出';notes=`${bid.buyer} 意向价 £${bid.price}m。成交后立即离队，释放 £${t.wage}k 周薪。`;
  fields=digitField('money','售价 · £m',o.ask||bid.price,1,300);action='acceptbid';
 }else if(terms){
  title=t?.loan?'租借中':t?'续约':'个人合同';
  notes=t?`当前合同至 ${t.end} 年，${t.loan?'租借自'+d.club+'，我方承担 '+t.share+'%，':''}周薪 £${t.wage}k，${STATUS_NAMES[t.role]}待遇。${t.renewed?'本期 '+t.apps%5+' 次机会，首发 '+t.starts+' 次。':'原有合同期限为游戏设定。'}`:
   `固定转会费 ${gameMoney(o.fee+o.later)}，另预留 ${gameMoney(o.bonus)}。下一场可上阵。`;
  if(!t?.renewed)notes+=` 经纪人希望 £${ask.wage}k 周薪、${STATUS_NAMES[ask.role]}待遇。签字费可抵部分薪水。${ask.pressure?'联赛排名较低，球员要求额外待遇。':''}`;
  fields=digitField('money','周薪 · £k',Math.ceil(ask.wage*(1-.025*o.round)),5,850)+digitField('signon','签字费 · £m',0,0,30)+digitField('duration','年限 · 1 至 5',ask.years,1,5)+pickField('promise','承诺',STATUS_NAMES.map((s,i)=>[i,s]),ask.role);
  action='contractoffer';
 }else{
  title='俱乐部谈判';
  const quote=clubQuote(g,n,o.delay||0,o.bonus||0);
  notes=`球探预计卖方要价 £${quote.ask}m。${quote.reasons.join('，')}。经纪人初步要求 £${ask.wage}k 周薪、${STATUS_NAMES[ask.role]}待遇。`;
  fields=digitField('money','固定总价 · £m',o.ask||Math.max(1,Math.round(valueGBP(d))),1,400)+pickField('deferred','下季支付',[[0,'全额现付'],[25,'25%'],[50,'50%']],o.delay||0)+digitField('appear','出场浮动 · £m',o.bonus||0,0,20);
  action='cluboffer';
 }
 modal(`${name} · ${title}`,`${budgetLine()}${scoutProfile(n)}
 ${!tab&&manager?`<div class="row">${button('watch:'+n,c.watch.includes(n)?'已关注 · 移除':'加入关注')}${loanable(d)&&allowed&&!terms?button('loan:'+n,'商谈租借'):''}</div>`:''}
 ${msg?`<p class="negotiation">${msg}</p>`:''}<p>${notes}</p>${tab===2?'':roomAgentLink(n)}
 ${allowed?`<div class="termgrid">${fields}</div><p class="negotiation" id="estimate"></p><p class="fine">第 ${o.round+1} / 3 次出价 · ${sale?'卖方确认后执行交易。':terms?'按合同期基本工资的 3% 收经纪费。出场承诺每五次机会考核一次。':'累计分期上限 £40m。十次出场后支付浮动款，签约时预留，赛季结束未触发则退回。'}</p>`:`<p class="fine">${o.closed?'本轮谈判已经结束。':t?.renewed?'本赛季已签字。':!manager?'仅主帅可谈判。':'现在休市，可先加入关注。'}</p>`}
 <div class="row">${button('office:'+tab,'返回')}${allowed?button(action+':'+n,sale?'确认出售':terms?'提交合同':'提交报价','red'):''}</div>`);
 if(!allowed)return;
 const update=()=>{
  const val=$('#money').valueAsNumber;
  const commission=terms?agentFee(val,$('#duration').valueAsNumber):0;
  const later=!sale&&!terms?val*10*Number($('#deferred').value):0;
  const now=sale?-val*1000:terms?(o.fee||0)+(o.bonus||0)+$('#signon').valueAsNumber*1000+commission:val*1000-later+$('#appear').valueAsNumber*1000;
  const pay=remainingPay(g)+(t?.wage||0)-(terms?val:0);
  $('#estimate').textContent=!Number.isFinite(now+pay)?'请补齐数值':`${terms?'经纪费 '+gameMoney(commission)+' · ':''}预计余款 ${gameMoney(c.fund-now)} · ${terms||sale?'可用周薪 £'+pay+'k':'下季累计应付 '+gameMoney(c.deferred+later)}`;
 };
 $('.termgrid').oninput=update;update();
}
function loanView(n,msg=''){
 const d=SCOUT[n],ask=loanQuote(g,n);
 modal('租借 · '+d.name,`${budgetLine()}${signingTile(g,n,true)}<p>${d.club} · 租至 2027 年 6 月。母队期待${STATUS_NAMES[ask.role]}待遇。分摊更多工资可压低费用。英格兰俱乐部租借同时最多两人，同一母队最多一人，英超对阵母队时回避。</p>
 ${msg?`<p class="negotiation">${msg}</p>`:''}
 <div class="termgrid">${digitField('loanfee','租借费 · £k',ask.fee,0,20000)}${pickField('share','我方薪资占比',[25,50,75,100].map(k=>[k,k+'%']),75)}${pickField('loanrole','出场承诺',STATUS_NAMES.map((x,i)=>[i,x]),ask.role)}</div>
 <p id="loanquote" class="negotiation"></p>
 <p class="fine">第 ${activeOffer(g,n).round+1}/3 次报价，和买断共用轮次。成交后下一场生效。</p>
 <div class="row">${button('target:'+n,'返回')}${button('borrow:'+n,'确认租借','red')}</div>`);
 const update=()=>{
  const q=loanQuote(g,n,Number($('#share').value));
  $('#loanquote').textContent=`预计费用 £${q.fee}k · 我方周薪 £${q.wage}k`;
 };
 $('#share').oninput=update;update();
}
function seasonAction(cmd,val){
 const n=Number(val),field=id=>$('#'+id).valueAsNumber,select=id=>Number($('#'+id).value);
 let action,tab=0;
 switch(cmd){
  case 'cups':cupView();return true;
  case 'euro':euroView();return true;
  case 'finance':financesView();return true;
  case 'target':proposalView(n);return true;
  case 'contract':proposalView(n,1);return true;
  case 'exitdeal':proposalView(n,2);return true;
  case 'page':marketFilter.page+=n;recruitmentView();return true;
  case 'loan':loanView(n);return true;
  case 'borrow':action=[-2,6,n,field('loanfee'),select('share'),select('loanrole')];break;
  case 'watch':action=[-2,3,n];break;
  case 'budget':action=[-2,4,n];break;
  case 'register':action=[-2,5,n];break;
  case 'cluboffer':action=[-2,0,n,field('money'),select('deferred'),field('appear')];break;
  case 'contractoffer':tab=g.career.contracts[n]?1:0;action=[-2,1,n,field('money'),field('signon'),field('duration'),select('promise')];break;
  case 'acceptbid':tab=2;action=[-2,2,n,field('money')];break;
  default:return false;
 }
 const finance=['budget','register'].includes(cmd);
 const incoming=(cmd==='borrow'||cmd==='contractoffer')&&SCOUT[n]&&!g.career.contracts[n];
 try{commit(g,action)}catch(e){
  if(finance)financesView(e.message);else if(cmd==='borrow')loanView(n,e.message);else proposalView(n,tab,e.message);
  return true;
 }
 if(cmd==='acceptbid'&&g.career.sold[n]&&draft.slice(2,13).includes(n)){
  draft.splice(2,11,...autoXI(g));
  if(draft[9]!==8)draft[14]&=~16;
 }
 save();render(false);
 const o=activeOffer(g,n);
 if(incoming&&g.career.contracts[n])unveilSigning(n);
 else if(finance)financesView(g.career.message);
 else if(cmd==='borrow'&&!o.closed&&o.round)loanView(n,g.career.message);
 else if(cmd==='watch'||!o.closed&&(o.fee||o.round))proposalView(n,tab,g.career.message);
 else recruitmentView(tab,g.career.message);
 return true;
}
