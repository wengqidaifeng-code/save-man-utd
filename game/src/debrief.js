// 同一时间只追踪最急迫的一项赛后议题。每条都从已经完成的比赛提取证据。
function pressingIssue(g){
 const prev=g.done.at(-1);
 if(!prev)return null;
 const [a,b]=scoreOf(prev),us=prev.shots.filter(s=>!s.side),their=prev.shots.filter(s=>s.side);
 const xg=+totals(prev,0)[2];
 const back=their.filter(s=>s.what.includes('后点')).length;
 const cautions=prev.cards.length;
 const tired=prev.ratings.filter(r=>r.end<40&&r.mins>=70);
 if(prev.log.some(t=>t.includes('超时，队长')))return ['captain','队长在等一个解释','你答应让 B 费在第 70 分钟前下场，他却继续留在场上。队友们都听见了那句承诺。','公开揽责 · 高层 −3，权威 +4','私下解释 · 队长士气 +7，凝聚 −2'];
 if(cautions>=4||prev.cards.some(c=>c.second||c.straight))return ['cards','铲球还是卡线？',`上轮出现 ${cautions} 次出牌判罚。对方分析师已经盯上前场的反抢。`,'收脚卡线 · 少犯规，放出传球空间','保持侵略性 · 争抢更多，吃牌风险增加'];
 if(back>=2)return ['far','录像停在第二根门柱',`上轮被对手在后点完成 ${back} 次头球。助教按下暂停键，画面里两个人同时冲向前点。`,'边锋回追 · 减少后点威胁，反击减速','中卫外扩 · 保护边路，弧顶留空'];
 if(us.length>=8&&xg-a>=.6)return ['finish','射门练到几点？',`上场 ${us.length} 脚射门、模拟 xG ${xg.toFixed(2)}，只进 ${a} 个。前锋坚持再留半小时。`,'前锋加练 · 终结更稳，体能 −6','放人回家 · 锋线体能 +5'];
 if(tired.length>=2)return ['tired','理疗室排起了队',`上场有 ${tired.length} 人至少踢了 70 分钟，终场体能低于 40。${SQUAD[tired[0].n][0]} 还在冰敷。`,'取消跑圈 · 疲劳球员体能 +6，开局慢热','照常合练 · 维持节奏，疲劳球员士气 −4'];
 if(a>b)return ['win','赢球以后，谁来领功？',`上场 ${a}–${b}，${SQUAD[prev.ratings[0].n][0]} 获得队内最高分。记者等你点名。`,'表扬全队 · 凝聚 +3','点名最佳 · 个人士气 +9，球迷 +3'];
 return ['room','战术板前还坐着几个人',`上轮 ${a}–${b}，被对手打出 ${prev.dangers[1]} 次近门射门。队长想留下来把防守跑位过一遍。`,'让队长带复盘 · 凝聚 +4，权威 −2','主帅定调 · 权威 +3，凝聚 −2'];
}
function handleIssue(g,o,log){
 const issue=pressingIssue(g);if(!issue)return '';
 const [type,title]=issue,alt=o[16],s=g.staff,ps=g.club.squad;
 const prev=g.done.at(-1);
 log.push(`${title} · ${issue[alt+3]}`);
 switch(type){
  case 'captain':
   if(alt){ps[8].mood=bound(ps[8].mood+7);s.unity-=2}
   else {s.board-=3;s.authority+=4}
   break;
  case 'finish':
   for(const n of o.slice(10,13))ps[n].energy=bound(ps[n].energy+(alt?5:-6));
   break;
  case 'tired':
   for(const {n,end,mins} of prev.ratings)if(end<40&&mins>=70){
    if(alt)ps[n].mood=bound(ps[n].mood-4);
    else ps[n].energy=bound(ps[n].energy+6);
   }
   break;
  case 'win':{
   const p=ps[prev.ratings[0].n];
   if(alt){p.mood=bound(p.mood+9);g.club.fans=bound(g.club.fans+3)}
   else s.unity+=3;
   break;
  }
  case 'room':s.authority+=alt?3:-2;s.unity+=alt?-2:4;break;
 }
 for(const k of ['unity','authority','board'])s[k]=bound(s[k]);
 return type+alt;
}
function agendaUI(){
 const issue=pressingIssue(g);
 if(!issue)return '';
 return `<section class="meetingpoint"><b>${issue[1]}</b><p>${issue[2]}</p>
 <div>${issue.slice(3).map((msg,i)=>chip('plan:16:'+i,msg,draft[16]===i)).join('')}</div></section>`;
}
function riskText(n){
 const ps=g.club.squad[n],i=draft.slice(2,13).indexOf(n);
 if(i<1)return '';
 const total=bound(ps.energy+[7,-2,-5][draft[1]])-[28,38,52][draft[0]]-(SHAPES[draft[13]].slice(6).includes(i)?4:0);
 return `预计踢满后体能约 ${Math.max(0,total)}。${total<48?'有伤停风险，建议安排替补。':'当前强度可以承受。'}${ps.streak>=2?'已连续 '+ps.streak+' 场踢满 70 分钟以上。':''}`;
}
