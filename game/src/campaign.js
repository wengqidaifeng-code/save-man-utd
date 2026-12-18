// 七场线是独立赛段。场外选择只影响此后的机会，不改已发生的射门。
function choice(title,style,zone,gain,risk,note){return {title,style,zone,gain,risk,note}}
function pair(title,body,...options){return {title,body,options}}
Object.assign(CARDS,{
 P11:{
  coach:[
    pair('安菲尔德，第一脚给谁？','门将第三次摆好球。两名中卫被贴死，利物浦的右后卫却已经站到中线。',
      choice('越过中场找左翼','attack','wide','直接打边卫身后','前锋孤立，第二点很难收','边锋从边线起跑，门将越过两条线。'),
      choice('引到门前，再转弱侧','control','edge','吸出前锋，腾出远侧通道','禁区前丢一次就会被打门','后腰回到两名中卫之间，把球导向远端。')),
    pair('这波压力，要不要顶回去？','对面中卫接回传时停了两脚。咱们右边锋朝替补席比了个手势，他还能再冲一趟。',
      choice('封回传，逼他走边','cover','guard','中路留人，切断直塞','边后卫得独自应付推进','中场压紧两线，边锋只封内侧。'),
      choice('三人同时压门将','attack','press','抢下就能直接起脚','一脚过顶就只剩中卫','前锋追门将，双翼扑向两名中卫。'))],
  player:[
    pair('队长，要回去接球吗？','中卫抬头找你，对方后腰正拽着你的衣角。远端边锋还在空位上。',
      choice('回撤做墙，转到远端','control','edge','给中卫一个安全出口','禁区前少了最后一传','你背身接球，顺势敲向另一侧。'),
      choice('带走后腰，让中卫带','attack','box','让出中路推进通道','队友要单独面对上抢','你带走后腰，向禁区前沿移动。')),
    pair('脚下有球，身后有人','球刚过半场。中锋突然反跑，身边的队友却指着身后漏掉的红衣人。',
      choice('第一时间塞身后','attack','far','赶在防线回身前送到','传丢就要全速回追','你抢在后卫转身前把球送出。'),
      choice('踩住球，等搭档归位','cover','guard','先把丢球后的保护补齐','中锋这次反跑白费了','你示意搭档落位，再把球交给边卫。'))],
  rookie:[
    pair('这是你的第一次客场首发','看台的声音盖过了教练。队长朝你连指两次边线，身后却有人喊你回来帮中卫。',
      choice('靠近中卫接短传','control','edge','缩短队友传球距离','接球时背后有两个人','你退了五步，侧身给中卫留出角度。'),
      choice('去边线接长球','attack','wide','越过中场的包围圈','边线拿球没法再退','你贴住边线，伸手要过顶球。')),
    pair('第一趟回追要追到哪？','对手从你身侧冲出去，边卫已经过去了。点球点附近还有一个后插上的人。',
      choice('交给边卫，自己补中路','cover','guard','堵住倒三角传球','队友要独自守住边路','你喊了一声交接，回到点球点前。'),
      choice('跟到边线合抢','attack','press','两人夹住持球人','禁区前没人接第二点','你压向边线，和边卫围住对手。'))]
 },
 U05:{
  coach:[
    pair('更衣室里，两条冰袋','边锋和后腰都坐着没动。三天后回到主场，对面替补席上却已有两名快马在热身。',
      choice('半场一口气换两人','cover','guard','消耗两人，不占换人窗口','场上少了原来的连线','两名替补随队走出通道，保留三个窗口。'),
      choice('原班人马再顶一段','attack','press','保留熟悉的前场配合','主力会带着负荷回曼彻斯特','首发继续压上，两名替补留在场边。')),
    pair('左边线突然空了','对方右后卫站得比边锋还高。中圈那脚球，正好落在我们脚下。',
      choice('把球直接打到身后','attack','wide','趁对方落位前冲刺','周末的体力又要少一截','左翼顺着边线冲了出去。'),
      choice('让中场多倒一脚','control','edge','拉开两线，留力回国','快攻会变成阵地战','队长示意压下节奏，等后排接应。'))],
  player:[
    pair('把袖标往上推一推','助教把战术板递给你。对手后腰拿球总爱先转左脚，前锋问你下半场还抢不抢。',
      choice('只在回传时领抢','attack','press','把压迫集中在一次回传','周末少一次冲刺储备','你指着回传线，带头冲了出去。'),
      choice('让队友守住身后','cover','guard','留出回追距离','对手有时间转身','你把前锋叫回半步，守在中圈。')),
    pair('七十分钟，谁送这一脚？','队友扯到右边线，转头看你。后腰在身后要球，示意他能接手。',
      choice('自己直传禁区','attack','box','抢在中卫合拢前传进去','需要再冲进禁区接应','你传出直塞，向前要回传。'),
      choice('交给后腰，绕到弱侧','control','wide','让队友分担出球','少一次直接传威胁球的机会','你把球回给搭档，绕到远端。'))],
  rookie:[
    pair('没进名单，手里还有支笔','你随队看录像。葡体门将开球前总会瞥一眼右边，助教让你先记最有用的一条。',
      choice('提醒前锋封右脚','attack','press','提示一次高位夺回的时机','对手可能直接越过前场','你把开球习惯发给了教练组。'),
      choice('标出长球落点','cover','guard','帮队友提前守住第二点','放弃门前逼抢','助教收到了你画的落点图。')),
    pair('镜头里还有谁？','对方边后卫已经两次来不及回防。你只能给替补席再递一条观察。',
      choice('提示左翼冲空当','attack','wide','指出一次反击路线','可能透支周末的冲刺','你圈出左路空当，交给分析师。'),
      choice('提示后腰回接','control','edge','给后场多一个短传点','锋线要多等一脚','你画出后腰接球前的转身方向。'))]
 },
 P12:{
  coach:[
    pair('第二根门柱谁来守？','布伦特福德的中锋往前点跑，身后却跟着另一个高个。边锋正等你的手势。',
      choice('远侧边锋跟到底','cover','guard','后点不再一打二','反击第一脚没人接','远侧边锋退到底线，接走后插上球员。'),
      choice('中卫外移，后腰补中','control','far','保住边路反击出口','弧顶的第二点无人保护','中卫跟到后点，后腰填进禁区。')),
    pair('替补席只剩一次窗口','前两次调整已换四人。边锋抽筋，后腰也快跑不动了，最后一张牌给谁？',
      choice('换后腰收第二点','cover','guard','禁区外多一双新鲜的腿','边锋只能靠站位接应','第五名替补踢后腰，换人窗口用尽。'),
      choice('换边锋冲身后','attack','wide','留下最后一个爆点','中路只能靠老腿回追','新边锋上场，最后一个换人窗口关闭。'))],
  player:[
    pair('队长，身后是谁在喊？','中卫伸手指着后门柱。边锋没听见，禁区外还站着对手的远射手。',
      choice('跟回去盯后点','cover','guard','中卫可以放心争第一点','禁区外的球没人拿','你一路退到门柱边，接走后插上球员。'),
      choice('喊边锋回去，自己守弧顶','control','edge','准备接住解围球','如果没人听见就漏后点','你指挥边锋退回，站在禁区线上。')),
    pair('球解围到你的脚下','前锋已经冲到中圈，左边还有一名接应人。你听到身后有人越来越近。',
      choice('转身直接找前锋','attack','box','第一脚就能穿过中场','转身被抢会丢掉保护','你迎着逼抢转身，抬头找中锋。'),
      choice('向左分球再跟进','control','wide','摆脱贴防再组织','对面中卫来得及回收','你顺势把球送到边路，跟上接应。'))],
  rookie:[
    pair('看台上的笔记用得上吗？','高球飞过来的时候，中卫先往前冲了。后点和弧顶，只来得及去一个地方。',
      choice('回到后门柱补位','cover','far','跟上第二个抢点人','离反击出口更远','你补到中卫身后，扛住远端来人。'),
      choice('守在禁区外接应','control','edge','把解围变成一次推进','后点少一层保护','你留在弧顶，等队友把球顶出来。')),
    pair('替补席喊了你的号码','助教两手往下压，队长却把球传到你身前。这是你今天最后一趟全速跑的机会。',
      choice('直插两名中卫之间','attack','box','创造一次近门机会','失去回追的体力','你跑向两名中卫之间，指着身前。'),
      choice('回做后留在中圈','cover','guard','先保护丢球后的空间','错过一次被记住的机会','你把球敲回去，留在中圈。'))]
 }
});

