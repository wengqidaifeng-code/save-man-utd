# 拯救曼联｜老特拉福德生存指南

**90+3′，客场 1–2。最后一个角球，你打算怎么开？**

**[直接开始游戏](https://wengqidaifeng-code.github.io/save-man-utd/)** · [备用入口](https://red-restart-9327.coiledheron128.chatgpt.site/) · [手机二维码](game/qr.png)

### 0.15 转会真人卡

258 名球员都有个人照片和六项能力值。卡面采用真人特写、分色闪边与星标，签约后加上曼联队徽和实际号码。照片保留原始人物，红色与门将绿色为游戏卡面设计，未合成加盟照。官网与维基共享资源的照片来源、作者和许可见每张卡详情。

网页版按需从本站读取照片。离线单文件内置全部照片。[查看转会卡署名和来源](game/TRANSFER_PHOTOS.md)

### 转会卡册

[浏览 258 名球员](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#signings) · [从夏窗开始签约](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#summer)

球员图鉴新增「转会卡册」，可按姓名、位置和俱乐部搜索。未签约时显示球探预览和球员照片。正式签约或租借完成后，卡面显示曼联队徽、存档实际号码和状态，门将有独立配色。签约卡记录首秀、首球、首次助攻、门将首次零封（至少踢满 60 分钟）和第十次出场。资料来自本机夏天模式存档，换档后不会混入上一局的卡片。备战页可直接展开「新援卡册」。

可在详情页选择「本机换照」，用自己有权使用的曼联球衣照片替换该球员的卡面。照片按球员保存在当前浏览器和站点的 IndexedDB 中，不通过进度码同步。切换站点、设备或清除浏览器数据后需要重新选择照片。

运行 `node game/qa/signings-browser.cjs http://127.0.0.1:8317/` 可检查两种交易、读档、首秀和照片保存。

### 0.13 我的卡灵顿

[现役球员](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#player) · [自建新援](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#rookie) · [从夏天开始](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#summer)

进入「我的比赛日」，在球员卡下方处理四件事。新档直接开放。0.12 的球员档可在备战日选择「从本场开启成长和合同」，从当天起记录，不重算过去的比赛。进度码请使用新版读取。

- **成长训练**　每场一堂个人课，和原有赛前安排分开。专项消耗 4 体能，每周同项限一次。门将和外场各有六项属性。青训、成年球员、老将分别需要 3、4、6 格，每项赛季最多提升 5 点。录像课只在本人上场且比赛前 65 分钟生效。
- **更衣室**　每场可找一位队友合练、聚餐，或找主帅复盘、争取首发和接受考核。搭档默契只在两人同时上场时影响攻防。换帅会重置主帅私人关系，终止原教练的个人考核。
- **经纪合同**　可选择青训顾问、合同专家或奖金派。选择谈判重点，比较底薪、出场奖、表现奖、顺位和到期年，可还价一次。续约按签字日计薪，首场从比赛日开始，奖金按实绩结算。金额单位为英镑，k 表示千，账本未扣税。夏天模式的周薪占用俱乐部预算，短赛程采用模拟余量。合同到期日可跨赛季，本版可玩时间仍限 2026/27 赛季。
- **我的故事**　30 名现役球员与 3 种新援出身有各自的开篇与回访。立下目标后，比赛表现会影响信任或默契。教练换人、合同签字、搭档关系和伤停也会影响后续。

训练设计参考[曼联教练回忆](https://www.manutd.com/en/news/utd-unscripted-rene-meulensteen-on-coaching-under-sir-alex-ferguson)，经纪服务费参考[PFA 球员代理指南](https://www.thepfa.com/-/media/the-pfa/agent-guidance.pdf)。私人对话、球员数值、薪酬、关系和合同均为球迷游戏推演。

运行 `node game/qa/pro.test.cjs` 可检查进度回放、成长、薪酬及个人剧情。安装 Playwright Core 和 Edge 后，可用 `node game/qa/pro-browser.cjs http://127.0.0.1:8317/` 检查页面交互。

### 0.12 我的曼联生涯

[现役球员](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#player) · [自建新援](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#rookie) · [离任结算示例](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#verdict)

主帅复审失败时，直接结算曼联任期，颁发「门禁卡失效」。查看任期战绩、离任原因和每场战报，再决定重来或换身份。旧版离任存档只还原在曼联的比赛。球员遇到换帅会留队，重新竞争首发。

从七场、四场或夏天开新档，选择 30 名现役之一，或自建 46 号新援。可选标王、青训、免签老将及八种位置。赛前可专练、争首发、轮休或谈约定。教练可能拒绝，答应后会按出场和任务兑现。欧冠报名、伤停、轮换和红牌决定你能否参与。场边提醒能积累信任，不能刷出场数据。

个人考核按本职 50%、执行 30%、配合 20% 折算。缺项按可用项目重新分配权重。少于 15 分钟或没有场上选择时不评分。训练、球员对白和评级都是游戏推演。短残局沿用固定身份。0.12 之前的旧球员档保留原玩法。

### 主帅办公室与难度

[现实级 · 七场接管](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#pressure) · [夏天开局](https://wengqidaifeng-code.github.io/save-man-utd/?v=0150#summer)

夏天、七场、四场的新档支持球迷、职业、硬核、现实级四档。默认硬核，开局锁定。老存档继续按原规则运行。新进度码需要新版读取。

| 难度 | 夏季转会预算 | 初始周薪余量 | 帅位复审 |
| --- | --- | --- | --- |
| 球迷 | £96m | £250k | 2 场拿 1 分 |
| 职业 | £82m | £210k | 2 场拿 2 分 |
| 硬核 | £68m | £160k | 2 场拿 3 分 |
| 现实级 | £54m | £110k | 2 场拿 4 分 |

以上是游戏平衡参数。客场、赛程间隔、重复阵型、伤停和报名、球员负荷、舆论及更衣室都会影响攻防。夏天长赛季还会改变伤病风险，高热度下的现实级引援可能被抬价。

比赛中心点热度栏查看风险来源、待处理事件、挂牌球员和近期记录。普通事件留有间隔。上场机会减少、失约或士气下降可能触发主动转会申请。两场争取 60 分钟挽留，或挂牌后在转会窗谈判。拒绝后可能公开求售，买家会压价。短篇没有转会窗。队委会施压时若答应轮换，系统会对照上一场核查首发。派系矛盾会核对两个组的实际出场。爆料只体现消息风险，匿名来源不指向真实球员。

夏季档从第十轮起正式考核，前十轮目标 14 分。七场目标为五轮联赛 6 分，救火目标为三轮联赛 4 分，按进度检查。高层信任低于 30 且阶段未达标，先发书面警告。接下来两场正式比赛按胜 3 平 1 负 0 复审，场次不足保留待复审。球员身份换帅后留队，主帅离任后封存曼联战绩。

事件取材于[鲁尼离队意愿](https://www.theguardian.com/football/2010/oct/20/wayne-rooney-manchester-united)、[队员与范加尔沟通](https://www.theguardian.com/football/2015/sep/11/louis-van-gaal-manchester-united)、[阿莫林回应阵容外泄](https://www.independent.co.uk/sport/football/ruben-amorim-man-utd-leak-team-b2664980.html)、[滕哈格否认更衣室不和](https://www.theguardian.com/football/2023/dec/05/erik-ten-hag-denies-reports-of-disunity-in-manchester-united-dressing-room)和[索尔斯克亚签约贝西克塔斯](https://www.bjk.com.tr/en/news/90734/signing-ceremony-for-new-besiktas-head-coach-solskjaer.html)。游戏内的转会申请、冲突、对话和职业发展均为假设情节。

### 0.10 俱乐部事务与发布会

[独立试玩 · 安菲尔德前夜](https://wengqidaifeng-code.github.io/save-man-utd/?v=0100#media) · [11 月 18 日接管](https://wengqidaifeng-code.github.io/save-man-utd/?v=0100#coach) · [完整赛季](https://wengqidaifeng-code.github.io/save-man-utd/?v=0100#summer)

独立试玩会推演一场比赛，赛前和赛后各答两问，不写入正式存档。进入正式赛程后，在比赛中心点「俱乐部事务」或「赛前发布会」，终场后点「赛后发布会」。答完第二问才确认，跳过不算承诺。球员身份以建议方式参与。

- **更衣室**　看个人性格、信任和小组支持。每场有一次私聊，约好首发、上场时间或共同出场后，赛后按实际用人对账。青训分钟按梅努、莱西、弗莱彻兄弟、阿马斯和米合计计算。原剧情中点名杰克·弗莱彻的约定仍单独核算。
- **教练组**　每场选两项专项工作，连续带课会降低效率。[夏季班底](https://www.manutd.com/en/news/manchester-united-confirm-michael-carrick-coaching-staff-2026)与[11 月团队](https://www.manutd.com/en/news/pochettino-and-staff-officially-start-work-at-man-united)按赛历切换，岗位分配为模拟。
- **经纪人**　关系由同一家虚构公司共享。新版夏天赛程中，约谈、还价、签约和个人承诺会改变续约与正式签约的周薪要求。可从球员报价页进入。参考[英足总经纪业务披露](https://www.thefa.com/news/2026/apr/01/agent-fees-and-transactions)。
- **董事会**　参考[俱乐部公布的足球业务治理安排](https://www.manutd.com/en/news/man-utd-reaches-agreement-for-sir-jim-ratcliffe-to-acquire-25-per-cent-shareholding?os=io__)设计三方投票。会前可争取一方支持。两票通过后跟踪三场成绩、工资或青训目标，按完成情况调整信任。短赛程没有转会窗，财务提案采用较低的积分目标。
- **发布会**　流程参考[曼联媒体日记](https://www.manutd.com/en/news/inside-story-mauricio-meets-the-media-first-press-conference)。记者会结合对手、比分、罚下、换人和上一轮保证追问。赛后可承诺之后两场给青训至少 30 分钟，余下不足两场时不再开放。往期回答和后续记录在「纪要」中。

媒体名称、俱乐部公告和公开身份作为现实背景。问答、标题、性格、关系、小组、代理、投票、承诺及数值均为游戏设定。未使用真实记者署名或未公开的球员私交。含新操作的进度码请在新版打开。

### 0.9 卡灵顿纪事

[首训无人机事件](https://wengqidaifeng-code.github.io/save-man-utd/?v=090#drone) · [全部九份档案](https://wengqidaifeng-code.github.io/save-man-utd/?v=090#stories) · [备用入口](https://red-restart-9327.coiledheron128.chatgpt.site/?v=090#drone)

独立试玩不改存档。选好首训方案后，比赛引擎会用同一组 32 场模拟对比半场机会质量。预期进球是游戏内估算，每次重试只改变赛前决定。

正式比赛中，在比赛中心点「卡灵顿纪事」下的「去决定」。夏天开局有九条，11 月接管有六条，四场救火有四条。比赛开始后未选的事件会归档。存档与进度码会记录已做的决定。旧引擎存档仍沿用原规则。

- 夏天带队时，可以按[曼联披露的巴莱巴伤情](https://www.manutd.com/en/news/baleba-closing-on-return-to-fitness-brighton-16-sept)安排康复。选择任一计划后，他会暂别阵容，仍能帮队友分析布莱顿。费用、天数与再伤风险均属推演。
- [首训录像外流](https://www.skysports.com/football/news/13614159/manchester-united-drone-footage-of-mauricio-pochettinos-first-training)后，拍摄者[表示已撤片并道歉](https://www.skysports.com/football/news/13614271/manchester-united-drone-operator-removes-training-footage-of-mauricio-pochettinos-first-training-session-and-apologises)。选择保留口令，客战葡体时会核对上半场有没有变阵。
- [11 月 29 日抗议](https://news.sky.com/story/police-called-to-manchester-uniteds-training-ground-after-protest-13617991)时留下的电话会影响 12 月 5 日的大巴事件。选不选直接通话，又会影响欧冠赛前发布会。其余报道可在档案内查阅。

每份档案区分报道和虚构决策。现实比分仅供对照，不覆盖本局结果。手机浏览器如仍显示旧版，请刷新。同一设备上的不同域名分别保存进度，可以使用游戏里的进度码转移。

**[夏天重来 · 四线争冠](https://wengqidaifeng-code.github.io/save-man-utd/?v=090#summer)** · [备用入口](https://red-restart-9327.coiledheron128.chatgpt.site/#summer)

选主帅，从 8 月 22 日客场挑战赫尔城开始。巴莱巴 8 月 25 日报到。11 月 12 日董事会复审，第 15 轮保留圣诞前快照，联赛在 5 月 30 日收官。若打进欧冠决赛，最后一战是 6 月 5 日。赛前可独立执教或委托助教一场。

### 转会与合同

- 258 名真实目标来自 34 家俱乐部，英超 130 人，西甲、德甲、意甲、法甲共 128 人。按中英文名、俱乐部、位置、合同末年或预算筛选。进入报告能查原始身价及周薪来源，关注后可跨窗口再谈。
- 先谈固定价格、下季分期、出场浮动，再谈周薪、签字费、年限和出场承诺。十次出场后支付浮动款，未触发的预留款在赛季结束时退回。经纪费为合同期基本工资的 3%。每五次可出场机会考核新承诺。
- 20 人开放租借谈判，可调工资分担和出场承诺，赛季结束到期。英格兰俱乐部租入最多两人，同一母队一人，在英超回避母队。参照[英超租借说明](https://www.premierleague.com/en/news/464747)。
- 在「预算与报名」按 52 周折算工资和转会费。签字后下一场注册生效。冬窗新援不参加欧冠联赛阶段，淘汰赛可补报三人，在 2 月 4 日前可手动调整。其余报名限制、体检和申诉流程简化。
- 身价采用 2026 年 12 月采集的 [FotMob](https://www.fotmob.com/teams/10260/squad/manchester-united) 资料，税前基本周薪为 2026/27 赛季公开估算，来自 [FBref / Capology](https://fbref.com/en/squads/19538871/2026-2027/wages/Manchester-United-Wage-Details) 和 [Price of Sport](https://www.priceofsport.com/about/)。部分目标按球员页的原始估值换算，和网页简写的取整精度可能不同。四名目标缺少可信的合同年份，标为未披露。曼联原阵容 30 人也更新了参考身价和工资。开局使用同一资料截面，并非 8 月历史报价或官方合同。按[欧洲央行 8 月 24 日参考汇率](https://www.ecb.europa.eu/stats/shared/pdf/eurofxref.pdf?3c39050cdd9ef03c8e680d37ab4eb3e3=#page=1)固定换算，€1 等于 £0.8555。能力、曼联原有合同年限、租借意向、出场要求、竞争买家及成交条件均为游戏推演。新援使用号码卡。

### 赛季日历

- 38 轮英超、20 队、380 场。前 15 轮沿用策划书其他队赛果，同时替换曼联和对手数据。此后按实力、主客场和本局种子模拟。积分、净胜球、进球相同则并列。
- 足总杯从[英足总第三轮签表](https://www.thefa.com/news/2026/dec/07/emirates-fa-cup-third-round-proper-2026-27-draw-made-20260712)开始，1 月 10 日客战切尔西，半决赛和决赛在温布利。联赛杯延续策划签位，打过布拉德福德后进入两回合半决赛，[3 月 21 日决赛](https://www.efl.com/competitions/carabao-cup/)。
- 欧冠使用[欧足联 144 场对阵](https://www.uefa.com/uefachampionsleague/news/02a8-2174c9e9019d-f909a77bd77a-1000--2026-27-champions-league-all-league-phase-fixtures-a/)，前六轮其他队沿用公开赛果。前八名直通十六强，9–24 名进入附加赛。参照[淘汰赛抽签规则](https://documents.uefa.com/r/Regulations-of-the-UEFA-Champions-League-2026/27/Article-19-Draw-system-knockout-phase-Online)和[赛历](https://www.uefa.com/uefachampionsleague/news/02a6-20d57cfcd03e-407c22a7f465-1000--2026-27-champions-league-teams-dates-draws-format-final/)。极端同分时以固定队序代替纪律分和协会系数。
- 三项杯赛只在晋级时追加轮次。后续签位、改期与其余赛果按本局模拟。两回合不计客场进球优势。联赛杯至八强平局直接点球，其他淘汰赛决胜时先加时 30 分钟。体能消耗计入下一场。直接红牌和两黄变红会减员，国内赛事红牌跨赛执行，欧战单算。
- 新档进度码以 L8. 开头。L7. 旧存档仍使用原先的六名虚构球员与旧赛程。要体验新版请选择重新开局。每条赛程只保留一个本地进度，重开前可复制旧进度链接备份。

赛历与规则参照[英超 380 场对阵](https://www.premierleague.com/en/news/4675097/all-380-fixtures-for-season-202627-premier-league-season)、[转会窗口](https://www.premierleague.com/en/news/4664145/when-does-summer-2026-premier-league-transfer-window-open-and-close/)、[曼联欧冠赛历](https://www.manutd.com/en/news/champions-league-dates-confirmed-2026-27)和[欧足联纪律说明](https://www.uefa.com/uefachampionsleague/news/0295-1cd661bbe9cd-ded5a1c8b04d-1000--champions-league-europa-league-conference-league-yellow/)。转会交互参考 [FM 的转会市场指南](https://www.footballmanager.com/the-dugout/transfer-market-top-tips-fm26)。游戏省略申诉、部分注册条款及特殊换人规则。

在仓库根目录运行 `node game/build.cjs --offline` 生成离线单文件 `offline.html`，再运行 `node game/qa/season.test.cjs` 检查新版赛季，运行 `node game/qa/career.test.cjs` 验证 0.7 旧档。安装 Playwright Core 和 Edge 后，可用 `node game/qa/season-browser.cjs https://wengqidaifeng-code.github.io/save-man-utd/` 检查公开版本。

**[0.6 主帅开局](https://wengqidaifeng-code.github.io/save-man-utd/#coach)** · 选择七场接管或四场救火，新开局进入比赛中心。旧进度保留旧版规则，续玩旧档不会中途更换模拟引擎。

- 六种战术会改变站位、关键搭档和攻守倾向。赛前有对手情报，录像分析提前揭示下半场的应对。周计划每周两点，双赛周共享。
- 主帅可在中场、比赛后段和剧情暂停时调整战术与人员。每次暂停只提交一次，可以同时换多人。常规五人三窗，中场不扣窗。两黄变红后不能补人，黄牌与停赛按赛事分别记录。
- 首发在比赛后积累默契和疲劳，连续高负荷可能导致下场伤停。场边快报可查看射正、进球及换人。教练复盘记录权威、凝聚、高层信任和球迷支持的变化。队长提前下场和青训 30 分钟按实踢分钟考核。
- 开局累计牌数、欧战报名、体能与伤停均为游戏假设。参照 [英超换人说明](https://www.premierleague.com/en/news/2669074)、[英超停赛说明](https://www.premierleague.com/en/news/4425344) 及 [欧冠第 63 条](https://documents.uefa.com/r/Regulations-of-the-UEFA-Champions-League-2026/27/Article-63-Yellow-and-red-cards-Online)。0.6 短赛程只模拟两黄变红及相应单场停赛，未模拟直接红牌、申诉和特殊替换。
- 短赛程 M6 进度码区分大小写，推荐扫码或复制链接。用 `node game/qa/staff.test.cjs` 检查赛程、换人、伤停和存档，安装 Playwright Core 与 Edge 后运行 `node game/qa/staff-browser.cjs https://wengqidaifeng-code.github.io/save-man-utd/` 测试手机与桌面流程。

**[0.5 球员图鉴](https://wengqidaifeng-code.github.io/save-man-utd/?v=050#cards)** · [球场影集](https://wengqidaifeng-code.github.io/save-man-utd/?v=050#gallery) · [卡灵顿大巴试玩](https://wengqidaifeng-code.github.io/save-man-utd/?v=050#bus)

新版有 30 张曼联队服球员卡、6 张高光卡和 38 张赛场资料照。卡面评分和模拟状态由游戏设定。球员六项能力按位置加权，状态等级 A 到 E 受体能、士气、近况影响。点开球员卡可看详细属性。高光和星级是展示信息。

新开四场或七场赛程，赛前可安排训练和逼抢强度，主帅可以手动或自动轮换。终场记录上场时间、评分、进球和体能消耗。旧档保留原规则。主场看台和卡灵顿事件参考 [美联社报道](https://abcnews.com/Sports/wireStory/jeers-man-united-after-4-0-rout-pochettino-138500886) 与 [卫报报道](https://www.theguardian.com/football/2026/dec/05/manchester-united-players-blocked-from-leaving-training-ground-before-coventry-game-protest)，具体反应和后续由玩家决定。

试玩版 0.4 新增 **11 月 18 日七场接管**。选择「接过这支曼联」→「七场接管」。从十轮八分、净胜球 −5 开始，五场英超争取六分，两场欧冠另计。六分是本次试玩的考核目标。三次场外决定穿插在七场比赛中，合计 17 次选择。

主帅要处理换人名额与青训承诺，队长决定怎样破压，预设新援在欧冠从看台为队友提供线索。七场线有独立存档，支持跨设备进度码。还可玩水晶宫补时、布莱顿半场、维拉补时和四场救火线。手机点一次看跑位，再点一次确认。角球战报支持「发给朋友挑战」，朋友完成选择后才揭晓双方的路线。普通分享链接不含存档。

免注册，进度只保存在本机浏览器中。两个入口的存档相互独立，用右上角的手机图标扫码或复制带进度的链接可换设备或换入口。连接不稳定时可下载仓库 ZIP，解压后用浏览器打开 `index.html`，保留同目录的 `game/assets/faces/`。

一款非官方球迷制作的手机网页足球游戏。玩家可以从主帅、现役球员或自建新援的视角，接手 2026–27 赛季前半程的关键比赛。比赛不只给比分，还要让人看懂哪一步改变了局势。

## 现有内容

- [V1.1 完整策划](docs/design-v1.1.md)
- [2026–27 赛季内容库](docs/season-content-2026-27.md)：赛历、75 张决策卡、16 条事件链及资料索引
- [初步开发路线](docs/roadmap.md)
- [补时角球](prototypes/stoppage-time.html)与[积分榜试算](prototypes/standings-sandbox.html)：下载后用浏览器打开，无需安装或联网。GitHub 文件预览不执行 HTML。

## 开发与复测

运行 `node game/qa/pressure.test.cjs` 对比四档难度。默认每档使用相同的 120 个开局、推荐阵容与固定临场选项，跳过危机干预。场均分按离职前实际踢过的全部正式比赛计算，仅用于内部平衡。另测处理危机与安排教练轮换后的现实级结果。运行 `node game/qa/pressure-browser.cjs http://127.0.0.1:8317/` 验证危机处理、挂牌出售、直接离任结算和续档。另用 `node game/qa/player-path.test.cjs` 验证球员生涯，用 `node game/qa/path-browser.cjs http://127.0.0.1:8317/` 检查身份选择、训练和续档。

运行 `node game/qa/room.test.cjs` 验证俱乐部事务和进度码。使用 `node game/qa/room-browser.cjs http://127.0.0.1:8317/` 验证发布会与多端界面。

运行 `node game/qa/chronicle.test.cjs` 检查九条事件、跨场反馈及进度码。用 `node game/qa/chronicle-browser.cjs http://127.0.0.1:8317/` 检查试玩、备战、存读档与赛后反馈。请先在仓库根目录启动相应端口的静态服务器。

源码在 `game/src/`。运行 `node game/build.cjs` 生成根目录的网页版入口，运行 `node game/qa/engine.test.cjs` 、`node game/qa/seven.test.cjs` 和 `node game/qa/squad.test.cjs` 做引擎回归。安装 Playwright Core 和 Edge 后可运行 `node game/qa/seven-browser.cjs`。使用 GitHub Pages 从 main 分支根目录发布。浏览器测试需安装 Playwright Core 和 Edge，在 game 目录运行 `node qa/transfer.test.cjs http://127.0.0.1:49273/`，测试前在仓库根目录启动对应的本地静态服务器。

封面为老特拉福德实拍，[照片及队徽来源](game/PHOTO_CREDITS.md)，标题由 Noto Sans SC 字形转为轮廓。[二维码组件及许可](game/THIRD_PARTY.md)。

自由建人仍在规划中。赛季对照采用 V1.1 资料，推演及虚构对话不代表真人发言。项目不隶属或代表曼联、英超或其他权利方；公开仓库不意味着第三方品牌、素材或数据获得再授权。
