const OUTLETS=['Sky Sports','BBC Sport','Manchester Evening News','The Guardian','The Athletic','MUTV'];
const MEDIA_TOPICS={
 P01:'从赫尔城开始，球队上赛季的问题解决了多少？',
 P11:'首训录像被传上网。你怎么让球员在安菲尔德敢按原计划踢？',
 U05:'B 费回到老东家，赛程这么紧，你打算把比赛交给谁？',
 P12:'连续两场客场后回到老特拉福德，看台能期待什么？',
 P13:'威尔科克斯刚离任。球迷在问，足球部门到底谁说了算？',
 P14:'车被拦在基地门外，热身也受影响。今天还能给球迷什么保证？',
 U06:'大巴事件后，球迷还在等俱乐部的回应。欧冠之夜能让看台团结起来吗？',
 P15:'伤员也要参加战术会，今晚谁请客先放一边。到塞尔赫斯特公园，你要看到什么？'
};
function gameIncident(g){
 if(!g.pressure)return '';
 const e=crisisNow(g);
 if(!e)return g.pressure.review?'董事会已发出警告，你准备拿什么成绩保住位置？':'';
 return ['有人申请离队，如何让还在队里的人相信你的计划？','队委会要求闭门谈话，球员还愿意为你跑吗？','外界都在猜消息从哪来的。今天能用什么表现回应？','不同小组都想要上场机会，首发名单怎么让看台信服？'][e.type];
}
function mediaScript(g,post,first){
 const m=g.current,s=SEASON[m.id],d=today(g),r=roomOf(g),last=g.done.at(-1);
 const seq=g.done.length*2+(post?1:0);
 const outlets=[OUTLETS[seq%6],OUTLETS[(seq+1+(first??0))%6]];
 const [a,b]=scoreOf(m),lastScore=last?scoreOf(last):null;
 const youth=post?youthMinutes(m):0,red=m.cards?.find(c=>c.second||c.straight);
 const subject=red?`${SQUAD[red.n][0]}被罚下，少打一人后`:
  post&&m.changes.length?`用了 ${m.subs} 个换人名额后`:'终场哨响后';
 const recent=lastScore?`上场对${SEASON[last.id].opp}踢成 ${lastScore.join(' 比 ')}，`:'';
 const pressure=r.cred<45?'前几次的保证都有人拿笔记着。这一次，':'';
 const angle=SEASON[m.id].home?'主场看台':'随队远征的球迷';
 const q1=post?`曼联 ${a} 比 ${b} ${s.opp}。${subject}${a>b?'更衣室里谁最值得表扬？':a<b?'这场失利的责任谁来扛？':'你觉得是拿到一分还是丢掉两分？'}`:
 gameIncident(g)||MEDIA_TOPICS[m.id]||`${recent}${pressure}面对${s.opp}，${angle}可以用什么标准检验球队？`;
 const q2=post?[
  `你说责任在教练席。今天青训球员合计踢了 ${youth} 分钟，下一步准备怎么做？`,
  `你提到了球员。${d.verdict||'替补席也在听。'} 下一次选人能给出具体标准吗？`,
  `你谈到了赛程。${r.pledges.length?'之前的青训承诺还没兑现。':'有人担心轮换只是说说。'} 什么能让球迷信服？`
 ][first]:[
 '不败是底线？如果对手后场倒脚，你会不会让前锋一路追到门将脚下？',
 '你把失球数定死了。球员开始跑不动时，替补席有多大决定权？',
 '如果踢到一小时还是平局，年轻人真能等到第四官员举牌吗？'
 ][first];
 const one=post?[
  [a>b?'我只负责选人，赢球的功劳归全队。':'排兵布阵是我的决定，我来承担。','团结 +4，权威 −2'],
  [a>b?'场上领袖稳住了比赛，队长组值得表扬。':'球员也需要在场上自己解决问题。',a>b?'骨干支持 +5，轮换支持 −2':'权威 +3，骨干支持 −5'],
  ['先看看这周的赛程，球员连恢复课都快在大巴上做了。','球员体谅你，球迷 −3，团结 +2']
 ]:[
  ['我们至少要守住平局。','承诺不败'],
  ['防线要站稳，最多丢一球。','按实际失球结算'],
  ['青训球员合计至少踢半小时。','按本场实际分钟结算']
 ];
 if(!post){
  const contextual={
   P11:['摄像头拍不走我们的信心。安菲尔德至少拿一分。','我不能让对方看到第二次同样的空当。最多丢一球。','就算他们猜到首发，也猜不到小将登场的时机。青训至少半小时。'],
   P14:['车晚了，积分不能晚。至少拿一分。','先让队员把心跳稳下来，今天最多丢一个。','看台认得自家孩子。青训球员今天至少踢 30 分钟。'],
   U05:['B 费认识这里的每个角落，我们要带分回去。','先封住两条边路，最多让他们进一个。','让年轻人也记住这座球场。青训至少踢半小时。'],
   P13:['总监席空着，教练席有人。今天我保证不败。','我管不了任命，管得了禁区。今天最多丢一个。','董事会怎么变，青训通道不能关。今天给他们半小时。'],
   P15:['今晚我买单，前提是大家至少带一分回来。','战术会的作业就是守第二点，今天最多丢一球。','小伙子们也来开会了，今天至少给他们 30 分钟。']
  }[m.id];
  const replies=contextual||(s.comp==='英超'?
   [s.home?'至少得把一分留在家里。':'客场也不能空着手回去。','我要求防线把失球控制在一个以内。','别再让孩子们靠热身刷步数了。今天至少给青训半小时。']:
   ['只看场上比分，不算点球决胜，我们不能输。','先守住禁区，失球控制在一个以内。','杯赛就是机会，给青训至少 30 分钟。']);
  replies.forEach((t,i)=>one[i][0]=t);
 }
 const two=post?[
  ['接下来两场，青训合计至少 30 分钟。','看台 +3，兑现后提升公信力和青训支持'],
  ['首发看训练表现，我不会在这里点名。','权威 +2，球迷 −1'],
  [s.home?'把阵容争论留在更衣室，谢谢主场球迷。':'把阵容争论留在更衣室，今晚先谢谢远征军。','球迷 +3，管理层支持 −2']
 ]:[
  ['开场就高位逼抢，第一脚回传就是信号。','核对开场压迫档位'],
  ['我一定会动用替补席。','核对是否完成换人'],
  ['这部分留给对手自己猜。','不作战术承诺，公信力 −1']
 ];
 const why=r.pledges.length?'已有青训承诺，先兑现再说':!canPromiseYouth(g)?'剩余赛程不足两场':'';
 return {outlets,q1,q2,one,two,why:post?why:''};
}
function mediaAnswer(g,post,a,b){
 const r=roomOf(g),d=today(g),s=g.staff,c=g.club,m=g.current;
 const script=mediaScript(g,post,a);
 const report={a,b,by:script.outlets,q:[script.q1,script.q2],lines:[script.one[a][0],script.two[b][0]]};
 if(post){
  d.post=report;
  const [us,them]=scoreOf(m);
  if(!a){roomChange(s,'unity',4);roomChange(s,'authority',-2)}
  if(a===1){
   roomChange(r.groups,0,us>them?5:-5);
   if(us>them)roomChange(r.groups,3,-2);else roomChange(s,'authority',3);
  }
  if(a===2){roomChange(c,'fans',-3);roomChange(s,'unity',2)}
  if(!b){r.pledges.push({mins:0,left:2});roomChange(c,'fans',3)}
  if(b===1){roomChange(s,'authority',2);roomChange(c,'fans',-1)}
  if(b===2){roomChange(c,'fans',3);roomChange(r.seats,2,-2)}
  m.final=[s.board,s.unity,s.authority,c.fans];
  report.head=[us>them?'主帅把胜利献给全队':'主帅揽责，教练席承压',us>them?'队长组获赞':'主帅要求队员自己破局','魔鬼赛程再成焦点'][a]+['，青训小将拿到半小时承诺','，首发要看训练','，感谢球迷'][b];
 }else{
  d.pre=report;
  if(b===2)roomChange(r,'cred',-1);
  report.head=`对阵${SEASON[m.id].opp}，曼联${['立下不败目标','要求最多丢一球','承诺给青训半小时'][a]}${['，开场就抢','，替补席有戏','，拒谈战术'][b]}`;
 }
 roomNote(g,`模拟标题 · ${report.head}`);
}
