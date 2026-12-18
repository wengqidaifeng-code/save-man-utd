function pressEntry(){
 return `<div class="file-promo"><button data-act="paper:3"><small>11.19</small>首训无人机事件</button><button data-act="files">真实档案 · ${PRESS_FILES.length} ${icon('go',14)}</button></div>`;
}
function pressDesk(g){
 const stories=PRESS_FILES.map((e,i)=>e.id===g.current.id?i:-1).filter(i=>i>=0);
 return `<section class="press-desk">
 <button data-act="journal"><b>卡灵顿纪事</b><span>${stories.length?'赛前可选 · 开球后归档':'查看本局档案'} ${icon('go',14)}</span></button>
 ${stories.map(i=>{
  const e=PRESS_FILES[i],r=pressRecord(g,i);
  return `<button data-act="readfile:${i}"><span>${e.date}　${e.title}</span><b>${r?'已回应':'去决定'}</b></button>${r?`<p>${e.options[r.k][0]}</p>`:''}`;
 }).join('')}</section>`;
}
function pressRecap(m){
 if(!g.staff?.press)return '';
 return `<section class="press-desk"><button data-act="journal"><b>场外回响</b><span>本局档案 ${icon('go',14)}</span></button>${(m.pressReport||[]).map(t=>`<p>${t}</p>`).join('')}</section>`;
}
function pressCall(g){
 if(!g.staff||g.current.id!=='P14')return '';
 const r=pressRecord(g,5);
 return r?`<p class="desk-note">11.29　${r.k===0?'你给代表留了电话。只有队长亲自通话，才算兑现了约定。':'上次是俱乐部统一回复。这次通话或录音，可以赢回一些信任。'}</p>`:'';
}
function pressList(live){
 const arrived=live?[...g.done,g.current].map(m=>m.id):[];
 const rows=PRESS_FILES.map((e,i)=>{
  if(live&&!arrived.includes(e.id))return '';
  const r=live&&pressRecord(g,i);
  const hint=live?(r?e.options[r.k][0]:pressReady(g,i)?'待决定':'已略过'):e.tag+'　·　对阵'+SEASON[e.id].opp;
  return `<button class="file-row" data-act="${live?'readfile':'paper'}:${i}"><time>${e.date}</time><span><b>${e.title}</b><small>${hint}</small></span>${icon('go',15)}</button>`;
 }).filter(Boolean);
 modal(live?'本局档案':'卡灵顿纪事',`<p class="fine">${live?'点开查看赛后反馈。略过的报道不会扣分。':'2026 / 27　真实报道 × 虚构决策。这里可单独试玩，不会改动你的存档。'}</p>${rows.join('')||'<p>首份报道将在下一场备战时送达。</p>'}${live?'':button('bus','另案 · 12.05 大巴围堵','full')}`);
}
function pressContext(i){
 const prev=g.done.find(m=>m.id==='U03');
 if(i===1&&pressRecord(g,0))return '加盟时的安排 · '+PRESS_FILES[0].options[pressRecord(g,0).k][0]+'。';
 if(i===2&&prev?.id==='U03')return `本局对科莫 ${scoreOf(prev).join('–')}。${scoreOf(prev)[0]>=scoreOf(prev)[1]?'你的客场改写了历史，远征军希望把强度带回主场。':'回到曼彻斯特，远征军想知道下一场会有什么改变。'}`;
 if(i===4&&pressRecord(g,3))return '上周决定 · '+PRESS_FILES[3].options[pressRecord(g,3).k][0]+'。'+pressRecord(g,3).notes.join(' ');
 if(i===7)return ['大巴上，队长接通了代表的电话。','大巴上，你选择关窗热身。','大巴上，球员给球迷录了音。'][g.club.news[1]];
 if(i===8)return '本局康复组 · '+((pressRecord(g,8)?.present||pressInjured(g)).map(n=>SQUAD[n][0]).join('、')||'无人伤停，会议照常。');
 return '';
}
// 试玩只跑独立的上半场。固定同一组随机种子、阵容和临场指令，换方案时可直接比较。
function droneTrial(k){
 const count=32,sum=[0,0],goals=[0,0];
 for(let seed=1;seed<=count;seed++){
  const trial=newGame('seven','coach',seed,false,0,true,true);
  commit(trial,0);
  const plan=staffDraft(trial);
  commit(trial,[-1,63,9+k]);commit(trial,plan);
  const m=trial.current;
  for(let step=0;m.minute<45&&step<8;step++)commit(trial,trial.screen==='touch'?[-1,m.scheme,m.press]:0);
  for(const side of [0,1]){
   sum[side]+=Number(totals(m,side)[2]);
   goals[side]+=scoreOf(m)[side];
  }
 }
 return `<section class="trial-data"><b>安菲尔德 · 半场推演</b><div><span>曼联</span><strong>${(sum[0]/count).toFixed(2)}　–　${(sum[1]/count).toFixed(2)}</strong><span>利物浦</span></div>
 <small>场均预期进球 · 共 ${count} 个模拟上半场，累计进球 ${goals.join(' 比 ')}。重试沿用同一组赛况，仅更换赛前决定。</small></section>`;
}
function pressArticle(i,live,trial){
 const e=PRESS_FILES[i],r=live&&pressRecord(g,i),context=live&&pressContext(i);
 const picked=live?r?.k:trial,active=!live||pressReady(g,i);
 const answer=k=>i===6&&k===0&&live&&g.career?.escrow===undefined?'董事会 +3。本赛程不调整冬窗预算。':e.options[k][1];
 const demo=!live&&picked!==undefined;
 const more=live&&PRESS_FILES.findIndex((x,j)=>pressReady(g,j));
 const drone=i===3;
 const art=drone?`<svg class="drone" viewBox="0 0 120 76" aria-hidden="true" stroke="currentColor" stroke-width="3" fill="none"><path d="M6 20V5h15m77 0h16v15M6 57v14h15m77 0h16V57M14 20h27m38 0h27M28 22v9l25 9m39-18v9L67 40"/><rect x="45" y="30" width="30" height="15" rx="6" fill="currentColor"/><circle cx="60" cy="53" r="6"/></svg>`:'';
 modal(live?'卡灵顿纪事 · 本局':'真实档案 · 独立试玩',`<article class="case-file">
 <header>${art}<small>2026.${e.date}　/　${e.tag}</small><h2>${e.title}</h2></header>
 <div class="file-fact"><b>报道记录</b>　${e.fact}<div>${e.links.map(([t,url])=>external(url,t)).join('')}</div></div>
 ${context?`<aside>${context}</aside>`:''}
 <h4>${live&&g.role!=='coach'?'给教练组的建议':'教练席决定'}　·　虚构推演</h4><p>${e.ask}</p>
 ${picked!==undefined?`<section class="file-solved"><b>${demo?'试玩':'已选择'}　${e.options[picked][0]}</b><p>${answer(picked)}</p>${r?r.notes.map(t=>`<p>${t}</p>`).join(''):''}</section>`:
 active?e.options.map(([t],k)=>{
  const reason=live&&pressMissing(g,i,k);
  return `<button class="reply" data-act="${live?'filechoice':'tryfile'}:${i}:${k}" ${reason?'disabled':''}><b>${t}</b><small>${reason||answer(k)}</small></button>`;
 }).join(''):'<p>本场开球前未回应，未计入影响。</p>'}
 ${demo&&drone?droneTrial(picked):''}
 <div class="file-actions">${demo?button('storymode:'+(i<3?'summer':'seven'),i<3?'从夏天开始':'从 11.18 接管','red full')+button('paper:'+i,'重新试玩'):''}
 ${live&&r?more>=0?button('readfile:'+more,'处理下一条','red'):button('close','回到备战','red'):''}
 ${button(live?'journal':'files',live?'本局档案':'全部档案')}</div>
 <p class="fine">${live?'仅赛前可决定一次。':'独立试玩不写入存档。正式赛程需重新选择。'}${SEASON[e.id].date}　曼联 vs ${SEASON[e.id].opp}</p></article>`);
}
