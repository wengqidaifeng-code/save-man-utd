// Personal careers opt in via a move so replaying 0.12 saves never rewrites an old result.
const proMove=(id,n)=>n===undefined?[-1,59,id]:[-1,59,id,n,0];
const PRO_SKILLS=[['速度','射门','传球','盘带','防守','身体'],['反应','扑救','出击','指挥','脚下','选位']];
const PRO_DRILLS=[['折返冲刺','弱脚推射','穿线直塞','小场摆脱','盯人交接','对抗支点'],['近距离变向','二次扑救','高球落点','排人墙','逆足出球','封小角度']];
const PRO_AGENTS=[['青训顾问',3,'先谈顺位，争取上场机会。'],['合同专家',5,'抬高固定周薪，谈判破裂后冷却更久。'],['奖金派',4,'压低保底要求，把钱压在出场和表现上。']];
const PRO_MAIN=[1,4,0,4,2,2,3,1];
function proInit(g){
 const h=g.hero,n=h.n,young=h.origin===1||[38,39,41,45,31,26,15,37].includes(n),veteran=h.origin===2||[5,22,23].includes(n);
 const wage=h.origin<0?SALARIES[n]:[140,18,65][h.origin],end=veteran?2027:2028+n%3;
 const c=g.career?.contracts[n]||{wage,end,role:wage>=170?2:wage>=80?1:0};
 const peers=numbers.filter(i=>i!==n&&!g.career?.sold[i]);
 const group=[4,5,6,23,37,8,19,11][h.pos];
 h.pro={base:SQUAD[n].slice(2,8),gain:Array(6).fill(0),xp:Array(6).fill(0),cycle:young?3:veteran?6:4,
  skills:+(h.pos===0),week:{},peers:Object.fromEntries(peers.map(i=>[i,50+(circleOf(i)===circleOf(n)?4:0)])),partner:peers.includes(group)?group:8===n?37:8,
  coach:50,agent:-1,rapport:50,contract:{wage:c.wage,end:c.end,role:c.role,app:0,merit:0},paid:0,fees:0,bonus:0,
  day:n===20&&g.current.id==='P01'?dayNumber('08.25')-1:matchDay(g.current.id)-1,activity:{},log:[],history:[],story:0,nextStory:g.done.length};
}
const proOverall=h=>overall(h.n,h.pro.base.map((v,i)=>v+h.pro.gain[i]));
const proBudget=g=>g.career?remainingPay(g):[60,45,30,20][g.pressure.level];
function proWrite(g,line){
 const d=g.hero.pro;
 d.log.unshift(`${SEASON[g.current.id].date} · ${line}`);
 d.log.length=Math.min(18,d.log.length);
}
function proXP(g,i,x){
 const h=g.hero,d=h.pro;
 if(d.gain[i]>=5||d.base[i]+d.gain[i]>=99)return '';
 d.xp[i]+=x;
 if(d.xp[i]<d.cycle)return '';
 d.xp[i]-=d.cycle;d.gain[i]++;
 const line=PRO_SKILLS[d.skills][i]+' +1，现为 '+(d.base[i]+d.gain[i])+'。';
 proWrite(g,line);return line;
}
function proSelection(h){
 const d=h.pro;
 return (proOverall(h)-overall(h.n))*2+Math.round((d.coach-50)/6)+(d.contract.signed?[0,3,6][d.contract.role]:0);
}
function proPower(g,m,minute,xi,up,risk){
 const h=g.hero,d=h.pro;
 if(!xi.includes(h.n))return [up,risk];
 const [a,b,c,e,f,k]=d.gain;
 const link=xi.includes(d.partner)?(d.peers[d.partner]-50)*.0005:0;
 const stress=d.coach<35?.009:0;
 const video=d.activity[g.done.length]?.lesson===7&&minute<65?.008:0;
 const attack=h.pos?(a+b*2+c+e)*.0015:(f+e)*.001;
 const cover=h.pos?(a+2*f+k)*.0016:(2*a+2*b+c+e+k)*.0018;
 return [up+attack+link+video-stress,risk-cover-link-video+stress];
}
function proLessonError(g,k){
 const h=g.hero,d=h.pro,a=d.activity[g.done.length],p=g.club.squad[h.n];
 if(a?.lesson)return '本场个人课已结束';
 if(k>6)return '';
 if(ruledOut(g,h.n))return '未获场上训练许可，可看录像或恢复';
 if(p.energy<55)return '体能不足 55，先恢复';
 if(d.week[k]===teamWeek(g))return '本周已经练过这项';
 if(d.gain[k-1]>=5||d.gain[k-1]+d.base[k-1]>=99)return '已达到本赛季上限';
 return '';
}
function proLesson(g,k,a){
 const h=g.hero,d=h.pro,p=g.club.squad[h.n];
 const err=proLessonError(g,k);if(err)throw Error(err);
 a.lesson=k;
 if(k<=6){
  d.week[k]=teamWeek(g);roomChange(p,'energy',-4);
  const name=PRO_DRILLS[d.skills][k-1];
  proWrite(g,`${name} · 体能 −4，熟练度 +1。`);proXP(g,k-1,1);
 }else if(k===7){
  proWrite(g,`录像课 · ${SEASON[g.current.id].opp}预计${RIVALS[g.current.id][1]}。前 65 分钟在场时，攻防判断改善。`);
 }else{
  const delta=roomChange(p,'energy',d.cycle===6?6:9);
  proWrite(g,`恢复课 · 体能 +${delta}，不改变伤停和停赛。`);
 }
}
function proPeople(g,k,n,a){
 const h=g.hero,d=h.pro,p=g.club.squad[h.n];
 if(a.social)throw Error('本场会面已结束');
 if(k<=11){
  if(!Object.hasOwn(d.peers,n)||g.career?.sold[n]||n===20&&g.current.id==='P01')throw Error('队友不在队内');
  if(k===10&&(ruledOut(g,n)||ruledOut(g,h.n)||p.energy<45))throw Error('请改约聚餐，合练双方需可用且本人体能至少 45');
  const prev=d.partner;
  d.partner=n;
  if(k===10){roomChange(p,'energy',-3);roomChange(g.club.squad[n],'energy',-2)}
  else roomChange(p,'mood',3);
  const gain=roomChange(d.peers,n,k===10?8:5);
  if(prev!==n&&d.peers[prev]>=65)roomChange(d.peers,prev,-3);
  proWrite(g,`${k===10?'双人合练':'赛前聚餐'} · ${SQUAD[n][0]}默契 +${gain}。${k===10?'你消耗 3 体能，搭档消耗 2。':'士气回升。'}`);
 }else if(k===12){
  if(d.test||h.deal||ruledOut(g,h.n))throw Error('已有约定或无法出场');
  d.test={left:2,met:0};roomChange(d,'coach',3);
  proWrite(g,'主动接受主帅考核。两次有效出场中至少一次达到 65 分。');
 }else if(k===13){
  const unhappy=h.apps>h.starts&&d.coach>=45;
  roomChange(d,'coach',unhappy?3:-6);roomChange(h,'trust',unhappy?4:-3);
  proWrite(g,unhappy?'录像里有证据，主帅重新评估了出场顺位。信任 +4。':'教练把磁铁往回一放。“先赢训练赛。”信任 −3。');
 }else{
  roomChange(d,'coach',4);roomChange(p,'mood',2);
  proWrite(g,'和主帅单独复盘，关系改善，士气回升。');
 }
 a.social=k;
}
function proOffer(g,k){
 const h=g.hero,d=h.pro,c=d.contract;
 const form=h.marks.slice(-3),avg=form.length?mean(form):50;
 const leverage=bound(Math.round(.38*h.trust+.26*d.coach+.23*avg+.13*d.rapport+Math.min(10,h.starts)+Math.min(6,proOverall(h)-overall(h.n))*2-g.pressure.level*3));
 const room=Math.max(0,proBudget(g));
 const raise=Math.min(room,Math.max(1,Math.round(c.wage*(.01+Math.max(0,leverage-32)/310+(d.agent===1?.04:0))*[1,.52,.32][k])));
 const offer={k,wage:c.wage+raise,end:Math.max(c.end+1,2028)+(k===0&&c.end<2030?1:0),
 role:Math.min(2,c.role+Number(k===2&&leverage+(d.agent===0?8:0)>=49)),app:[1,4,2][k]+Number(d.agent===2)*2,
 merit:[1,6,2][k]+Number(d.agent===2)*2,expires:Math.min(fixtures(g).length-1,g.done.length+1),leverage,counter:false};
 return offer;
}
function proCounter(g,premium,end){
 const d=g.hero.pro,o=d.offer,c=d.contract;
 const leverage=proOffer(g,o.k).leverage;
 const cost=premium+Math.max(0,o.end-end)*2;
 const limit=Math.max(0,Math.floor((leverage-38)/4)+(d.agent===1?2:0)+(end-o.end)*2);
 if(cost>limit||o.wage+premium-c.wage>proBudget(g))return null;
 return {...o,wage:o.wage+premium,end,app:Math.max(0,o.app-1),leverage,counter:true};
}
function proAgent(g,k,premium,years){
 const h=g.hero,d=h.pro,c=d.contract,i=g.done.length;
 if(k<=22){
  if(d.agent>=0)throw Error('本期已签经纪约');
  d.agentDay=matchDay(g.current.id);d.agent=k-20;proWrite(g,`签约${PRO_AGENTS[d.agent][0]}。服务费 ${PRO_AGENTS[d.agent][1]}%，按税前收入计。`);return;
 }
 if(d.agent<0||c.signed||d.wait>i||h.n===20&&g.current.id==='P01')throw Error('当前无法谈判');
 if(k<=25){
  if(d.offer)throw Error('还有一份报价待答复');
  d.offer=proOffer(g,k-23);
  proWrite(g,`曼联给出第一份报价，周薪 £${d.offer.wage}k。${i===d.offer.expires?'本场':'下场'}开球前答复。`);return;
 }
 const o=d.offer;if(!o)throw Error('没有可答复的报价');
 if(k===26){
  if(o.wage-c.wage>proBudget(g))throw Error('周薪空间不足');
  const delta=o.wage-c.wage;
  d.previousWage=c.wage;
  d.contract={wage:o.wage,end:o.end,app:o.app,merit:o.merit,role:o.role,signed:true};
  if(g.career)Object.assign(g.career.contracts[h.n],{wage:o.wage,end:o.end,role:o.role,renewed:true});
  d.promise={need:[1,2,3][o.role],starts:0,games:0};
  roomChange(d,'rapport',8);
  proWrite(g,`续约至 ${o.end} 年，周薪 +£${delta}k。将核对未来三场可出战比赛的首发次数。`);
 }else if(k===27){
  if(o.counter)throw Error('已是最后报价');
  const end=2026+years;
  if(!(premium>=1&&premium<=25&&end>c.end&&end<=2031))throw Error('请检查还价年限和加薪幅度');
  const next=proCounter(g,premium,end);
  if(next){d.offer=next;roomChange(d,'rapport',4);proWrite(g,'总监同意提高底薪，出场奖让一步。这是最后报价。');return}
  roomChange(d,'rapport',-9);roomChange(d,'coach',-3);
  d.wait=i+(d.agent===1?3:2);proWrite(g,'还价谈崩。总监说传真机没坏，坏的是预算。');
 }else{d.wait=i+1;roomChange(d,'rapport',-4);proWrite(g,'谢绝报价，继续履行原合同。')}
 delete d.offer;
}
function proCommand(g,cmd){
 const [, ,k,n]=cmd,h=g.hero;
 if(!h||!cmd.every(Number.isInteger)||k<0||cmd.length!==([10,11,27].includes(k)?5:3)||cmd.length===5&&k!==27&&cmd[4]!==0)throw Error('生涯操作无效');
 if(k===0&&!h.pro&&(g.screen==='camp'||g.staff.moves.length===2)){proInit(g);return}
 if(g.screen!=='camp'||!h.pro)throw Error('仅可在备战日操作');
 const d=h.pro,i=g.done.length,a=d.activity[i]||{};
 if(k>=1&&k<=8)proLesson(g,k,a);
 else if(k>=10&&k<=14)proPeople(g,k,n,a);
 else if(k>=20&&k<=28)proAgent(g,k,n,cmd[4]);
 else if(k===30||k===31)proChoose(g,k-30);
 else throw Error('未知生涯操作');
 d.activity[i]=a;
}
function proSettle(g,m){
 const h=g.hero,d=h.pro,c=d.contract,v=m.personal,valid=v.grade!==null;
 v.life=[];
 const add=line=>{v.life.push(line);proWrite(g,line)};
 if(d.offer&&g.done.length>=d.offer.expires){
  delete d.offer;d.wait=g.done.length+2;roomChange(d,'rapport',-4);add('未在期限内回复，续约报价已撤回。');
 }
 if(valid){
  const skill=PRO_MAIN[v.pos];
  const gain=proXP(g,skill,v.parts[0][0]>0?1:0);
  if(gain)v.life.push(gain);
  const together=playerSpell(m,d.partner).mins>0&&v.tasks.some(a=>a.active&&a.together);
  if(together){
   const ok=v.tasks.some(a=>a.active&&a.together&&a.link);
   const delta=roomChange(d.peers,d.partner,ok?3:v.grade<35?-2:0);
   if(delta)v.life.push(`${SQUAD[d.partner][0]}默契 ${signed(delta)}。`);
  }
  if(d.test){
   if(v.grade>=65)d.test.met++;
   if(--d.test.left===0){
    const passed=d.test.met>0;
    roomChange(h,'trust',passed?7:-5);roomChange(d,'coach',passed?6:-6);
    add(`主帅考核${passed?'通过，信任 +7':'未过，信任 −5'}。`);delete d.test;
   }
  }
  roomChange(d,'coach',v.grade>=65?2:v.grade<35?-2:0);
 }
 proResolve(g,m,add);
 if(d.promise&&!v.absent){
  const q=d.promise;q.starts+=+v.start;
  if(++q.games===3){
   const ok=q.starts>=q.need;
   roomChange(d,'coach',ok?4:-8);roomChange(g.club.squad[h.n],'mood',ok?4:-7);
   roomChange(d,'rapport',ok?4:-5);
   add(`顺位约定 · 三场首发 ${q.starts}/${q.need}，${ok?'兑现。':'未兑现，经纪人要求重新评估。'}`);
   delete d.promise;
  }
 }
 const days=Math.max(0,matchDay(m.id)-d.day);
 const bonus=(v.mins>0?c.app:0)+(valid&&v.grade>=70?c.merit:0);
 const salary=Math.round(((d.previousWage??c.wage)*Math.max(0,days-1)+c.wage*Math.min(1,days))*1000/7);
 const gross=salary+bonus*1000;
 const eligible=d.agentDay===matchDay(m.id)?Math.round(c.wage*Math.min(1,days)*1000/7)+bonus*1000:gross;
 const fee=d.agent<0?0:Math.round(eligible*PRO_AGENTS[d.agent][1]/100);
 delete d.previousWage;
 d.day=Math.max(d.day,matchDay(m.id));d.paid+=gross;d.fees+=fee;d.bonus+=bonus*1000;
 v.pay={gross,fee,bonus,days,salary};
 if(v.life.length)m.log.push(...v.life);
}
