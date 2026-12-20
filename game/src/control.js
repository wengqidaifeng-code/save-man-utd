const locks=new Set();
let prior=null;
function render(reset=true){
  if(!pop.open)pop.replaceChildren();
  document.body.className=(screen==='story'?'interlude':screen)+(prefs.fast?' fast':'');
  main.innerHTML=({home,album,camp:g?.staff?staffPrep:prep,touch:touchView,news,setup,match,result:report,story:storyView})[screen]();
  if(screen==='album'&&group===7)showSigningPage();
  else if(g?.career)hydrateSigningPhotos(main);
  if(reset){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function modal(title,content){
  pop.innerHTML=`<div class="dialog-head"><h3>${title}</h3>${icoButton('close','关闭','close')}</div><div class="modal-content">${content}</div>`;
  hydrateSigningPhotos(pop);
  if(!pop.open)pop.showModal();
  pop.scrollTop=0;
}
function help(){
  modal('玩法与设置',`<p><b>先看球场，再下决定</b></p>
   <p>红色是曼联，向上进攻。第一次点击预览跑位与可能露出的空当，第二次点同一项，或点确认按钮执行。每场做两次决定，战报会列出每脚射门。</p>
   <p>角球教学使用固定样本，首问可点身份和防守站位切换情境。自由重赛按赛季内容库随机结算。同局重试保留原来的随机种子。</p>
   <p>夏天重来从 8 月 22 日开始。主帅在赛前办理引援、出售、续约和伤病康复。助教可独立执教一场，赛果照常生效。赛程里能回看比赛、队内数据和历轮积分榜。</p>
   <p>七场接管从 11 月 18 日开始，五轮联赛目标 6 分。四场救火从 11 月 29 日接管。跑动越激进，下场越难持续冲刺。三场联赛拿到 4 分达标，欧冠单算。</p>
   <div class="row">${button('audio',prefs.audio?'音效已开':'音效已关','',prefs.audio?'sound':'mute')}${button('speed',prefs.fast?'已跳过动画':'动画已开','','motion')}</div>
   ${Object.entries(saved).length?`<h4>本地进度</h4>${Object.entries(saved).sort((a,b)=>b[1].ts-a[1].ts).map(([k,v])=>`<button class="resume" data-act="resume:${k}">${MODES[k].name}　${ROLES[v.game.role]} · ${v.game.screen==='story'?'场外决定':v.game.screen==='touch'?'临场指挥':v.game.screen==='camp'?'赛前备战':v.game.screen==='news'?'场外来电':v.game.screen==='match'?'比赛中':'战报'}${icon('go',15)}</button>`).join('')}`:''}
   <p class="fine">${blocked?'存储受限，进度仅在当前页面保留。':'每条赛程各有一个自动存档。请在同一浏览器、同一路径续玩。'}${unreadable?'有不兼容的存档，已保留原档。':''}</p>
   ${button('device','扫码或输入进度码','full','device')}
   <p class="fine">球迷独立创作 · Demo 0.14.0。基准比分取自《红魔重启计划》V1.1 与 2026–27 赛季内容库，截点为 2026.12.16。战术、临场反应、名额安排及其余推演均为游戏设定。球员数值为独立游戏设定。新版夏天重来可踢三项杯赛，转会资料为 2026 年 12 月快照。旧存档沿用原规则，新开七场或四场可体验六套战术、周计划、临场换人和伤停。开局累计牌数与欧战资格为模拟设定。</p>`);
}
function schedule(){
  if(g.career)return careerSchedule();
  const t=table(g);
  modal(MODES[g.mode].name,`<p>${g.mode==='seven'?'11.18 接手，10 轮 8 分。五轮英超目标 6 分':'11.29 接手，12 轮 8 分。三轮英超目标 4 分'}，同期基准 3 分。点已结束的场次可回看。</p>${button("league","英超积分榜 · 全部 20 队","full")}
    ${fixtures(g).map((id,i)=>{
      const s=SEASON[id],m=games(g)[i];
      return `<button class="fixture" ${m?`data-act="past:${i}"`:'disabled'}><span>${s.date}　${s.comp}</span><b>${s.opp}</b><span>${m?scoreOf(m).join('–')+'　›':g.done.length===i&&g.screen!=='story'?'进行中':'未开始'}</span></button>`;
    }).join('')}
    <p>已结束的联赛拿到 ${t.earned} 分，累计 ${t.pts} 分，净胜球 ${signed(t.gd)}。与同期相比，积分变化 ${signed(t.delta)} 分。</p>
    ${g.club?g.club.history.map(e=>`<p><b>${e.title}</b>　${e.effect}</p>`).join(''):''}
    ${g.mode==='seven'?g.notes.map(n=>`<p><b>${n.date} · ${n.name}</b><br>${n.effect}</p>`).join(''):''}
    <p>${g.hero?`${g.hero.name} · ${g.hero.apps} 场 / ${g.hero.minutes}′ · 场上任务 ${g.hero.met}/${g.hero.tasks}`:g.mode==='seven'?progressNote(g):g.role==='coach'?`两场内给青训 30 分钟，已安排 ${g.promise} 分钟。`:g.role==='rookie'?'新援没有欧战资格，看台任务不计入个人出场。':'队长的接应与前插会改变中路的人数。'}</p>
    <p>体能负荷 · ${['轻','中','重'][g.load]}。${g.screen==='result'?'本场的高强度前插会影响下场。':'上场的高强度前插会影响本场。'}</p>
    <p class="fine">所有比分曼联在前。缺少全联赛赛果，不推算本线排名。</p>`);
}
function shotLog(m=g.current,past=false){
  const recap=past?`<h4>曼联 ${scoreOf(m).join('–')} ${SEASON[m.id].opp}</h4>`+m.actions.map(a=>`<p><b>${a.minute}　${a.title}</b><br>${a.text}</p>`).join(''):'';
  modal(past?'比赛回看':'射门记录',recap+`<p>模拟 xG 是每次射门基础进球概率的总和，表示创造了多少得分机会。点球大战单列。</p>
    <p class="fine">起始比分 ${m.start.join('–')}，只计入此后的射门。</p>`+
    (m.shots.map(s=>`<div class="fixture log"><span>${s.minute}</span><b>${s.side?SEASON[m.id].opp:s.scorer?SQUAD[s.scorer][0]:'曼联'} · ${s.what}${s.provider&&s.outcome==='进球'?' · '+SQUAD[s.provider][0]+' 助攻':''}</b><strong class="${s.outcome==='进球'?'gold':''}">${s.outcome}</strong><span>${s.q.toFixed(2)}</span></div>`).join('')||'<p>接管后双方都未能起脚。</p>')+
    (m.pens?`<p>点球大战 ${m.pens.join('–')}</p>`:'')+(past?button('schedule','返回赛程','full','back'):''));
}
function alternatives(){
  modal('同一站位，另外两条路',`<p>${DEFENCE[g.def][1]}</p>`+ROUTES.map((r,i)=>i===g.log[0]?'':`<h4>${r[teamIndex(g.role)]}</h4><p>${r[4]}。${r[5]}。</p>`).join('')+
      `<p class="fine">这里只解释取舍。想看实际结果，可以保留原局重试。</p>${button('again','同局重试','red full','retry')}`);
}
function randomSeed(){return crypto.getRandomValues(new Uint32Array(1))[0]%1000000}
function showGame(){
  if(g.hero){
    if(g.hero.origin<0)selectedPro=g.hero.n;
    else {newOrigin=g.hero.origin;newPos=g.hero.pos;newAlias=g.hero.name===SQUAD[g.hero.n][0]?'':g.hero.name}
  }
  pick=-1;screen=g.screen;
  if(screen==='camp'&&g.staff){staffPage=0;draft=staffDraft(g)}
  else if(screen==='camp')draft=[1,0,...(g.role==='coach'?(g.club.orders.at(-1)?.slice(2)||POOL.map(x=>x[0])):POOL.map(x=>x[0]))];
  if(challenger){render();return}
  save();render();
  if(blocked||locks.has(g.mode))notify('当前赛程只能在本页暂存，关闭页面前请留意。');
}
function begin(k,r,seed=randomSeed(),training=false,def=0){
  challenger=null;
  if(g?.screen==='result')prior=g;
  const level=screen==='result'&&g?.pressure?g.pressure.level:chosenLevel;
  g=newGame(k,r,seed,training,def,true,true);
  if(g.staff)commit(g,pressureMove(level));
  if(g.staff&&r!=='coach')commit(g,r==='player'?pathCommand(selectedPro):pathCommand(newOrigin*8+newPos,newAlias));
  if(g.hero)commit(g,proMove(0));
  showGame();
}
function askRestart(act){
  modal('重新开局？',`<p>这会替换这条赛程的本地进度，其他赛程不受影响。</p><div class="row">${button('close','继续保留')}${button(act,'重新开局','red')}</div>`);
}
function choosePick(i){
  if(i===pick){confirmPick();return}
  pick=i;
  const y=scrollY;render(false);window.scrollTo(0,y);
  main.querySelector(`[data-act="pick:${pick}"]`).focus({preventScroll:true});
  tone(0);
}
function confirmPick(){
  if(pick<0)return;
  if(g.screen==='story'){commit(g,pick);tone(1);showGame();return}
  if(g.screen!=='match')return;
  const before=scoreOf(g.current)[0];
  commit(g,pick);tone(scoreOf(g.current)[0]>before?2:1);showGame();
}
function dispatch(act){
  const [cmd,val,idx]=act.split(':');
  if(['audio','speed'].includes(cmd)){
    if(cmd==='audio'){prefs.audio=!prefs.audio;tone(1)}
    else prefs.fast=!prefs.fast;
    put(pref,prefs);render(false);
    if(pop.open)help();else notify(prefs.audio?'音效已开启':'音效已关闭');
    return;
  }
  if(cmd==='resetkit'){changeSigningPhoto(+val,null);return}
  if(pop.open)pop.close();
  switch(cmd){
    case 'close':break;
    case 'level':case 'riskdesk':case 'crisis':case 'origins':case 'verdict':case 'pressurestart':pressureUI(cmd,val);break;
    case 'showmedia':case 'house':case 'member':case 'work':case 'rep':case 'submitroom':case 'mic':case 'followup':case 'answer':case 'mockgame':case 'archiveDay':
      roomUI(cmd,val,idx);break;
    case 'files':pressList(false);break;
    case 'journal':pressList(true);break;
    case 'paper':pressArticle(+val,false);break;
    case 'readfile':pressArticle(+val,true);break;
    case 'tryfile':pressArticle(+val,false,+idx);break;
    case 'filechoice':
      commit(g,[-1,63,+val*3+(+idx)]);
      if(g.role!=='coach'||(+val===0&&draft.slice(2,13).includes(20))){
        const xi=autoXI(g);
        draft.splice(2,11,...xi);
        if(xi[7]!==8)draft[14]&=~(1<<4);
      }
      save();render(false);pressArticle(+val,true);break;
    case 'playas':dispatch('storymode:seven');dispatch('chooseRole:'+val);break;
    case 'storymode':mode=val;role='coach';prior=challenger=null;screen='setup';render();break;
    default:clubCommand(cmd,val,idx);break;
    case 'back':challenger=null;prior=null;screen='home';render();break;
    case 'help':help();break;
    case 'device':transferDialog(screen==='setup'&&saved[mode]?mode:undefined);break;
    case 'sharePlain':transferDialog('public');break;
    case 'challenge':challengeDialog();break;
    case 'acceptDuel':
      if(!incoming)break;
      prior=challenger=incoming;incoming=null;
      g=newGame('corner',prior.role,prior.seed,prior.training,prior.def);showGame();break;
    case 'acceptSave':if(incoming){challenger=prior=null;g=incoming;incoming=null;showGame()}break;
    case 'corner':
      if(saved.corner?.game.screen==='match'){g=replay(saved.corner.game);showGame()}
      else begin('corner','coach',93,true);
      break;
    case 'summer':challenger=null;mode='summer';role=saved[mode]?.game.role||'coach';screen='setup';render();break;
    case 'choose':challenger=null;mode=preferredSeries();role=saved[mode]?.game.role||'coach';screen='setup';render();break;
    case 'chooseMode':mode=val;render(false);break;
    case 'origin':newOrigin=+val;render(false);break;
    case 'position':newPos=+val;render(false);break;
    case 'protab':case 'proact':proUI(cmd,+val,idx);break;
    case 'pathtrain':commit(g,pathCommand(50+Number(val)));draft=staffDraft(g);save();render(false);break;
    case 'chooseRole':role=val;render(false);break;
    case 'start':{
      const old=saved[mode]?.game;
      if(unfinished(old))askRestart('fresh');
      else begin(mode,role);
      break;
    }
    case 'fresh':begin(mode,role);break;
    case 'resume':challenger=prior=null;g=replay(saved[val].game);showGame();break;
    case 'roles':modal('换个身份开球',Object.keys(ROLES).map((r,i)=>`<button class="resume" data-act="swap:${r}">${ROLES[r]}　${MODES.corner.names[i]}${icon(r===g.role?'check':'go',18)}</button>`).join('')+'<p class="fine">新援按已在场的架空队员处理，不增加换人名额。</p>');break;
    case 'swap':begin(g.mode,val,g.seed,g.training,g.def);break;
    case 'defence':modal('对手如何布防？',DEFENCE.map(([label,hint],i)=>`<button class="resume" data-act="formation:${i}">${label}${icon(i===g.def?'check':'go',17)}</button><p class="fine">${hint}</p>`).join(''));break;
    case 'formation':begin('corner',g.role,g.seed,g.training,+val);break;
    case 'pick':choosePick(+val);break;
    case 'commit':confirmPick();break;
    case 'shots':shotLog();break;
    case 'past':shotLog(games(g)[+val],true);break;
    case 'other':alternatives();break;
    case 'schedule':schedule();break;
    case 'next':advance(g);showGame();break;
    case 'again':
      if(challenger){g=newGame('corner',g.role,g.seed,g.training,g.def);showGame()}
      else if(isSeries(g)&&g.done.length<fixtures(g).length-1)askRestart('repeat');
      else begin(g.mode,g.role,g.seed,g.training,g.def);break;
    case 'repeat':begin(g.mode,g.role,g.seed,g.training,g.def);break;
    case 'random':begin('corner',g.role,randomSeed(),false,randomSeed()%3);break;
  }
}
document.addEventListener('click',ev=>{
  const b=ev.target.closest('button[data-act]');
  if(b&&!b.disabled)dispatch(b.dataset.act);
  else if(ev.target===pop){
    const r=pop.getBoundingClientRect();
    if(ev.clientX<r.left||ev.clientX>r.right||ev.clientY<r.top||ev.clientY>r.bottom)pop.close();
  }
});
loadSlots();render();checkLink();
window.addEventListener('hashchange',checkLink);
if(unreadable)notify('检测到不兼容存档，原档已保留。');
