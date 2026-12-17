// 各场按身份、决策顺序索引。第二问与第一问的选项、即时比分无关。
// gain 和 risk 是预判，note 只记录已经执行的动作。进球和丢球由引擎另算。
const CARDS = {
  C03: {
    coach: [
      {
        title: '半场就动中场吗？',
        body: '布莱顿刚追回一球。两次传中都被顶出了禁区，可落下来的球又到了他们脚下。',
        options: [
          { title: '换一人抢第二点', gain: '多一人迎着解围球上抢', risk: '反击少了前场接应点',
            zone: 'edge', style: 'control', note: '半场撤下一名前锋，换上中场守弧顶。' },
          { title: '只放一侧边卫上去', gain: '前场保留两个冲刺点', risk: '弧顶仍得靠后腰一个人',
            zone: 'wide', style: 'attack', note: '右后卫前插，左后卫收进中路。' }
        ]
      },
      {
        title: '后点那个人，谁去接？',
        body: '对手右边锋踩住球，左边卫已经从远端跑进禁区。咱们的左中卫还在盯中锋。',
        options: [
          { title: '让远侧边锋跟到底', gain: '后点有人陪他起跳', risk: '断球后很难立刻打远端',
            zone: 'far', style: 'cover', note: '远侧边锋一路跟到后门柱。' },
          { title: '逼传中人用逆足', gain: '抢在他起脚前封住惯用脚', risk: '被晃开就得少防多',
            zone: 'press', style: 'attack', note: '近侧两人一起压向传中脚。' }
        ]
      },
    ],
    player: [
      {
        title: '莱西，跟他跑到底吗？',
        body: '上半场你已经进了一球。现在对方边卫又从外线冲过你身边，队友正指着底线。',
        options: [
          { title: '追到底线', gain: '帮边卫拆掉二打一', risk: '反击得从自家禁区起跑',
            zone: 'guard', style: 'cover', note: '你跟着套上的边卫退到底线。' },
          { title: '喊交接，留在边线', gain: '断球就能冲他身后', risk: '队友要同时盯人和盯球',
            zone: 'wide', style: 'attack', note: '你喊了一声交接，侧身准备往前跑。' }
        ]
      },
      {
        title: '第一脚往哪儿带？',
        body: '球弹到你脚下，身后的边卫伸腿来抢。中场队友迎上来，边线上也有半步空当。',
        options: [
          { title: '顺着边线趟过去', gain: '过掉他就能带球进前场', risk: '球一出边线就丢球权',
            zone: 'wide', style: 'attack', note: '你用外脚背把球推向边线。' },
          { title: '回给中场再接', gain: '给队友一个回传角度', risk: '对手有时间回到禁区',
            zone: 'edge', style: 'control', note: '你敲给中场，往禁区外侧移动。' }
        ]
      },
    ],
    rookie: [
      {
        title: '上场先领哪份差事？',
        body: '教练让你下半场上去踢边锋。对手边卫压得很高，刚才那次传中他都跑到了后点。',
        options: [
          { title: '盯住后点那个人', gain: '有人看住远端包抄', risk: '断球后离对方球门远',
            zone: 'far', style: 'cover', note: '你在中场休息时替补上阵，认领后点。' },
          { title: '贴住边线等反击', gain: '对手前插就能打他身后', risk: '队友得单独守住这一侧',
            zone: 'wide', style: 'attack', note: '你在中场休息时替补上阵，拉到边线。' }
        ]
      },
      {
        title: '队友抬头了，往哪跑？',
        body: '右路队友横着带了一步，已经抬头看你。中锋把中卫往前点带，弧顶也空了。',
        options: [
          { title: '斜插两名中卫之间', gain: '近门抢到落点就能起脚', risk: '传球稍慢就会越位',
            zone: 'box', style: 'attack', note: '你压着最后一名中卫的肩线往里切。' },
          { title: '停在弧顶等倒三角', gain: '能接回做也能抢解围球', risk: '防守人正从身后追来',
            zone: 'edge', style: 'control', note: '你在禁区线外刹住脚，示意往回给。' }
        ]
      },
    ],
  },
  P10: {
    coach: [
      {
        title: '中卫上去还回不回？',
        body: '维拉领先两球。前场右侧任意球，第四官员刚举起补时牌，维拉留了一个快马在中圈。',
        options: [
          { title: '留中卫在门前', gain: '下一次传中还有高点', risk: '丢球后只剩一人单防',
            zone: 'box', style: 'attack', note: '中卫压到小禁区前，开完球也先不撤。' },
          { title: '留两人回追', gain: '能夹住对手的反击点', risk: '禁区内少一名争顶手',
            zone: 'guard', style: 'cover', note: '两人拖后防长传，后腰守第二落点。' }
        ]
      },
      {
        title: '再有一次传中，打哪？',
        body: '边线球在手。维拉中卫紧贴着中锋，门将朝近门柱挪了一步，禁区外有人要球。',
        options: [
          { title: '起高球越过门将', gain: '让远端球员从身后杀出', risk: '球飞过头就很难救回',
            zone: 'far', style: 'attack', note: '边线球开出，边锋瞄准后点起脚。' },
          { title: '传到弧顶做配合', gain: '避开禁区里的人堆', risk: '维拉后腰正迎面扑来',
            zone: 'edge', style: 'control', note: '边线球交到禁区外，两人靠近接应。' }
        ]
      },
    ],
    player: [
      {
        title: '背着中卫，转得过来吗？',
        body: '右侧任意球快发到你脚下。中卫已经贴住你的后背，身前有队友迎上来伸手要球。',
        options: [
          { title: '靠住他转身打', gain: '不用等下一脚传球', risk: '贴身干扰下很难打正',
            zone: 'box', style: 'attack', note: '你用肩扛住中卫，往球门方向转身。' },
          { title: '回做再反跑', gain: '拉开半步给队友直塞', risk: '队友一被逼抢就传不回',
            zone: 'edge', style: 'control', note: '你把球做回弧顶，转身向中卫身后跑。' }
        ]
      },
      {
        title: '门将要开了，追吗？',
        body: '维拉门将摆好球，两名中卫分到禁区两侧。你看了一眼身后，最近的队友还隔着十几米。',
        options: [
          { title: '冲向门将封短传', gain: '逼他仓促起脚', risk: '身后没人跟上来抢球',
            zone: 'press', style: 'attack', note: '你绕过近侧中卫，加速扑向门将。' },
          { title: '退两步挡住后腰', gain: '防住中路一脚打穿', risk: '门将可以慢慢挑落点',
            zone: 'guard', style: 'cover', note: '你收住脚步，站进门将与后腰之间。' }
        ]
      },
    ],
    rookie: [
      {
        title: '第一趟冲刺跑给谁？',
        body: '你刚替补上来，右脚还没碰过球。队友准备开任意球，维拉的高个子只盯着中锋。',
        options: [
          { title: '绕到后点包抄', gain: '能从防守人背后起跳', risk: '离传球人最远，容易跑空',
            zone: 'far', style: 'attack', note: '你贴着防线外侧绕向后门柱。' },
          { title: '守弧顶抢落点', gain: '解围不远就能再组织', risk: '第一脚传中轮不到你',
            zone: 'edge', style: 'control', note: '你退出人堆，在弧顶等解围球。' }
        ]
      },
      {
        title: '对手停大了，扑不扑？',
        body: '维拉边卫把球停出半米，中路有人接应。替补席在喊你，身边的队友还在往回跑。',
        options: [
          { title: '上去抢第一脚', gain: '抢下来就能直面禁区', risk: '被过就没人挡他往前带',
            zone: 'press', style: 'attack', note: '你从外向内加速，伸脚去够球。' },
          { title: '先堵向前传球线', gain: '把接应人隔在身后', risk: '对手能沿边线消耗时间',
            zone: 'guard', style: 'cover', note: '你斜退两步，卡在对手和接应人之间。' }
        ]
      },
    ],
  },
  P13: {
    coach: [
      {
        title: '说好的半小时，现在给吗？',
        body: '两场里给新人三十分钟。教练组还记着这句承诺。纽卡刚把防线推到中圈，年轻人已经热好身。',
        options: [
          { title: '现在换新人上场', gain: '生力军直冲防线身后', risk: '第一次接球就会被围抢',
            zone: 'press', style: 'attack', note: '第六十分钟，新人上场领走前压任务。' },
          { title: '约好下一场再上', gain: '熟悉的中场组合继续护球', risk: '兑现只剩考文垂这一场',
            zone: 'guard', style: 'cover', note: '你和新人约好下场再上，中场暂时回收。' }
        ]
      },
      {
        title: '纽卡压到边线，怎么出球？',
        body: '右后卫接球时，纽卡两人一起压上。近侧中场被人贴住，远侧边锋身前却空出一大片草地。',
        options: [
          { title: '直接斜传找远侧', gain: '一次转移甩开两人', risk: '长传被断，中场来不及回',
            zone: 'far', style: 'attack', note: '右后卫抬头，找另一边的边锋。' },
          { title: '让后腰回撤接应', gain: '短传多一个出口', risk: '慢半拍就会被三人包围',
            zone: 'edge', style: 'control', note: '后腰迎向皮球，另一名中场往前接应。' }
        ]
      },
    ],
    player: [
      {
        title: '队长，谁来接这第一脚？',
        body: '纽卡前锋一左一右堵住中卫，身后的后腰盯着你。你只要再往回跑两步，他也会跟出来。',
        options: [
          { title: '回到后腰身边', gain: '中卫能多一个短传点', risk: '你得背对球门扛住逼抢',
            zone: 'guard', style: 'control', note: '你举手要球，回到后腰身边。' },
          { title: '带着人往禁区跑', gain: '把中场通道留给队友', risk: '中卫只能自己带球上来',
            zone: 'box', style: 'attack', note: '你指了指中路，自己带着人往前跑。' }
        ]
      },
      {
        title: '扔界外球前喊一句什么？',
        body: '纽卡准备在中线掷界外球。你看到对手中锋正往边路靠，后腰则从你身后悄悄往前走。',
        options: [
          { title: '我去盯后腰', gain: '不给中路接第二脚', risk: '边线只能让队友单防',
            zone: 'guard', style: 'cover', note: '你回头找到后腰，跟着他往回走。' },
          { title: '过来一起夹他', gain: '能把中锋逼向边线', risk: '身后的后腰就没人看了',
            zone: 'press', style: 'attack', note: '你喊边卫靠过来，迎着中锋跑。' }
        ]
      },
    ],
    rookie: [
      {
        title: '今天拿什么争位置？',
        body: '教练在场边比了两个手势。纽卡右后卫套上后很少回头，中路队友接球时又总缺个帮手。',
        options: [
          { title: '专管中路接应', gain: '教练能看到每次接应', risk: '得在两人夹缝里拿球',
            zone: 'edge', style: 'control', note: '你指向中路，接下禁区外的串联任务。' },
          { title: '去补边路缺口', gain: '能帮队友盯住套边', risk: '少了在中路表现的机会',
            zone: 'wide', style: 'cover', note: '你向边线靠，跟住前插的边卫。' }
        ]
      },
      {
        title: '这一脚，要不要冒险？',
        body: '队长把球塞到你脚下。背后的脚步声越来越近，边锋正冲向底线，中锋也启动了。',
        options: [
          { title: '不停球直塞中锋', gain: '抢在中卫转身前送球', risk: '没看清中卫伸出的腿',
            zone: 'box', style: 'attack', note: '你迎球一推，瞄准中卫之间的缝。' },
          { title: '顺给边锋再跟上', gain: '给边锋留一条回传线', risk: '跟得太紧会一起被夹住',
            zone: 'wide', style: 'control', note: '你横拨给边锋，绕到他身后接应。' }
        ]
      },
    ],
  },
  P14: {
    coach: [
      {
        title: '周中还有欧冠，换人吗？',
        body: '考文垂开始从中场往前扑，主力组织者刚弯腰喘了口气。三天后，莱比锡就要到老特拉福德。',
        options: [
          { title: '换新人踢半小时', gain: '让主力歇一歇，前场还有速度', risk: '中路少了一脚调度',
            zone: 'wide', style: 'attack', note: '新人替下组织者，贴近边路准备提速。' },
          { title: '保留主力控住中路', gain: '还能把球稳稳地传起来', risk: '周中主力的腿更沉',
            zone: 'edge', style: 'control', note: '主力继续串联，两名中场靠近他。' }
        ]
      },
      {
        title: '丢球后先抢还是先退？',
        body: '考文垂门将接球就往外扔。近侧边锋靠着边线等，另一名前锋贴在两名中卫的缝里。',
        options: [
          { title: '扑向接球的边锋', gain: '把反击堵在起点', risk: '他一脚做球就能越过逼抢',
            zone: 'press', style: 'attack', note: '前场两人扑向边线，封住转身方向。' },
          { title: '后腰先退回去', gain: '中卫身前多一层保护', risk: '让对手带球越过半场',
            zone: 'guard', style: 'cover', note: '后腰退回中路，卡住直传前锋的线。' }
        ]
      },
    ],
    player: [
      {
        title: '队长，第一脚拦在哪？',
        body: '考文垂中场每次断球都先找左脚。他又转过身来，你身后的队友刚从禁区往外跑。',
        options: [
          { title: '上去封住左脚', gain: '他只能仓促换脚', risk: '他一扣球你身后就空了',
            zone: 'press', style: 'attack', note: '你侧身上抢，先封他最顺的那只脚。' },
          { title: '退到中卫身前', gain: '能切断他给前锋的直传', risk: '他可以抬头找边路',
            zone: 'guard', style: 'cover', note: '你转身退到中路，对着球慢慢后撤。' }
        ]
      },
      {
        title: '还要再冲一趟吗？',
        body: '边锋带球向前，中锋牵走了近侧中卫。你刚从后场跑上来，远端门柱旁边还没人。',
        options: [
          { title: '冲进远端空当', gain: '给传中多一个选择', risk: '回防时可能跟不上趟',
            zone: 'far', style: 'attack', note: '你从后排加速，斜着跑向后门柱。' },
          { title: '在禁区外等回传', gain: '能再分一次球', risk: '对方后腰正贴着你跑',
            zone: 'edge', style: 'control', note: '你停在弧顶，朝边锋张开双手。' }
        ]
      },
    ],
    rookie: [
      {
        title: '最后半小时怎么分配体力？',
        body: '你看见场边助教做了个慢下来的手势。考文垂中场正跟着你跑，边路一趟就能把他带走。',
        options: [
          { title: '回收帮后腰分担', gain: '节省体力，保护中路', risk: '少一次带走盯人的机会',
            zone: 'guard', style: 'cover', note: '你降低跑动频率，回到后腰身旁。' },
          { title: '多跑几趟拉开宽度', gain: '把盯人者带离中路', risk: '末段冲刺可能跟不上',
            zone: 'wide', style: 'attack', note: '你向边线加速，招呼队友往中路走。' }
        ]
      },
      {
        title: '球弹回来，谁来处理？',
        body: '对方把传中顶出禁区。球正往你和队长之间落，考文垂的后腰从斜侧冲上来。',
        options: [
          { title: '迎上去做给队长', gain: '队长可以正面接球', risk: '抢慢一步就会被断',
            zone: 'edge', style: 'control', note: '你迎着落点跑，准备一脚做给队长。' },
          { title: '让队长接，自己拖后', gain: '留人在后防对手反击', risk: '队长必须独自扛住冲撞',
            zone: 'guard', style: 'cover', note: '你喊队长接球，自己退到他身后。' }
        ]
      },
    ],
  },
  U06: {
    coach: [
      {
        title: '欧战少一人，谁来补位？',
        body: '联赛能用的中场今天不在欧冠名单里。莱比锡压住两条短传线，中卫拿球时没人回来接。',
        options: [
          { title: '让一人顶上接应', gain: '其他人还能照常前插', risk: '接应人得独自面对夹击',
            zone: 'edge', style: 'control', note: '一名中场回身接应，队友保持前插。' },
          { title: '两名中场一起回撤', gain: '丢球也有人帮中卫堵漏', risk: '前面少了一条前插线路',
            zone: 'guard', style: 'cover', note: '两名中场分到中卫身前，一左一右。' }
        ]
      },
      {
        title: '越过第一道逼抢，找谁？',
        body: '莱比锡的边后卫跟人跟到中线。门将手里有球，远侧的边锋和近侧的中场都在招手。',
        options: [
          { title: '长传打边卫身后', gain: '越过逼抢直奔底线', risk: '第一点丢了就很难再抢',
            zone: 'far', style: 'attack', note: '门将后退两步，瞄准远侧边卫身后。' },
          { title: '短传把人引过来', gain: '远侧可以多一点准备时间', risk: '中场拿球就得背身受压',
            zone: 'wide', style: 'control', note: '门将把球滚向近侧，中场拉边接应。' }
        ]
      },
    ],
    player: [
      {
        title: '球到中卫脚下，你在哪？',
        body: '莱比锡两名前锋夹住后腰。中卫把球从左脚倒到右脚，你身后那名中场一直盯着你。',
        options: [
          { title: '下去帮他出球', gain: '多一条短传线', risk: '前场少了你送最后一传',
            zone: 'guard', style: 'control', note: '你转身回撤，伸手向中卫要球。' },
          { title: '留在两条线之间', gain: '接到球就能转身找前锋', risk: '中卫得自己突破第一关',
            zone: 'box', style: 'attack', note: '你留在对手中场身后，侧身看向球门。' }
        ]
      },
      {
        title: '谁来接住边卫身后？',
        body: '自家右后卫跑上去了，莱比锡的左边锋却没有跟回来。你离球很近，也看得见他。',
        options: [
          { title: '退去挡住左边锋', gain: '截断对方第一脚反击', risk: '前场少一个接应点',
            zone: 'guard', style: 'cover', note: '你后退几步，横在球和边锋之间。' },
          { title: '压上去就地抢', gain: '丢球也能立刻反抢', risk: '第一脚被绕开就得追',
            zone: 'press', style: 'attack', note: '你向持球的队友靠拢，准备反抢。' }
        ]
      },
    ],
    rookie: [
      {
        title: '看台上看见的，先报哪条？',
        body: '你没进欧冠名单，只能从看台递话。莱比锡前锋一压上，远端边卫和中路后腰就会分开。',
        options: [
          { title: '提醒队友打远端', gain: '边卫身后有空地', risk: '长传容易被门将收走',
            zone: 'far', style: 'attack', note: '你托助教提醒队友留意远端身后。' },
          { title: '提醒后腰往回接', gain: '能在中路多留一个人', risk: '前场会少一人接球',
            zone: 'guard', style: 'cover', note: '你把中卫身前的空当圈给助教看。' }
        ]
      },
      {
        title: '还来得及递一张纸条',
        body: '莱比锡开门球时，右中卫每次都先看后腰。后腰一转身，左边锋就开始沿边线跑。',
        options: [
          { title: '提示前锋抢第一脚', gain: '有机会把球抢在前场', risk: '扑空就会漏掉对面边锋',
            zone: 'press', style: 'attack', note: '你把右中卫看向后腰的时机写给助教。' },
          { title: '提醒中场卡接球线', gain: '能争后腰脚下的球', risk: '中场一收，边路就宽了',
            zone: 'edge', style: 'control', note: '你画出后腰接球的路线，交给助教。' }
        ]
      },
    ],
  },
  P15: {
    coach: [
      {
        title: '水晶宫让出了哪一边？',
        body: '对方把中路挤得只剩一条窄缝，边卫却不肯跟着边锋出来。自家右后卫已经跑到中线。',
        options: [
          { title: '让右后卫套上', gain: '边路能打出二打一', risk: '右边身后空出半条走廊',
            zone: 'wide', style: 'attack', note: '右后卫从外线套上，边锋带球往里走。' },
          { title: '右后卫留守', gain: '丢球后能挡住第一脚直传', risk: '边锋只能自己想办法过人',
            zone: 'guard', style: 'cover', note: '右后卫停在中线后，边锋拉开宽度。' }
        ]
      },
      {
        title: '右侧角球，送进人堆吗？',
        body: '水晶宫两名后卫盯着前点，门将把手伸向后点。短角球的接应人已经走到边线。',
        options: [
          { title: '直接吊后点', gain: '中卫能助跑起跳', risk: '禁区人多，容易互相挡路',
            zone: 'far', style: 'attack', note: '中卫向后点加速，两人留在后场。' },
          { title: '短开再倒三角', gain: '把门前的盯人者引出来', risk: '多一次传球就多一次被抢',
            zone: 'wide', style: 'control', note: '边锋靠近角旗，中场在禁区外等回传。' }
        ]
      },
    ],
    player: [
      {
        title: '队长，往哪边转身？',
        body: '你在右侧背身拿球，水晶宫后腰顶在你身后。边锋贴着边线，前锋已经跑到中卫肩旁。',
        options: [
          { title: '回传，自己留下保护', gain: '丢球后能卡住反击路线', risk: '前锋得停下这次冲刺',
            zone: 'guard', style: 'cover', note: '你回敲给后腰，守在球的侧后方。' },
          { title: '转身就送身后', gain: '前锋不用减速等球', risk: '仓促起脚很难控制分量',
            zone: 'box', style: 'attack', note: '你踩住球转身，瞄准中卫身后。' }
        ]
      },
      {
        title: '右侧角球，你找谁？',
        body: '马奎尔朝后点指了指，禁区外的队友也在举手。水晶宫最靠前的防守人侧着身子盯你。',
        options: [
          { title: '起高球找马奎尔', gain: '给他一次迎球冲顶的机会', risk: '落点周围挤着两队的人',
            zone: 'far', style: 'attack', note: '你退后几步，右脚起球找后点。' },
          { title: '贴地送到弧顶', gain: '绕开小禁区里的争顶', risk: '要先过挡在前面的那条腿',
            zone: 'edge', style: 'control', note: '你贴地横扫，队友从弧顶迎上来。' }
        ]
      },
    ],
    rookie: [
      {
        title: '哪条线还缺一个人？',
        body: '水晶宫一丢球就全往禁区缩。队友在右边停球，等你去接，身后也传来喊你补位的声音。',
        options: [
          { title: '上去做撞墙配合', gain: '帮边锋越过第一名防守人', risk: '被断后右路就没人补位',
            zone: 'wide', style: 'control', note: '你斜着靠近边锋，伸手示意传脚下。' },
          { title: '留后盯住反击点', gain: '对手前锋接球就有人贴', risk: '边锋得独自面对两人',
            zone: 'guard', style: 'cover', note: '你留在中线附近，盯住对方前锋。' }
        ]
      },
      {
        title: '右侧角球，你也往里挤吗？',
        body: '中卫已经走进小禁区，队长在右侧角旗旁举手示意。你看见点球点和弧顶各有一块空地。',
        options: [
          { title: '守在弧顶等解围', gain: '能把第二点留在脚下', risk: '没有第一时间攻门的机会',
            zone: 'edge', style: 'control', note: '你退出禁区，侧身盯住弧顶落点。' },
          { title: '交叉跑向点球点', gain: '能替中卫带开盯人者', risk: '跑重了会挡住队友起跳',
            zone: 'box', style: 'attack', note: '你从中卫身前横穿，奔向点球点。' }
        ]
      },
    ],
  },
};
