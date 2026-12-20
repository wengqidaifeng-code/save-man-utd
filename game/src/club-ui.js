const HIGHLIGHTS={
 8:['2021.09.11','曼联 4–1 纽卡斯尔联','禁区外起脚，弧线直挂上角。','https://www.manutd.com/en/matches/mens-team/manchester-united-v-newcastle-united-fc-premier-league-20210911',223],
 9:['2022.01.22','曼联 1–0 西汉姆联','补时最后一击。卡瓦尼横传，拉什福德在后点把球推进空门。','https://www.manutd.com/en/news/match-report-united-v-west-ham-january-22-2022',236],
 37:['2024.05.25','曼城 1–2 曼联','足总杯决赛，接 B 费横敲冷静推射。那年他只有 19 岁。','https://www.thefa.com/news/2024/may/25/manchester-united-manchester-city-fa-cup-final-20240525'],
 16:['2024.03.17','曼联 4–3 利物浦','加时补时，一次反击，一脚贴地斜射。足总杯四强的门开了。','https://www.manutd.com/en/news/revealed-man-utd-goal-of-the-month-winner-march-2024'],
 5:['2025.04.17','曼联 5–4 里昂','欧联杯加时最后时刻，马奎尔顶进制胜球。中卫临时改行，业务还挺熟。','https://www.manutd.com/en/mutv/videos/detail/harry-maguire-winner-for-man-utd-v-lyon'],
 7:['2025.05.08','曼联 4–1 毕尔巴鄂竞技','替补登场打进两球，最后一脚远距离吊射收工。','https://www.manutd.com/en/news/man-utd-man-of-the-match-declared-after-brilliant-win-over-athletic-club-at-old-trafford-08-may']
};
const SPECIAL={8:223,5:226,9:269,16:202};
const FORM=['↓','↘','→','↗','↑'];
const badgeUrl='https://resources.premierleague.com/premierleague/badges/t1.png';
const catalogue=initClub(26);
let group=0,draft=null;
const external=(href,label)=>`<a href="${href}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
function credit(id){
 const p=PHOTOS[id];
 return id===7?'项目方提供的芒特比赛图':p&&!p.terms?external(p.link,'曼联官网 · 球员档案'):p?`${external(p.link,'原图')} · ${p.author} · ${external(p.terms,p.license)}`:'';
}
function credits(){
 modal('影像与资料',`<p>非商业球迷创作，与俱乐部及游戏厂商无关联。${external(badgeUrl,'曼联队徽')}取自英超，用于球队识别，权利归原权利人。</p><p>球员肖像来自曼联男队官网。芒特高光卡使用项目方提供的参考图。以上素材权利归原权利人。转会卡采用维基共享资源及俱乐部、联赛资料照，署名见球员详情。其余照片来自 Wikimedia Commons，按各自许可缩放、转换 WebP 并按版面取景。卡面数值为游戏设计。</p>`+
 Object.keys(PHOTOS).map(n=>`<p class="fine">${SQUAD[n]?.[0]||({100:'老特拉福德',104:'卡灵顿',110:'曼联球迷',202:'阿马德',223:'B 费',226:'马奎尔',236:'西汉姆联一役',269:'拉什福德'})[n]} · ${credit(n)}</p>`).join(''));
}
function cardClub(){return screen==='album'?catalogue:g.club}
function playerTile(n,slot=-1,large=false,studio=false){
 if(RECRUITS[n])return signingTile(g,n,large);
 const [name]=SQUAD[n],p=cardClub().squad[n],special=HIGHLIGHTS[n];
 const content=`<span class="laminate" style="--delay:-${n%7*.51}s">${!SCOUT[n]&&PHOTOS[n]?foilCard(n,slot,large,studio):jerseyCard(n)}</span>`;
 const cls=`pcard ${special?'special':''}`;
 return large?`<div class="${cls} jumbo">${content}</div>`:`<button class="${cls}" data-act="profile:${n}" aria-label="${name}，总评 ${overall(n)}，体能 ${p.energy}，士气 ${p.mood}，状态 ${FORM[p.form+2]}">${content}<span class="cnname">${name}</span><span class="fitness">体 ${p.energy}　士 ${p.mood}</span></button>`;
}
function matchPhotos(n){
 if(SCOUT[n])return [];
 const list=[...(PHOTOS[n]?.gallery||[])];
 if(SPECIAL[n])list.push(PHOTOS[SPECIAL[n]]);
 if(n===9)list.push(PHOTOS[236]);
 return list;
}
function gallery(n,i=0){
 const items=matchPhotos(n),len=items.length;
 const photo=items[i];
 modal(SQUAD[n][0]+' · 球场影集',`<div class="photo-box"><img src="${photo.img}" alt="${SQUAD[n][0]}在曼联的比赛资料照"></div>
 <div class="gallery-strip">${len>1?button('photo:'+n+':'+((i+len-1)%len),'上一张'):''}<strong>${i+1} / ${len}</strong>${len>1?button('photo:'+n+':'+((i+1)%len),'下一张'):''}</div>
 <p class="fine">${photo.author?credit(n===9&&photo===PHOTOS[236]?236:SPECIAL[n]):external(photo.link,'Manchester United · 原图')} · 资料照</p>
 ${button('profile:'+n,'查看球员卡','full')}`);
}
function profile(n,studio=false){
 if(n===g?.hero?.n&&n>=600){modal(g.hero.name,pathSummary());return}
 const club=cardClub(),p=club.squad[n],h=HIGHLIGHTS[n],slot=screen==='camp'?draft.slice(2,13).indexOf(n):-1;
 const options=slot<0||g.role!=='coach'?[]:(g.staff?eligible(g,slot):POOL[slot]).filter(x=>!draft.slice(2,13).includes(x));
 const hint=screen!=='album'&&g?.career?(ruledOut(g,n)||(p.risk?'复出观察期，建议控制在 60 分钟内。':p.energy<65?'体能吃紧，建议轮休。':'可出场。')):n===30?'伤停观察，本篇不能出场。':screen!=='album'&&g.staff&&n===38?'安排在前腰位。对纽卡和考文垂两场累计出场 30 分钟可兑现青训约定。':n===38?'主帅线的青训承诺人选，在纽卡或考文垂一战第 60 分钟可换上。':p.energy<65?'腿有点沉，建议轮休或回收。':p.mood<55?'信心不足，配合课可以提振士气。':p.form>0?'脚感正热，可以多给球。':p.form<0?'最近脚感一般，先从短传找节奏。':'体能尚可，按对手挑选打法。';
 modal(`${SQUAD[n][0]} · ${SQUAD[n][1]}`,`${playerTile(n,-1,true,studio)}${RECRUITS[n]?signingNotes(g,n)+signingPhotoControls(n):''}
 <div class="lookswitch">${SPECIAL[n]||n===7?`<button class="viewgallery" data-act="face:${n}:${studio?0:1}">${studio?'切回高光卡':'官方定妆照'}</button>`:''}${matchPhotos(n).length?`<button class="viewgallery" data-act="photo:${n}:0">球场影集 · ${matchPhotos(n).length} 张 ${icon('go',16)}</button>`:''}</div>
 <div class="skillset">${(SQUAD[n][1]==='GK'?['扑救','手型','开球','反应','出击','站位']:['速度','射门','传球','盘带','防守','身体']).map((k,i)=>`<span>${k}<b>${SQUAD[n][i+2]}</b></span>`).join('')}</div>
 <div class="formline">体能 ${p.energy}　士气 ${p.mood}　状态 ${FORM[p.form+2]}</div>
 <p><b>${SQUAD[n][8]}</b>　${hint}${screen==='camp'&&g.staff?riskText(n):''}</p>
 ${screen==='album'?'<p class="fine">图鉴展示示例状态。开局后，球员将随比赛成长或回落。</p>':`<p>本线出场 ${p.mins} 分钟 · ${p.goals} 球${g.staff?` · ${p.assists} 助攻<br>累计黄牌　英超 ${p.yellow.英超}　欧冠 ${p.yellow.欧冠} · 连续长时间出场 ${p.streak} 场`:''}</p>`}
 ${options.length?`<h4>调整首发 · ${POS[slot]}</h4>${options.map(x=>`<button class="benchpick" data-act="subin:${x}:${slot}"><b>${overall(x)}　${SQUAD[x][0]}</b><small>体 ${club.squad[x].energy}　士 ${club.squad[x].mood}　${FORM[club.squad[x].form+2]}　换上 ›</small></button>`).join('')}`:''}
 ${h?`<div class="historic"><small>生涯高光　/　${h[0]}</small><h3>${h[1]}</h3>${h[4]?`<img src="${PHOTOS[h[4]].img}" alt="当场资料照">`:''}<p>${h[2]} ${external(h[3],'比赛回顾')}</p>${h[4]?`<small>当场资料照 · ${credit(h[4])}</small>`:''}</div>`:''}
 <p class="fine">${!SCOUT[n]&&PHOTOS[n]?'卡面资料照 · '+(studio?external(PHOTOS[n].link,'曼联官网'):credit(SPECIAL[n]||n))+(!studio&&[5,8].includes(n)?' · '+credit(n):''):RECRUITS[n]?'游戏签约纪念卡 · '+(SCOUT[n]?external(SCOUT[n].sourceValue,'球员资料 · FotMob'):''):'自建球员'}</p>`);
}
function album(){
 if(group===7)return signingBook();
 const list=[7,8,9,5,16,37,...numbers.filter(n=>!HIGHLIGHTS[n]).sort((a,b)=>overall(b)-overall(a))];
 const filtered=list.filter(n=>[true,!!HIGHLIGHTS[n],/^(LW|RW|ST)$/.test(SQUAD[n][1]),SQUAD[n][1].endsWith('M'),SQUAD[n][1].endsWith('B'),SQUAD[n][1]==='GK',matchPhotos(n).length][group]);
 return `${head('球员图鉴')}<section class="roster"><div class="albumhead"><div><small>FIRST TEAM　 /　26–27</small><h2>一线队卡册</h2></div><div class="albumnav">${button('group:6',group===6?'影集 · '+list.reduce((s,n)=>s+matchPhotos(n).length,0)+' 张':'球场影集',group===6?'red':'')}${button('credits','来源')}</div></div>
 <button class="sign-book-link" data-act="signbook">转会卡册 · ${MARKET_DATA.length} 名球员 ${icon('go',18)}</button>
 <div class="squadfilters">${['全部 30','高光','锋线','中场','后卫','门将'].map((t,i)=>chip('group:'+i,t,i===group)).join('')}</div>
 ${group===6?`<p>点照片翻阅该球员的影集，包含曼联主客场比赛和热身资料照。</p><div class="gallery-grid">${filtered.map(n=>`<button data-act="photo:${n}:0"><img loading="lazy" src="${matchPhotos(n)[0].img}" alt="${SQUAD[n][0]}"><b>${SQUAD[n][0]}　·　${matchPhotos(n).length} 张</b></button>`).join('')}</div></section>`:`<p>点卡查看六维能力和名场面。A–E 为即战状态，受体能、士气和近况影响。评分为游戏设定。</p>
 <div class="cardgrid">${filtered.map(n=>playerTile(n)).join('')}</div></section>`}`;
}
function matchBulletin(preview=false){
 const event=bulletin(preview?{current:{id:'P14'},club:catalogue}:g);
 return `<div class="pressphoto"><img src="${PHOTOS[event.photo].img}" alt="${event.place}"><small>${event.place}资料照 · 非事发现场</small></div>
 <p class="newsfact"><b>现实记录</b>　${event.fact} ${external(event.source,'报道')}</p>
 ${preview?'':pressCall(g)}<h3>如果你在场</h3><p>${event.body}</p>${event.options.map(([t,e,m,f,v],i)=>`<button class="reply" data-act="${preview?'tryreply':'reply'}:${i}"><b>${t}</b><small>全队士气 ${signed(m)}　球迷 ${signed(f)}　体能 ${signed(v)}</small></button>`).join('')}
 <p class="fine">选项和后果为虚构推演。${credit(event.photo)}</p>`;
}
function news(){
 return `${head('场外来电')}<section class="dispatch pane"><small>${g.current.id==='P14'?'12.05　卡灵顿':'11.28　老特拉福德'}　 /　赛季档案</small><h2>${bulletin(g).title}</h2>${matchBulletin()}</section>`;
}
function prep(){
 const c=g.club,m=g.current,s=SEASON[m.id],coach=g.role==='coach',xi=draft.slice(2);
 const avg=key=>Math.round(mean(xi.map(n=>c.squad[n][key])));
 const prior=c.history.find(e=>e.id===m.id);
 const after=m.id==='U06'?['球迷代表寄来了回信，队长把它钉在白板上。','欧冠赛前，记者还在问那扇没摇下来的车窗。','录音传上了看台，热身时传来同一段旋律。'][c.news[1]]:'';
 return `${head('赛前备战')}<section class="roster">
 <div class="albumhead"><div><small>${s.date}　/　${s.comp}　·　${s.home?'主':'客'}场</small><h2>迎战${s.opp}</h2></div>${button('schedule','看赛程')}</div>
 ${prior||after?`<p class="dispatch-note">${prior?prior.title+' · '+prior.effect:after}</p>`:''}
 <div class="preplay"><div class="train pane"><strong>${coach?'教练组计划':'向教练组提议'} · 4–2–3–1</strong>
 <p>${s.clue}</p>
 ${[PRESS,DRILLS].map((list,i)=>`<div class="trainrow"><b>${i?'训练':'强度'}</b>${list.map((v,j)=>chip(`plan:${i}:${j}`,v,draft[i]===j)).join('')}</div>`).join('')}
 <p>${['收紧空间，进攻减少','攻守均衡','增加前场抢断，也给对手留下空当'][draft[0]]}。外场踢满基础消耗 ${[28,38,52][draft[0]]} 体能。</p>
 <p>${['恢复课 · 首发体能 +7。','配合课 · 士气 +4，体能 −2，攻守衔接更稳。','射门课 · 把握机会能力提升，体能 −5。'][draft[1]]}</p>
 ${coach?button('recommend','按体能及状态轮换','full'):''}
 <p class="fine">${coach?'点首发卡换人，开球后锁定阵容。':'主帅安排首发，你可以提出训练和强度建议。'}${coach&&['P13','P14'].includes(m.id)?'杰克·弗莱彻留在替补席，60′ 决定是否兑现承诺。':''}</p>
 </div><div class="xis"><div class="albumhead"><b>首发 11 人</b><span>体能 ${avg('energy')}　士气 ${avg('mood')}　球迷 ${c.fans}</span></div>
 <div class="cardgrid">${xi.map((n,i)=>playerTile(n,i)).join('')}</div></div></div>
 <div class="startbar"><div>${PRESS[draft[0]]} · ${DRILLS[draft[1]]}课<small>${xi.filter(n=>c.squad[n].energy<65).length} 人体能低于 65</small></div>${button('kickoff','确认开球','red','play')}</div></section>`;
}
function playerReport(m){
 const r=m.ratings[0];
 return `<button class="starreport" data-act="ratings"><strong>${r.rating}　${SQUAD[r.n][0]} · 队内最佳 ›</strong><span>看台热评　${m.terrace}</span></button>`;
}
function ratings(){
 const m=g.current;
 modal('赛后评分',`<p>${PRESS[m.press]} · ${DRILLS[m.drill]}课　/　球迷支持 ${g.club.fans}</p>
 <p class="fine">体能为终场数值。球员卡显示恢复后的最新状态，${m.extra?'含加时赛 30 分钟。':'补时计入常规 90 分钟。'}</p>
 ${m.ratings.map(r=>`<button class="benchpick" data-act="profile:${r.n}"><b>${r.rating}　${SQUAD[r.n][0]}</b><small>${r.mins}′　${r.goals} 球${g.staff?' '+r.assists+' 助':''}　体 ${r.end} ›</small></button>`).join('')}`);
}
function clubCommand(cmd,val,idx){
 switch(cmd){
  case 'signbook':startSigningBook();break;
  case 'bookfilter':signingFilter.scope=val;signingFilter.page=0;render(false);break;
  case 'bookpage':signingFilter.page+=+val;showSigningPage();window.scrollTo(0,0);break;
  case 'bookcard':signingDetail(+val);break;
  case 'album':group=0;screen='album';render();break;
  case 'group':group=+val;render(false);break;
  case 'credits':credits();break;
  case 'profile':profile(+val);break;
  case 'face':profile(+val,!!+idx);break;
  case 'photo':gallery(+val,+idx);break;
  case 'bus':modal('大巴堵在卡灵顿 · 试玩',matchBulletin(true));break;
  case 'tryreply':{
   const [title,msg,m,f,e]=bulletin({current:{id:'P14'},club:catalogue}).options[+val];
   modal(title,`<p>${msg}</p><p>全队士气 ${signed(m)}　球迷 ${signed(f)}　体能 ${signed(e)}</p><p>试玩不写入存档。完整赛季、四场或七场模式里，这个决定会带进考文垂一战。</p>${button('choose','进入赛程','red full')}${button('bus','再试一次','full')}`);break;
  }
  case 'reply':commit(g,+val);showGame();break;
  case 'subin':draft[+idx+2]=+val;if(g.staff&&draft[9]!==8)draft[14]&=~16;render(false);notify(SQUAD[+val][0]+' 进入首发');break;
  case 'plan':draft[+val]=+idx;render(false);break;
  case 'recommend':draft=g.staff?[...draft.slice(0,2),...autoXI(g,false),...draft.slice(13)]:[...draft.slice(0,2),...suggested(g).slice(2)];if(g.staff&&draft[9]!==8)draft[14]&=~16;render(false);notify('已按体能、状态和能力选择首发');break;
  case 'kickoff':if(g.staff&&planError(g,draft)){notify(planError(g,draft));break}commit(g,draft);showGame();break;
  case 'ratings':ratings();break;
  default:manageAction(cmd,val);break;
 }
}
