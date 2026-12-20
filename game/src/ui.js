const $=s=>document.querySelector(s);
const main=$('#main'),pop=$('#pop');
const glyphs={
  device:'<rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M11 18h2M9 3h6"/>',
  flag:'<path d="M5 21V4m0 1c5-5 9 4 15-1v10c-6 5-10-4-15 1M2 21h7"/>',
  book:'<rect x="5" y="5" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="5" rx="1" fill="currentColor"/><path d="m9 16 3-4 3 2m1-4v4h-4"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.4 9a2.7 2.7 0 1 1 4.3 2.2Q12 12.5 12 14m0 3v.1"/>',
  go:'<path d="m9 5 7 7-7 7"/>',back:'<path d="M20 12H4m7 7-7-7 7-7"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',check:'<path d="m4 13 5 5L20 6"/>',
  user:'<circle cx="12" cy="7" r="4"/><path d="M4 21v-2a8 6 0 0 1 16 0v2"/>',
  clock:'<circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/>',
  play:'<path d="M6 4v16l13-8Z" fill="currentColor"/>',
  retry:'<path d="M3 4v6h6M3 10a9 9 0 1 1 1 7"/>',
  motion:'<path d="m3 6 7 6-7 6m9-12 7 6-7 6"/>',
  chart:'<path d="M4 20h16M6 16v-4m6 4V5m6 11V9"/>'
};
function icon(name,size=21){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${glyphs[name]}</svg>`}
const mark=`<img class="crest" src="${BADGE}" alt="曼联队徽">`;
const key='ot-survival:'+PACK+':',pref='ot-survival:prefs';
let blocked=false,unreadable=false,saved={},prefs={audio:false,fast:matchMedia('(prefers-reduced-motion: reduce)').matches};
let g=null,screen='home',pick=-1,mode='rescue',role='coach',ctx,toastTimer;
function get(k){
  try{return localStorage.getItem(k)}catch{blocked=true;return null}
}
function put(k,v){
  try{localStorage.setItem(k,JSON.stringify(v))}catch{blocked=true}
}
function loadSlots(){
  try{
    const a=JSON.parse(get(pref));
    if(a&&typeof a.audio==='boolean'&&typeof a.fast==='boolean')prefs=a;
  }catch{}
  for(const k of Object.keys(MODES)){
    try{
      const raw=get(key+k);
      if(raw){const v=JSON.parse(raw);if(v.game.mode!==k||!Number.isFinite(v.ts))throw Error();replay(v.game);saved[k]=v}
    }catch{unreadable=true;locks.add(k)}
  }
}
function save(){
  const v={ts:Date.now(),game:archive(g)};
  saved[g.mode]=v;
  if(!locks.has(g.mode))put(key+g.mode,v);
}
function tone(kind=0){
  if(!prefs.audio)return;
  try{
    ctx??=new AudioContext();
    if(ctx.state==='suspended')ctx.resume();
    const t=ctx.currentTime;
    for(const [i,hz] of (kind===2?[440,554,659]:kind===1?[350,523]:[310]).entries()){
      const o=ctx.createOscillator(),a=ctx.createGain(),when=t+i*.068;
      o.frequency.value=hz;o.type='sine';
      a.gain.setValueAtTime(.001,when);a.gain.exponentialRampToValueAtTime(.07,when+.012);a.gain.exponentialRampToValueAtTime(.0001,when+.18);
      o.connect(a).connect(ctx.destination);o.start(when);o.stop(when+.2);
    }
  }catch{prefs.audio=false;notify('当前浏览器无法播放提示音')}
}
function notify(s){$('#toast').textContent=s;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').textContent='',2700)}
function icoButton(act,label,graphic){return `<button class="util" data-act="${act}" title="${label}" aria-label="${label}">${icon(graphic)}</button>`}
function head(label){
  return `<header><div class="brand">${label?icoButton('back','返回主菜单','back')+`<b>${label}</b>`:mark+`<b>红魔重启计划</b>`}</div>
  <div class="utilities">${icoButton('device','换设备玩','device')}${icoButton('audio',prefs.audio?'关闭音效':'开启音效',prefs.audio?'sound':'mute')}${icoButton('help','玩法与设置','help')}</div></header>`;
}
function button(act,text,style='',sym=''){return `<button class="btn ${style}" data-act="${act}">${sym?icon(sym,18):''}${text}</button>`}
function heroEntry(k,title,desc,ico){
  const a=saved[k]?.game;
  const active=unfinished(a);
  return `<button class="ticket ${k}" data-act="${k==='corner'?'corner':k==='summer'?'summer':'choose'}"><span class="ticket-icon">${icon(ico,30)}</span><span><strong>${title}</strong><small>${active?(a.after?'查看结算':'继续上次进度')+'　·　'+ROLES[a.role]:desc}</small></span>${icon('go',24)}</button>`;
}
function home(){
  return `<section class="home">${head('')}<div class="splash">
    <div class="season"><i></i>2026/27 <span>赛季</span><em></em> 赛季重启</div>
    <h1>${$('#title').innerHTML}</h1>
    <div class="tickets">${heroEntry('summer','从 8 月 22 日开局','真实球员市场 · 四线争冠','book')}${heroEntry('corner','先救这一球','90+3′　客场 1–2　右侧角球','flag')}${heroEntry(preferredSeries(),'接过这支曼联','七场接管 · 变阵 / 换人 / 伤停','book')}${button('showmedia','发布会 · 安菲尔德前夜','room-promo')}<div class="extras"><button data-act="playas:player"><b>现役球员</b> · 30 人 ${icon('go',15)}</button><button data-act="playas:rookie"><b>自建新援</b> · 8 位置 ${icon('go',15)}</button></div>${pressEntry()}<div class="extras"><button data-act="album"><b>球员图鉴</b> · 30 张 ${icon('go',15)}</button><button data-act="bus">大巴围堵 · 试玩 ${icon('go',15)}</button></div></div>
  </div>
  <footer><span>非商业球迷作品 · <button data-act="credits">影像署名</button></span><button class="handoff" data-act="sharePlain">分享游戏 / 输入进度码</button></footer></section>`;
}
function chip(act,text,active){return `<button class="chip ${active?'chosen':''}" data-act="${act}" aria-pressed="${active}">${text}</button>`}
function setup(){
  const card=MODES[mode],i=teamIndex(role);
  const a=saved[mode]?.game,canResume=unfinished(a)||mode==='summer'&&a?.complete;
  return `${head('接过这支曼联')}<section class="setup pane">
    <div class="section-label">选择赛程</div>
    <div class="switch summerline">${chip('chooseMode:summer','08.22　夏天重来 · 联赛与三项杯赛',mode==='summer')}</div>
    <div class="switch tracks">${['seven','rescue','C03','P10'].map(k=>chip('chooseMode:'+k,MODES[k].name,mode===k)).join('')}</div>
    <div class="intro"><div class="eyeline">${card.tag}　/　${mode==='summer'?'08.22 – 05.30':mode==='seven'?'五场英超，两场欧冠':mode==='rescue'?'三场英超，一场欧冠':mode==='C03'?'中场 2–1':'90′　2–4'}</div>
    <h2>${mode==='summer'?'夏窗还剩十天':mode==='seven'?'从安菲尔德开始':mode==='rescue'?'一分够不够？':mode==='C03'?'两球不是保险':'补时牌还亮着'}</h2>
    <p>${card.intro}</p>${mode==='summer'&&a&&a.edition!==8?'<p class="desk-note">续玩将保留 0.7 旧市场和赛程。体验 258 人转会市场与三项杯赛，请先用顶部设备按钮备份旧进度，再重新开局。</p>':''}</div>
    ${['seven','summer','rescue'].includes(mode)?difficultyMenu():''}
    <div class="section-label">选择身份</div>
    <div class="switch">${Object.keys(ROLES).map(k=>chip('chooseRole:'+k,ROLES[k],role===k)).join('')}</div>
    ${i&&['summer','seven','rescue'].includes(mode)?selectionPanel(role):`<div class="role-detail"><strong>${icon('user',17)}${card.names[i]}</strong><p>${i===0&&['seven','rescue'].includes(mode)?'每周只有两次安排。挑首发、读对手、临场换人，还要兑现更衣室的承诺。':card.tasks[i]}</p></div>`}
    <div class="row">${canResume?button('resume:'+mode,a.after?`查看结算`:`续玩 · ${ROLES[a.role]}`):''}${button('start',canResume?'重新开局':'进入比赛','red','play')}</div>
    <small class="footnote">${a?.orders&&!a.moves?'旧档沿用旧规则，新开局体验 0.6 战术和换人。':blocked?'存储受限，进度只在本页保留。':'每条赛程自动保存最近一局，可随时退出。'}</small>
  </section>`;
}
function coachText(){
  if(g.hero)return pathSignal();
  const m=g.current,s=SEASON[m.id];
  if(g.staff&&g.role==='coach')return `${SHAPES[m.scheme][1]}　·　换人 ${m.subs}/5　·　窗口 ${m.windows}/3`;
  if(g.career)return SEASON[m.id].clue;
  if(g.mode==='seven')return seasonSignal(g);
  if(g.mode==='corner')return m.actions.length?'普通换人已用完，只能调整场上站位。':`已用完 5 个换人名额　·　${DEFENCE[g.def][0]}`;
  if(g.mode==='C03')return `曼联半场换人 ${m.subs}/5　·　已用窗口 ${m.windows}/3`;
  if(g.mode==='P10')return '补时共 8 分钟　·　模拟残局';
  const t=table(g);
  if(g.role==='coach'&&g.done.length<2)return `新人已获 ${g.promise}/30 分钟　·　${m.id==='P13'?'两场内兑现':'本场到期'}`;
  if(m.id==='U06')return g.role==='rookie'?'未进欧冠名单　·　仅看台观察':'欧冠单独结算，不计入联赛目标';
  return `联赛已拿 ${t.earned} 分　·　目标 4 分`;
}
function scoreboard(result=false){
  const m=g.current,s=SEASON[m.id],score=scoreOf(m);
  return `<div class="scoreboard">
    <div class="game-meta"><span>${s.date}　${s.comp}${s.roundName||''} · ${s.neutral?'中立场':s.home?'主场':'客场'}</span><strong>${result?'全场结束':g.staff?m.minute+'′':m.clock[m.actions.length]}</strong><span>${isSeries(g)?`第 ${g.done.length+1} / ${fixtures(g).length} 场`:g.training?'固定教学':g.mode==='corner'?'自由推演':'独立残局'}</span></div>
    <div class="score"><b><i></i>曼联</b><strong>${score[0]} <em>–</em> ${score[1]}</strong><b>${s.opp}<i></i></b></div>
    ${result?'':`<div class="signal">${coachText()}</div>`}
  </div>`;
}
function roleBadge(){
  const sw=!challenger&&g.mode==='corner'&&!g.current.actions.length;
  return `<button class="identity" ${sw?'data-act="roles"':'disabled'}>${icon('user',15)}${g.hero?.name||MODES[g.mode].names[teamIndex(g.role)]}${sw?icon('go',14):''}</button>`;
}
function match(){
  const m=g.current,c=cardFor(g),opt=c.options[pick],last=m.actions[0];
  return `${head(MODES[g.mode].name)}
  <section class="field-layout">
    <article class="field pane">${scoreboard()}
      <div id="board">${pitch(g,opt)}</div>
      <div class="legend"><span><i></i>曼联</span><span><i></i>对手</span><span class="line">跑位 / 传球</span><span class="ring">空当</span></div>
    </article>
    <article class="decision pane">
      <div class="subhead">${roleBadge()}<small>${m.xi?PRESS[m.press]+' · '+DRILLS[m.drill]+'课　':''}决定 ${last?2:1} / 2</small></div>
      ${g.staff?staffPanel():''}
      ${last?`<div class="receipt"><b>${last.title}</b>　${last.text}</div>`:''}
      <h2>${c.title}</h2><p>${c.body}</p>
      <div class="options">${c.options.map((o,i)=>`<button class="option" data-act="pick:${i}" aria-pressed="${i===pick}"><span>${'ABC'[i]}</span><div><b>${o.title}</b><small>${o.gain}</small></div>${icon(i===pick?'check':'go',17)}</button>`).join('')}</div>
      <div class="hint ${opt?'warning':''}" aria-live="polite">${opt?'代价　'+opt.risk:'点选预览跑位，再点一次确认'}</div>
      <button class="btn red full" data-act="commit" ${!opt?'disabled':''}>${opt?'确认 · '+opt.title:'确认决定'}</button>
      ${opt?.style?`<small class="objective">本次目标　${assignment(g,opt.style)}</small>`:''}
    </article>
    <div class="analysis-line">${g.mode==='corner'?`<span>塞尔赫斯特公园　·　81′ 姆贝乌莫扳回一球</span>${challenger?'好友挑战':!last?`<button data-act="defence">调整防守站位 ${icon('go',14)}</button>`:''}`:
      `<span>助教观察　${SEASON[m.id].clue}</span>${isSeries(g)?`<button data-act="schedule">赛程与负荷 ${icon('go',14)}</button>`:''}`}</div>
  </section>`;
}
function jumpResult(m){
  if(g.hero)return personalResult(m);
  if(g.career)return careerResult(g,m);
  const score=scoreOf(m),s=SEASON[m.id];
  const win=score[0]>score[1],level=score[0]===score[1];
  if(g.mode==='corner'){
    const a=m.actions;
    const title=win?'绝杀，带走三分！':level?'这一分，抢回来了。':'终场哨响，差了一步。';
    const rank={'1,2':'曼联 11 分，第 19 名。水晶宫 11 分。','2,2':'曼联 12 分，第 18 名。水晶宫 9 分。','3,2':'曼联 14 分，第 16 名。水晶宫 8 分。'}[String(score)];
    return [title,`赛季对照 · 马奎尔后点顶偏，曼联 1–2 落败。${rank?'单改本场，'+rank:`单改本场，曼联 ${11+points(score)} 分。`}`,a[0].before[0]!==a[0].after[0]?'扳平之后，你选择了「'+a[1].title+'」。':'第一波没能扳平，你选择了「'+a[1].title+'」。'];
  }
  if(g.mode==='C03')return [m.nextCup?'守住了杯赛席位':'联赛杯止步第三轮',
    `${m.pens?'点球大战 '+m.pens.join('–')+'。':''}${m.nextCup?'晋级签位为 10.28 客战曼城，三天后还要踢切尔西。':'没有下一轮，空出一天训练。'}本局到此结束。`,'赛季对照 · 布莱顿在第 65 和 69 分钟各入一球，曼联 2–3 出局。'];
  if(g.mode==='P10')return [win?'从两球落后到逆转':level?'追平了，补时还没白等':'终场前没能追回来',`赛季对照 · 双方战成 4–4。你的结果让这轮联赛积分变化 ${signed(points(score)-1)} 分。`,'只统计接手后的补时阶段。'];
  if(g.mode==='seven')return seasonRecap(g);
  const t=table(g),final=m.id==='P15',pass=t.earned>=4;
  const title=final?(pass?'救火成功':'未达目标，等待复审'):win?'拿下这一场':level?'终场握手言和':'没能守住这一场';
  const detail=final?`三场英超拿到 ${t.earned} 分，目标 4 分。联赛累计 ${t.pts} 分，净胜球 ${signed(t.gd)}，较同期${t.delta===0?'积分持平':`积分 ${signed(t.delta)}`}。`:
    `${s.comp}基准 ${s.base.join('–')}。${m.id==='U06'?'本场不计入联赛。':`联赛已拿 ${t.earned} 分，目标 4 分。`}下一场对阵${SEASON[RUN[g.done.length+1]].opp}。`;
  let personal='';
  if(g.role==='coach'){
    personal=`新人上场 ${g.promise} 分钟。${m.id==='P13'?(g.promise>=30?'已兑现轮换承诺。':`下一场还欠 ${30-g.promise} 分钟。`):g.promise>=30?'兑现承诺，队友愿意接应。':'轮换失约，队友接应变少。'}`;
  } else{
    const via=g.role==='rookie'?'新援':'队长';
    const acts=games(g).filter(f=>g.role!=='rookie'||f.id!=='U06').flatMap(f=>f.actions);
    const n=acts.filter(a=>a.success).length;
    personal=`${via} · ${n}/${acts.length} 次场上任务达标。${final?(g.role==='rookie'?(n>=5?'说明书找到了。':'球衣刚好合身。'):(n>=5?'队友开始主动找你。':'下次还叫我。')):m.id==='U06'&&g.role==='rookie'?'本场看台观察不计出场。':'回看选择，看看哪一步制造了机会。'}`;
  }
  return [title,detail,personal];
}
function comparison(m){
  const ref=prior?.mode===g.mode&&prior.seed===g.seed&&prior.def===g.def&&prior.role===g.role?games(prior)[g.done.length]:null;
  if(!ref||ref.id!==m.id)return '';
  const prev=scoreOf(ref),now=scoreOf(m);
  const diff=m.actions.findIndex((a,i)=>a.index!==ref.actions[i].index);
  const changed=diff===-1?'两次决定相同。':`${m.clock[diff]}，你把「${ref.actions[diff].title}」换成了「${m.actions[diff].title}」。`;
  const shots=m.shots.filter(s=>!s.side).length-ref.shots.filter(s=>!s.side).length;
  if(challenger)return `<div class="compare"><b>好友挑战　朋友 ${prev.join('–')}　你 ${now.join('–')}</b><p>朋友选了${ref.actions.map(a=>'「'+a.title+'」').join('、')}。${changed}</p></div>`;
  return `<div class="compare"><b>同局对照　上次 ${prev.join('–')}　这次 ${now.join('–')}</b><p>${changed}${shots===0?'两次射门数相同。':`本次曼联${shots>0?'多':'少'}了 ${Math.abs(shots)} 脚射门。`}</p></div>`;
}
function report(){
  if(g.pressure?.exit)return departureReport();
  const m=g.current,[title,detail,personal]=jumpResult(m);
  const totalsBySide=[totals(m,0),totals(m,1)];
  const more=isSeries(g)&&g.done.length<fixtures(g).length-1;
  return `${head('模拟战报')}<section class="report field-layout">
    <article class="pane panel-score">${scoreboard(true)}
      ${!more&&g.staff?awardPanel(g):''}${g.hero?pathReview(m):''}
      ${g.mode==='seven'&&m.id==='P15'?finalStrip():''}<div class="story"><h2>${title}</h2><p>${detail}</p><p>${personal}</p></div>
      ${g.pressure&&!g.hero?pressureBar(g):''}${g.staff&&!g.hero?roomResult():''}${pressRecap(m)}${comparison(m)}${g.staff&&!g.hero?`<button class="starreport" data-act="audit"><strong>教练复盘 · ${g.staff.audit}</strong><span>${g.staff.debrief||'查看比赛时间线、牌数和信任变化'}</span></button>`:''}${m.ratings?playerReport(m):''}
      ${!g.hero&&g.mode==='seven'&&standLine(g)?`<div class="quote">${standLine(g)}</div>`:''}
      <div class="stats">${['射门','射正','模拟 xG'].map((s,i)=>`<div><strong>${totalsBySide[0][i]}</strong><span>${s}</span><strong>${totalsBySide[1][i]}</strong></div>`).join('')}</div>
      <button class="text-button" data-act="shots">${isSeries(g)?'全场':'接手后'}射门记录 ${icon('go',16)}</button>
    </article>
    <article class="pane recap">
      <div class="subhead">${roleBadge()}<small>${g.training?'固定教学':'模拟局'} #${g.seed}</small></div>
      ${m.actions.map(a=>`<div class="step"><b><span>${a.minute}</span>${a.title}<em>${a.after.join('–')}</em></b><p>${a.text}</p>${a.job?`<small class="task">${a.job}　${a.success?'✓ 达标':'未达标'}</small>`:''}<small>代价　${a.risk}</small></div>`).join('')}
      ${g.mode==='corner'?`<button class="text-button" data-act="other">另两条线路让出了什么 ${icon('go',16)}</button>`:isSeries(g)?`<button class="text-button" data-act="schedule">赛程与积分 ${icon('go',16)}</button>`:''}
      <div class="result-commands">
        ${isSeries(g)?button('league','英超积分榜 · 全部 20 队','full'):''}
        ${g.mode==='corner'?button('challenge','发给朋友挑战','full'):''}
        ${more?button('next',nextLabel(),'red full','go'):g.mode==='corner'?button('choose','接过这支曼联','red full','book'):button('choose','再选赛程','red full','book')}
        <div class="row">${button('again',more?'从首场重来':'同局重试','','retry')}${g.mode==='corner'&&!challenger?button('random','自由重赛'):button('back','主菜单')}</div>
      </div>
    </article>
  </section>`;
}

function preferredSeries(){
  return ['seven','rescue'].filter(k=>unfinished(saved[k]?.game)).sort((a,b)=>saved[b].ts-saved[a].ts)[0]||'seven';
}
function nextLabel(){
  const id=fixtures(g)[g.done.length+1];
  if(g.mode==='seven'&&BREAKS.includes(id))return id==='P13'?'11.29 · 走进录像室':'12.09 · 定位球会议';
  return '下一场 · '+SEASON[id].opp;
}
function storyView(){
  const scene=g.hero?pathMeeting(g):meeting(g),t=table(g),start=g.done.length;
  const upcoming=NOVEMBER.slice(start,start===6?7:start+3);
  return `${head('七场接管')}<section class="meeting">
    <div class="chapter">
      <span class="kicker">2026/27　·　${g.hero?.name||ROLES[g.role]}手记</span>
      <div class="big-date">${scene.date.replace('.',' / ')}</div>
      <div class="at">${scene.place}</div>
      <div class="brief">${10+g.done.filter(m=>SEASON[m.id].comp==='英超').length} 轮　<b>${t.pts}</b> 分　净胜球 <b>${signed(t.gd)}</b></div>
      <div class="next-games">${upcoming.map(id=>{
        const s=SEASON[id];
        return `<span><small>${s.date}　${s.comp}</small><b>${s.opp}</b>${s.neutral?'中立场':s.home?'主场':'客场'}</span>`;
      }).join('')}</div>
      <button class="text-button" data-act="schedule">${icon('book',17)} 查看七场赛程</button>
    </div>
    <article class="pane decision">
      <div class="subhead"><strong>场外决定　${g.notes.length+1} / 3</strong><small>${t.earned} / 6 联赛积分</small></div>
      <h2>${scene.name}</h2><p>${scene.text}</p>
      <p class="voice">${scene.voice}</p>
      <div class="options">${scene.options.map(([title,desc],i)=>`<button class="option" data-act="pick:${i}" aria-pressed="${pick===i}"><span>${'AB'[i]}</span><div><b>${title}</b><small>${desc}</small></div></button>`).join('')}</div>
      <button class="btn red full" data-act="commit" ${pick===-1?'disabled':''}>${pick<0?'选择下一步':`确认 · 前往${SEASON[g.current.id].home?'老特拉福德':SEASON[g.current.id].opp+'客场'}`}</button>
    </article></section>`;
}
function finalStrip(){
  return `<button class="season-strip" data-act="schedule" aria-label="查看七场赛程与战报">${games(g).map(m=>{
    const s=scoreOf(m),p=points(s);
    return `<span class="outcome-${p}">${SEASON[m.id].date}<b>${s.join('–')}</b>${p===3?'胜':p===1?'平':'负'}</span>`;
  }).join('')}</button>`;
}