const BREAKS=['P11','P13','P15'];
function meeting(g){
  const chapter=g.notes.length,who=teamIndex(g.role),t=table(g);
  const previous=g.done.at(-1),good=t.earned>=3;
  if(!chapter)return {
    date:'11.18',place:'卡灵顿 · 第一次合练',name:'白板上的第一笔',
    text:'下雨了。草皮上只剩一小块地方能练球。四天后是利物浦，随后是里斯本，再回主场。助教把两件训练背心挂在门把上，只够磨合一套打法。',
    voice:['“先教他们什么时候往前扑，还是先教他们怎么一起退？”','队友都在等你发口令。你先带他们练哪一种？','梯队教练发来短信。“别抢镜头，先让他们知道去哪找你。”'][who],
    options:[
      [['练回传逼抢','我来领第一波压迫','跟前锋一起封线'][who],'前三场提高前场夺回机会。压上后身后更空，下一场多一档负荷。','回传逼抢'],
      [['练双层保护','带中场守住两线','留在中卫身前'][who],'前三场减少对手穿透。反击时少一个接应人。','双层保护']
    ]};
  if(chapter===1){
    const run=g.done.filter(m=>points(scoreOf(m))===3).length;
    return {
      date:'11.29',place:'老特拉福德 · 录像室',name:good?'赢了以后，谁肯坐下？':'先让他们喘口气',
      text:`昨天对布伦特福德踢成了 ${scoreOf(previous).join('–')}。六天三场${run?`赢下 ${run} 场`:'一胜难求'}。${good?'有人刚踢出状态，却在下一轮的名单上看见了铅笔写的问号。':'理疗室的灯还亮着。早上八点，门口已经排了三个人。'}`,
      voice:['你答应过青年队，纽卡和考文垂两场给新人凑够半小时。两天准备时间，打算怎么用？','你面前放着两张训练表。搭档想休息，青年队的孩子却已经换好了鞋。','第一次有人问你，想和主力练一次配合，还是认真养好双腿？'][who],
      options:[
        ['让全队休整一天','消除上场负荷，接下来两场每场少积一档。放弃额外的合练。','恢复日'],
        ['留下来合练接应','保留负荷。对纽卡和考文垂时，地面接应更容易形成射门。','组合合练']
      ]};
  }
  const record=g.done.filter(m=>SEASON[m.id].comp==='英超');
  const recent=record.slice(-2).reduce((n,m)=>n+m.shots.filter(s=>s.side===1&&s.q>=.15).length,0);
  const gap=6-t.earned;
  return {
    date:'12.09',place:'卡灵顿 · 定位球会议',name:gap>3?'最后的三分仍然值得争':gap<=0?'达标了，还要再赌吗？':gap===1?'一分够不够？':'最后一轮，必须赢',
    text:`昨晚欧冠 ${scoreOf(previous).join('–')}。联赛已经拿到 ${t.earned} 分。${gap>3?'六分目标已经够不到，下一场仍会计入复审。':gap<=0?'提前完成考核，队里开始讨论怎么收尾。':gap===1?'对水晶宫打平就能交差。':'要完成考核，最后一轮只能带走三分。'}最近两轮联赛，对手有 ${recent} 次近门机会。`,
    voice:['助教把两枚磁铁放在战术板上。“练一次后点掩护，还是练角球被顶出去之后的那一脚？”','角球教练递给你一支笔。“你负责发球，想让谁跑出来？”','昨天只能隔着玻璃看比赛，今天你站进了定位球小组。第一趟往哪跑？'][who],
    options:[
      ['演练后点交叉','对水晶宫的角球选择门前抢点时，增加射门机会，但对方更容易反击。','后点交叉'],
      ['演练弧顶保护','角球短开或回做时提高二次进攻机会，同时减少被反击的风险。','弧顶保护']
    ]};
}
function decideOffField(g,k){
  if(g.screen!=='story'||![0,1].includes(k))throw Error('场外决定无效');
  const scene=meeting(g);
  g.notes.push({date:scene.date,k,name:scene.options[k][2],effect:scene.options[k][1]});
  if(g.notes.length===2&&k===0)g.load=0;
  g.log.push(k);
  openMatch(g);
}
function tactics(g,m,plan){
  const n=g.done.length;
  if(g.role==='rookie'&&m.id==='P12'&&!m.actions.length&&plan){
    const clue=g.done[1].actions[0].index;
    const base=g.notes[0].k===0?[.063,.041]:[-.034,-.063];
    if(clue===0&&plan.zone==='edge')base[0]+=.08;
    if(clue===1&&plan.zone==='far')base[1]-=.08;
    return base;
  }
  if(n<3)return g.notes[0].k===0?[.063,.041]:[-.034,-.063];
  if(n<5&&g.notes[1].k===1&&plan?.style==='control')return [.115,0];
  if(n===6&&m.actions.length===1&&plan){
    const high=plan.style==='attack';
    if(high===(g.notes[2].k===0))return high?[.16,.075]:[.07,-.085];
  }
  return [0,0];
}
function seasonSignal(g){
  const m=g.current,stage=g.done.length;
  const goal=table(g).earned;
  if(m.id==='U05'&&g.role==='coach')return `已换 ${m.subs}/5 人 · 已用 ${m.windows}/3 窗 · 半场不占窗`;
  if(g.staff&&g.role==='coach')return `已换 ${m.subs}/5 人 · 已用 ${m.windows}/3 窗 · 青训 ${g.promise}′`;
  if(m.id==='P12'&&g.role==='coach'&&m.actions.length)return '已换 4/5 人 · 剩最后 1 个窗口';
  if(g.role==='rookie'&&SEASON[m.id].comp==='欧冠')return '未注册 · 仅看台观察，不计出场';
  if(g.role==='coach'&&[3,4].includes(stage))return `青训轮换 ${g.promise}/30 分钟 · ${stage===3?'两场内兑现':'本场到期'}`;
  if(m.id==='P15'&&m.actions.length)return `赛前演练 · ${g.notes[2].name}　联赛 ${goal}/6 分`;
  return `联赛 ${goal}/6 分 · ${g.notes.at(-1).name} · 负荷${['轻','中','重'][g.load]}`;
}
function progressNote(g){
  if(g.role==='coach'){
    if(g.done.length<3)return '下一阶段将核对青训轮换。';
    return `新人已踢 ${g.promise} 分钟。${g.promise>=30?'轮换承诺兑现。':g.done.length===3||g.done.length===4&&g.screen!=='result'?'考文垂终场前须凑够 30 分钟。':'轮换承诺未兑现。'}`;
  }
  const eligible=games(g).filter(f=>g.role!=='rookie'||SEASON[f.id].comp!=='欧冠');
  const acts=eligible.flatMap(f=>f.actions);
  return `个人任务 ${acts.filter(a=>a.success).length}/${acts.length} 次达标。${g.role==='rookie'?'欧战观察不计入场上任务。':''}`;
}
function seasonRecap(g){
  const m=g.current,t=table(g),[u,v]=scoreOf(m),coach=g.role==='coach',obs=g.role==='rookie';
  const s=SEASON[m.id],won=u>v,draw=u===v,load=['轻','中','重'][g.load];
  const sc=`${s.comp}基准 ${s.base.join('–')}。${s.comp==='欧冠'?'本场不计联赛积分。':`本阶段联赛拿到 ${t.earned} 分，目标 6 分。`}`;
  const badge=progressNote(g);
  switch(m.id){
    case 'P11':return [won?'客队看台唱到最后':draw?'从安菲尔德带走一分':v-u>=4?'客队更衣室一片安静':'第一封考卷没及格',sc,`第一套打法选了${g.notes[0].name}，离场负荷为${load}。三天后远征里斯本，${obs?'你没进欧冠名单，下一场要在看台交作业。':'队医已经在统计谁需要轮休。'}`];
    case 'U05':return ['里斯本的末班机',sc,obs?'你没进欧冠名单。两条观察已送到替补席，周末回到联赛可以登场。':`${coach?g.staff?`中场换了 ${m.changes.filter(c=>c[0]===45).length} 人，全场用了 ${m.windows} 窗。`:(m.subs?'半场两人一起换下，没用换人窗口。':'半场留住主力，给周末多留了一档负荷。'):'队长把身上的冰袋换了一遍。'}回国负荷为${load}，下一场要守后点。`];
    case 'P12':return [won?'主场终于可以唱歌':draw?'两边都差最后一脚':'回到主场也没能赢',sc,`${coach?g.staff?`全场调整 ${m.subs} 人，使用 ${m.windows} 窗。`:'最后一窗用在了「'+m.actions[1].title+'」。':''}六天三场结束。明早八点，教练组和球员代表在录像室碰面。`];
    case 'P13':return [won?'带着三分回家':draw?'从纽卡带回一分':'回程的大巴很安静',sc,`${g.notes[1].name}之后，周末负荷为${load}。${badge}`];
    case 'P14':return [coach?(g.promise>=30?'那张纸条可以收起来了':'新人还在等那半小时'):'三天后，欧冠的灯要亮了',sc,badge+(coach?(g.promise>=30?'接下来两场多一条接应线路。':'接下来两场接应会变少。'):'')];
    case 'U06':return ['最后一张欧洲成绩单',sc,`${obs?'你完成了第二次场外观察，周末重新回到联赛。':''}两场欧冠${games(g).filter(f=>SEASON[f.id].comp==='欧冠'&&points(scoreOf(f))===3).length}胜。明天只练一种角球。`];
    case 'P15':{
      const shut=games(g).filter(f=>scoreOf(f)[1]===0).length;
      const eligible=games(g).filter(f=>!obs||SEASON[f.id].comp==='英超').flatMap(f=>f.actions);
      const hit=eligible.filter(a=>a.success).length;
      const title=coach?(g.promise<30?'更衣室里的欠条':shut>=2?'先把门关好':'还坐在这儿'):obs?(hit>=7?'说明书找到了':'球衣刚好合身'):(hit>=10?'更衣室的另一把钥匙':'下次还叫我');
      return [t.earned>=6?'七场接管 · 达标':'七场接管 · 待复审',`五轮英超拿到 ${t.earned} 分，目标 6 分。联赛累计 ${t.pts} 分，净胜球 ${signed(t.gd)}，较同期积分变化 ${signed(t.delta)}。两场欧冠单列。`,`个人结局「${title}」　${badge}七场共 ${shut} 次零封。`];
    }
  }
}

