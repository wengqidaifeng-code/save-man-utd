// 每个随机数按事件地址取得。改变一个决策不重抽此前事件和不相关的机会。
function roll(seed, slot, stream=0) {
  let x = (seed ^ Math.imul(slot+11,0x9e3779b9) ^ Math.imul(stream+1,0x85ebca6b)) >>> 0;
  x = Math.imul(x ^ (x>>>16),0x7feb352d);
  x = Math.imul(x ^ (x>>>15),0x846ca68b);
  return ((x ^ (x>>>16))>>>0) / 4294967296;
}
function points([a,b]) { return a>b?3:(a===b?1:0); }
function signed(n){return n>0?'+'+n:String(n)}
function scoreOf(m) {
  return m.shots.reduce((a,s)=>{if(s.outcome==='进球')a[s.side]++;return a}, [...m.start]);
}
function totals(m,side) {
  const all=m.shots.filter(s=>s.side===side);
  return [all.length, all.filter(s=>['扑出','进球'].includes(s.outcome)).length,
          (all.reduce((a,s)=>a+Math.round(s.q*1000),0)/1000).toFixed(2)];
}
function shot(m,minute,side,q,value,what){
  const t=(value-q)/(1-q);
  const outcome=t<0?'进球':t<.275?'扑出':t<.56?'封堵':'偏出';
  const rec={minute,side,q,what,outcome};
  m.shots.push(rec);
  return rec;
}
function penalty(seed){
  let us=0,them=0;
  for(let i=0;i<50;i++){
    us+=Number(roll(seed,800+i,1)<.76);
    if(i<5 && (us>them+5-i || them>us+4-i))break;
    them+=Number(roll(seed,800+i,2)<.76);
    if(i<5 && Math.abs(us-them)>4-i || i>=4 && us!==them)break;
  }
  if(us===them) { if(roll(seed,860)<.5)us++;else them++; }
  return [us,them];
}
function teamIndex(role){return Object.keys(ROLES).indexOf(role)}
function cornerCard(g,m){
  const phase=m.actions.length, roleIndex=teamIndex(g.role);
  const tying=scoreOf(m)[0]===scoreOf(m)[1];
  const who=['你在场边指挥','你是主罚者 B 费','你已在场，负责无球跑动'][roleIndex];
  return {
    title:phase?(tying?'追平了，还要压上吗？':'还剩一次进攻，怎么打？'):['这记角球，往哪儿开？','你把球送到哪里？','角球开出前，往哪儿跑？'][roleIndex],
    body:phase?(tying?'平局只能到第 18，赢球能升到第 16。马奎尔还在前场，身后没人补位。':'曼联重新拿住球。对手的两名前锋没回防，正等着最后一次反击。'):`${who}。${DEFENCE[g.def][1]}`,
    options:(phase?FOLLOW:ROUTES).map(row=>({
      title:row[roleIndex],zone:row[3],gain:row[4],risk:row[5]
    }))
  };
}
function cardFor(g){
  if(g.hero)return pathCard(g,g.current);
  const m=g.current;
  if(g.career)return careerCard(g,m);
  if(g.mode==='corner')return cornerCard(g,m);
  const card=CARDS[m.id][g.role][m.actions.length];
  const live=g.mode==='seven'?liveCard(g,m,card):card;
  return g.staff?staffCard(g,m,live):live;
}
function playCorner(g,m,index){
  const phase=m.actions.length, line=(phase?FOLLOW:ROUTES)[index];
  const [s,q,r]=phase?line.slice(7):CORNER[g.def][index];
  // 教学固定抽样，读对防守的路线能进入追平分支。自由局只使用按种子取样的值。
  const nextLesson=[[.44,.17,.32,.29],[.64,.17,.28,.14],[.47,.31,.52,.29]];
  const lesson=[[.338,.08,.71,.22],nextLesson[g.def]];
  const v=i=>g.training?lesson[phase][i]:roll(m.seed,phase,i);
  const minute=phase?'90+6′':'90+3′';
  let text='',success=false;
  if(v(0)<s) {
    const hit=shot(m,minute,0,q,v(1),line[6]);
    text=line[6]+({'扑出':'被门将挡出。','进球':'，球进了！','封堵':'被后卫挡住。','偏出':'擦着门柱偏出。'})[hit.outcome];
    success=['进球','扑出'].includes(hit.outcome);
  } else if(v(2)<r){
    const hit=shot(m,minute,1,.18,v(3),'快速反击');
    text='第一脚被断，对手反击'+({'进球':'破门。','扑出':'被扑出。','封堵':'被封堵。','偏出':'打偏。'})[hit.outcome];
  } else {
    text=phase?(index?'传中被破坏，没能起脚。':'后防收齐，对手没能打出反击。'):['后点没能争到，防守人先顶走了球。','边线被堵，传中没能进禁区。','弧顶线路被切断，没能起脚。'][index];
    success=!!phase&&!index;
  }
  return {text,success};
}
function applyPlan(g,m,index){
  if(!isSeries(g))return '';
  if(g.mode==='seven'&&g.role==='coach'){
    if(m.id==='U05'&&!m.actions.length&&index===0)m.subs=2;
    if(m.id==='P12'&&m.actions.length){
      if(m.subs>=5||m.windows>=3)throw Error('换人机会已用完');
      m.subs++;m.windows++;
    }
  }
  if(m.actions.length)return '';
  if(m.id==='P13'||m.id==='P14'){
    if(g.role==='coach'){
      if(index===0) {
        m.subs++;m.windows++;g.promise+=22;
        return '新人已踢 22 分钟。';
      }
      return m.id==='P13'?'新人没上场，下一场还欠 30 分钟。':'本场保留主力，轮换期限已到。';
    }
  }
  return '';
}
function simulate(g,m,from,to,plan) {
  const setup=SEASON[m.id], late=m.id==='P10', style=plan?.style;
  const observer=g.hero?!activeXI(m).includes(g.hero.n):setup.comp==='欧冠'&&g.role==='rookie'||g.staff&&g.role==='player'&&!activeXI(m).includes(8);
  const influence=observer ? .32 : 1;
  const [forward,exposure]=({attack:[.16,.13],cover:[-.09,-.14],control:[.02,.01]})[style]||[0,0];
  const fit=style===setup.weak ? (g.career ? .042 : .087) : 0;
  const carries=g.mode==='seven'||(g.mode==='rescue' && m.id!=='P13');
  const debt=carries?g.load*.022:0;
  const accord=g.role==='coach'&&['U06','P15'].includes(m.id)?(g.promise>=30 ? .022 : -.022):0;
  const [up,risk]=g.mode==='seven'?tactics(g,m,plan):[0,0];
  const danger=(forward+fit)*influence-debt+accord+up;
  const space=((g.career?exposure*.63:exposure)-fit)*influence+debt+risk;
  const before=m.shots.length;
  let stops=0,free=0,looks=0;
  // 一小段内有多组相互独立的球权。推进判定在前，位置产生质量，最后才判射门结果。
  const count=late?3:Math.max(2,Math.round((to-from)/3));
  const zones=[['外围远射',.05],['肋部斜射',.10],['后点头球',.15],['门前包抄',.26]];
  for(let n=0;n<count;n++){
    const minute=from+Math.ceil((n+1)*(to-from)/count);
    const stamp=minute>90&&!m.extra?`90+${minute-90}′`:`${minute}′`;
    const slot=from*5+n;
    const team=g.staff?staffPower(g,m,minute,slot):m.xi&&clubPower(g,m,minute);
    for(let side=0;side<2;side++){
      const rnd=k=>roll(m.seed,slot,side*5+k+(k>4?18:0));
      const prob=side?(late ? .16 : .345)*setup.factor+space:(late ? .61 : .36)/setup.factor+danger;
      const threshold=prob+(team?(side?team.risk:team.up):0);
      const near=rnd(1)+(side?space:danger)*.38;
      const z=near<.31?0:near<.61?1:near<.86?2:3;
      const passed=rnd(0)<threshold+(g.staff?shapeChance(m,team,side,z,minute):0);
      if(g.staff&&passed&&z>=2)m.dangers[side]++;
      if(side && looks<3){
        looks++;
        if(!passed)stops++;
        if(passed&&z>=2)free++;
      }
      if(passed){
        const [what,q]=zones[z];
        const label=plan && !side && n===0 && m.id==='P15' && from===82?'角球 · '+what:what;
        const [value,scorer,provider]=g.staff?staffFinish(g,m,team,minute,side,z,rnd):team?finishShot(m,team,side,z,rnd):[rnd(2)];
        const hit=shot(m,stamp,side,q,value,label);
        if(scorer)hit.scorer=scorer;
        if(provider)hit.provider=provider;
        if(g.staff&&hit.outcome==='进球'){
          const who=side?setup.opp:SQUAD[scorer][0];
          m.log.push(`${stamp} 进球 · ${who} ${label}${provider?'，'+SQUAD[provider][0]+' 助攻':''}　${scoreOf(m).join('–')}`);
        }
      }
    }
  }
  if(!plan)return;
  const just=m.shots.slice(before),us=just.filter(x=>!x.side),them=just.filter(x=>x.side);
  const goals=side=>just.filter(x=>x.side===side&&x.outcome==='进球').length;
  const job=assignment(g,style);
  const success=job==='封住近门'?free===0:job==='阻止射正'?!them.some(onTarget):
    job==='造近门机会'?us.some(x=>x.q>=.15):job==='争取射正'?us.some(onTarget):
    job==='创造射门'?us.length>0:stops>=Math.ceil(looks/2);
  const proof=style==='cover'||job==='拦下一半攻势'||(m.id==='C03'&&from===45)
    ?`前 ${looks} 次防守拦下 ${stops} 次，放出 ${free} 次近门机会。`
    :`创造 ${us.length} 脚射门，对手起脚 ${them.length} 次。`;
  const delta=goals(0)+goals(1)>0?`这段比分 ${goals(0)}–${goals(1)}。`:'';
  return {text:plan.note+' '+proof+delta,success,job:observer?'观察 · '+job:job};
}
function onTarget(s){return s.outcome==='进球'||s.outcome==='扑出'}
// 队员与主帅共用一次场上判定，个人任务单独按接手时的职责核验。
function assignment(g,style){
  const tasks={
    attack:['造近门机会','争取射正','创造射门'],
    control:['创造射门','造近门机会','拦下一半攻势'],
    cover:['封住近门','阻止射正','封住近门']
  };
  return tasks[style][teamIndex(g.role)];
}
function openMatch(g){
  const id=isSeries(g)?fixtures(g)[g.done.length]:g.mode==='corner'?'P15':g.mode;
  const sets=SEASON[id], corner=g.mode==='corner';
  const m={id,seed:(g.seed+g.done.length*2047)>>>0,start:corner?[1,2]:(sets.start||[0,0]),
    shots:[],actions:[],subs:corner?5:0,windows:0,clock:corner?['90+3′','90+6′']:(sets.clock||['60′','82′'])};
  if(g.mode==='seven'&&BREAKS.indexOf(id)===g.notes.length){
    g.current=m;g.screen='story';return;
  }
  if(g.club&&clubGate(g,m)){
    if(g.pressure&&g.screen==='camp')preparePressure(g);
    return;
  }
  if(g.staff)return startStaffMatch(g,m);
  if(isSeries(g)){
    const stop=sets.span?.[0]??60;
    for(let t=0;t<stop;t+=15)simulate(g,m,t,Math.min(t+15,stop),null);
  }
  if(id==='C03'&&g.role==='rookie')m.subs=1;
  g.current=m;g.screen='match';
}
function newGame(mode,role,seed,training=false,def=0,enhanced=false,staff=false,edition=8){
  const g={version:VERSION,pack:PACK,mode,role,seed,training,def,done:[],log:[],load:0,promise:0};
  if(mode==='summer')enhanced=staff=true;
  if(mode==='seven')g.notes=[];
  if(enhanced&&isSeries(g))g.club=initClub(seed);
  if(staff&&g.club)createStaff(g);
  if(mode==='summer'){
    initCareer(g);
    if(edition===8){g.career.edition=8;initKnockouts(g);initRecruitment(g)}
  }
  openMatch(g);return g;
}
function commit(g,index){
  return g.staff?staffCommit(g,index):basicCommit(g,index);
}
function basicCommit(g,index){
  if(g.screen==='camp'||g.screen==='news')return clubDecision(g,index);
  if(g.screen==='story')return decideOffField(g,index);
  if(g.screen!=='match')throw Error('回合已结束');
  const m=g.current,phase=m.actions.length,option=cardFor(g).options[index];
  if(!option)throw Error('无效动作');
  const start=scoreOf(m),extra=g.staff?'':applyPlan(g,m,index);
  let proof;
  if(g.mode==='corner')proof=playCorner(g,m,index);
  else {
    if(m.id==='C03'&&g.role==='coach'&&!phase&&index===0)m.subs++;
    const span=SEASON[m.id].span??(m.id==='C03'?[45,70,94]:m.id==='P10'?[90,94,98]:[60,82,94]);
    if(m.xi&&!g.staff)changePlayers(g,m,index);
    proof=g.staff?stepClock(g,m,option,index):simulate(g,m,span[phase],span[phase+1],option);
    if(!g.staff&&g.mode==='seven'&&m.id==='P12'&&g.role==='coach'&&!phase){
      m.subs=4;m.windows=2;
      proof.text+=' 55′ 和 66′ 各换两人，只剩一窗。';
    }
    if(!g.hero&&g.mode==='seven'&&m.id==='P12'&&g.role==='rookie'&&!phase&&g.done[1].actions[0].index!==index)
      proof.text+=' 用上了里斯本的观察笔记。';
    if(g.mode==='seven'&&m.id==='P15'&&phase){
      const trained=tactics(g,m,option)[0]>0;
      proof.text+=(trained?' 用上了':' 放弃了')+g.notes[2].name+'的演练。';
    }
    if(extra)proof.text=extra+' '+proof.text;
  }
  m.actions.push({index,title:option.title,zone:option.zone,style:option.style||'',risk:option.risk,minute:m.clock[phase],before:start,after:scoreOf(m),...proof});
  g.log.push(index);
  m.actions[phase].job=proof.job||'';
  if(!phase)return;
  const [us,them]=scoreOf(m);
  if(g.career?.edition===8)trophyGate(g,m);
  else if(g.career&&m.id[0]==='K')cupGate(g,m);
  if(m.id==='C03'&&us===them)m.pens=penalty(m.seed);
  if(m.id==='C03')m.nextCup=(m.pens?m.pens[0]>m.pens[1]:us>them)?'C04':null;
  if(isSeries(g)){
    if(!g.staff&&g.role==='coach'&&m.subs&&['P13','P14'].includes(m.id))g.promise+=8;
    g.load=m.actions.filter(a=>a.style==='attack').length;
    if(g.mode==='seven'){
      if(g.done.length<3&&g.notes[0].k===0)g.load++;
      if(m.id==='U05'&&g.role==='coach'&&!m.subs)g.load++;
      if(['P13','P14'].includes(m.id)&&g.notes[1].k===0)g.load--;
    }
    if(SEASON[m.id].comp==='欧冠'&&g.role==='rookie')g.load=0;
    if(g.role==='coach'&&m.subs)g.load=Math.max(0,g.load-1);
    g.load=Math.max(0,Math.min(2,g.load));
  }
  if(g.staff)staffSettle(g,m);
  else if(g.club)settleClub(g,m);
  g.screen='result';
  if(g.career)seasonClose(g,m);
  if(g.pressure)settlePressure(g,m);
}
function advance(g){
  if(g.pressure?.exit)throw Error('任期结束');
  if(!isSeries(g)||g.screen!=='result'||g.done.length>=fixtures(g).length-1)throw Error('没有下一场');
  g.done.push(g.current);openMatch(g);
}
function games(g){return g.screen==='result'?[...g.done,g.current]:g.done}
function table(g){
  if(g.career)return summerSummary(g);
  const list=games(g).filter(m=>SEASON[m.id].comp==='英超');
  let earned=0,base=0,gd=g.mode==='seven'?-5:-13;
  for(const m of list){
    const score=scoreOf(m);earned+=points(score);base+=points(SEASON[m.id].base);gd+=score[0]-score[1];
  }
  return {earned,base,delta:earned-base,pts:8+earned,gd};
}
// 只持久化受限输入，读档时用同一包和有地址的随机流重建。旧版本不写回。
function archive(g) {
  const {version,pack,mode,role,seed,training,def,log,screen}=g;
  return {version,pack,mode,role,seed,training,def,log:[...log],screen,...(g.pressure?.exit?{after:true}:{}),...(g.career?{...(g.career.edition?{edition:g.career.edition}:{}),complete:g.screen==='result'&&g.done.length===fixtures(g).length-1}:{}),...(g.staff?{moves:g.staff.moves.map(v=>Array.isArray(v)?v.slice():v)}:g.club?{orders:g.club.orders.map(x=>x.slice()),news:g.club.news.slice()}:{})};
}
function replay(a){
  if(!a||a.version!==VERSION||a.pack!==PACK||typeof a.mode!=='string'||typeof a.role!=='string'||
    !Object.hasOwn(MODES,a.mode)||!Object.hasOwn(ROLES,a.role)||
    !Number.isInteger(a.seed)||a.seed<0||a.seed>4294967295||!Array.isArray(a.log)||a.log.length>(a.mode==='summer'?150:a.mode==='seven'?17:8)||
    (a.mode==='seven'&&(a.training||a.def!==0))||
    ![0,1,2].includes(a.def)||typeof a.training!=='boolean')throw Error('不兼容的记录');
  if(a.mode==='summer')return restoreCareer(a);
  if(a.moves!==undefined)return restoreStaff(a);
  const enhanced=a.orders!==undefined||a.news!==undefined;
  if(enhanced){
    if(!isSeries(a)||a.def||a.training||!Array.isArray(a.orders)||a.orders.length>7||!Array.isArray(a.news)||a.news.length>2)throw Error('存档格式异常');
    const run=newGame(a.mode,a.role,a.seed,false,0,true);
    let i=0,j=0,k=0;
    while(i<a.log.length||j<a.orders.length||k<a.news.length||run.screen==='result'&&a.screen!=='result'){
      if(run.screen==='result'){advance(run);continue}
      if(run.screen==='camp')commit(run,a.orders[j++]);
      else if(run.screen==='news')commit(run,a.news[k++]);
      else {if(![0,1].includes(a.log[i]))throw Error('无效动作');commit(run,a.log[i++])}
    }
    if(run.screen!==a.screen)throw Error('对局不匹配');
    return run;
  }
  const g=newGame(a.mode,a.role,a.seed,a.training,a.def);
  for(const pick of a.log){
    if(!Number.isInteger(pick))throw Error('动作编号无效');
    if(g.screen==='result')advance(g);
    commit(g,pick);
  }
  if(g.screen==='result'&&a.screen!=='result')advance(g);
  if(g.screen!==a.screen)throw Error('局势异常');
  return g;
}
