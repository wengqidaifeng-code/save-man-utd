// 0.11 的旧档可能在离任后还带着短约操作。只还原曼联任期，后续操作不再结算。
function legacyJob(run,cmd){
 return run.pressure?.exit&&Array.isArray(cmd)&&cmd.length===3&&cmd[0]===-1&&cmd[1]===61&&Number.isInteger(cmd[2])&&cmd[2]>=10&&cmd[2]<=17;
}
function unitedVerdict(run){
 const all=games(run),p=run.pressure;
 const scores=all.map(scoreOf),w=scores.filter(([a,b])=>a>b).length,l=scores.filter(([a,b])=>a<b).length;
 const clean=scores.filter(([,b])=>b===0).length;
 const gf=scores.reduce((v,x)=>v+x[0],0),ga=scores.reduce((v,x)=>v+x[1],0);
 const league=all.filter(m=>SEASON[m.id].comp==='英超'),pts=league.reduce((v,m)=>v+points(scoreOf(m)),0);
 const notes=all.flatMap(m=>m.log||[]);
 const kept=notes.filter(v=>/兑现|达标留任/.test(v)&&!/未兑现/.test(v)).length;
 const broken=notes.filter(v=>/落空|失约|失信|未兑现|超时/.test(v)).length;
 const award=p?.exit?['门禁卡失效','办公室还剩半杯茶，和一份留给下一任的角球防守方案。']:
 kept>=2&&!broken?['把承诺写上白板','最后一次开会，替补席也有人主动把椅子往前挪。']:
 clean>=2?['先把门关好','球迷开始嫌最后十分钟闷了。这是最近难得的好消息。']:
 p?.record.some(x=>x.line.startsWith('复审通过'))?['科学养帅','老板把那张写着分数的纸翻了个面。']:
 ['还坐在这儿','助教摊开下一页日历。你又可以选一次首发了。'];
 return {all,w,l,d:all.length-w-l,gf,ga,clean,pts,league:league.length,award:run.hero?personalTitle(run):award};
}
function awardPanel(run){
 const v=unitedVerdict(run),p=run.pressure,h=run.hero;
 const stamp=SEASON[v.all.at(-1).id].date;
 const stats=h?[[h.apps,'出场'],[h.minutes+'′','上场时间'],[h.goals+' / '+h.assists,'进球 / 助攻'],[h.trust,'教练信任']]:
 [[v.w+' / '+v.d+' / '+v.l,'胜 / 平 / 负'],[v.gf+' / '+v.ga,'进球 / 失球'],[v.clean,'零封'],[run.staff.board,'高层信任']];
 return `<section class="utd-award"><div class="utd-caption"><span>OLD TRAFFORD　/　26·27</span><span>${stamp}　${p?.exit?'主帅离任':h?'球员结算':'赛段结算'}</span></div>
 <div class="utd-medal"><svg viewBox="0 0 100 90" aria-hidden="true"><path d="M31 5h38l7 11-26 17-26-17z" fill="#b21126" stroke="#ffca77"/><path d="M33 6l10 20m24-20L57 26" stroke="#fbd080" stroke-width="4"/><path d="M50 20L78 31v18Q77 70 50 84Q23 70 22 49V31Z" fill="#291612" stroke="#ffd889" stroke-width="3"/><path d="M50 30l5 14 15 1-12 10 4 15-12-8-12 8 4-15-12-10 15-1Z" fill="#ffd889"/><path d="M5 40q0 29 24 39m66-39q0 29-24 39M6 52l9 5M94 52l-9 5M13 66l9 3m65-3-9 3" fill="none" stroke="#d29f5e" stroke-width="3"/></svg></div>
 <small>${h?h.name+' · ':''}本次获得称号</small><h2>${v.award[0]}</h2><p>${v.award[1]}</p>
 <div class="utd-grid">${stats.map(([v,k])=>`<span><b>${v}</b>${k}</span>`).join('')}</div>
 ${h?.pro?proFinal(h):''}<div class="utd-foot">曼联　${v.all.length} 场正赛 · ${v.league} 轮联赛拿到 ${v.pts} 分</div></section>`;
}
function departureReport(){
 const last=g.pressure.record.at(-1);
 return `${head('曼联任期结算')}<section class="utd-end pane">${awardPanel(g)}
 <p class="utd-cause">${last.line}</p>
 <div class="utd-run">${games(g).map((m,i)=>`<button data-act="past:${i}"><small>${SEASON[m.id].date}　${SEASON[m.id].opp}</small><b>${scoreOf(m).join('–')}</b></button>`).join('')}</div>
 <div class="row">${button('again','再带一次曼联','red')}${button('choose','换身份')}</div>
 <div class="row">${button('schedule','任期战报')}${button('back','主菜单')}</div></section>`;
}
function sampleAward(){
 const run=newGame('seven','coach',1,false,0,true,true);commit(run,pressureMove(3));
 for(let i=0;i<7;i++){
  while(['story','news'].includes(run.screen))commit(run,0);
  commit(run,staffDraft(run));
  while(run.screen!=='result')commit(run,run.screen==='touch'?[-1,run.current.scheme,1]:0);
  if(run.pressure.exit||i===6)break;
  advance(run);
 }
 modal('结算示例 · 不写入存档',awardPanel(run)+button('pressurestart','挑战现实级','red full'));
}