function liveCard(g,m,card){
  const phase=m.actions.length, [u,v]=scoreOf(m);
  const coach=g.role==='coach',rookie=g.role==='rookie';
  if(m.id==='P14'&&!phase){
    const state=u>v?'领先了，现在换吗？':u===v?'还没分胜负，谁破局？':'还落后，先换谁？';
    if(coach)return {...card,title:state,body:(g.promise<30?'还欠新人 30 分钟。现在不上，这笔账就要逾期。':'新人上轮已经踢够半小时，今天可以让他再来一次。')+'再过三天就要踢莱比锡，主力组织者正弯着腰喘气。'};
    return {...card,body:(u>v?'领先时不能让他们轻易打反击。':u===v?'双方都在等对面先露出空当。':'扳平还差一脚，先把球抢回来。')+card.body};
  }
  if(m.id==='U06'&&!phase&&coach)return {...card,body:(g.promise>=30?'轮换兑现，年轻人主动陪主力练了出球。':'新人没等到上场机会，今天的合练少了一组搭档。')+'一位联赛能用的中场没进欧冠名单，谁来接中卫的球？'};
  if(m.id==='P12'&&!phase&&rookie)return {...card,body:g.done[1].actions[0].index?'你在里斯本画过长球落点。提前退到后点能限制抢点，但谁来接解围球？':'在里斯本，你记下了对方右脚出球的角度。现在能预判弧顶落点，但后门柱也缺人。'};
  if(m.id==='P15'&&phase){
    const earned=table(g).earned,projected=earned+points([u,v]);
    const state=u>v?'领先，没人愿意再送出一次反击。':u===v?'比分还平着，门将正往前点挪。':'还在追分，禁区里已经挤满人。';
    return {...card,body:`${state}按当前比分，五轮拿 ${projected} 分。${['后点的人在等你的手势。','队友正等你开球。','你得先挑一条跑动路线。'][teamIndex(g.role)]}`};
  }
  return card;
}
function standLine(g){
  const m=g.current,[u,v]=scoreOf(m),s=SEASON[m.id];
  const onFrame=m.shots.filter(x=>x.side===1&&onTarget(x)).length;
  if(v===0&&g.done.length>=5&&g.done.slice(-5).every(prev=>scoreOf(prev)[1]>0))
    return '成就 · 终于零封了　“终场哨响了？那右边的零可以带回家了？”';
  if(!onFrame)return '数据台　“门将球衣可以折好放回去。草渍都在后腰身上。”';
  if(m.id==='P14'&&g.role==='coach')return g.promise>=30?`更衣室　“半小时写在纸上，${g.promise} 分钟踢在场上。下次我还信你。”`:'更衣室　“下次谈上场时间，能写上具体是哪一天吗？”';
  if(m.actions.some(a=>a.before[0]<a.before[1])&&u>v)return '看台　“刚才提前走的人，快看一眼手机！”';
  if(v===0)return `门将手记　“${onFrame} 次射正都挡住了，今天这副手套先别洗。”`;
  if(!s.home&&u===v+1)return '远征看台　“回去的路还有几个小时？这首歌够我们唱到底。”';
  if(g.role==='rookie'&&s.comp==='欧冠')return '看台笔记　“这次我坐在玻璃后面。下次，我想自己去追那个球。”';
  if(m.actions[1].before[0]>m.actions[1].before[1]&&u<=v)return '看台　“我们已经在算三分了。最后十几分钟，能再看一遍吗？”';
  if(m.id==='P11')return '客队通道　“先把钉鞋收好，去里斯本的箱子就在门口。”';
  return '';
}
