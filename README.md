# 拯救曼联｜老特拉福德生存指南

**90+3′，客场 1–2。最后一个角球，你打算怎么开？**

**[直接开始游戏](https://wengqidaifeng-code.github.io/save-man-utd/)** · [备用入口](https://red-restart-9327.coiledheron128.chatgpt.site/) · [手机二维码](game/qr.png)

**[0.6 主帅开局](https://wengqidaifeng-code.github.io/save-man-utd/#coach)** · 选择七场接管或四场救火，新开局进入比赛中心。旧进度保留旧版规则，续玩旧档不会中途更换模拟引擎。

- 六种战术会改变站位、关键搭档和攻守倾向。赛前有对手情报，录像分析提前揭示下半场的应对。周计划每周两点，双赛周共享。
- 主帅可在中场、比赛后段和剧情暂停时调整战术与人员。每次暂停只提交一次，可以同时换多人。常规五人三窗，中场不扣窗。两黄变红后不能补人，黄牌与停赛按赛事分别记录。
- 首发在比赛后积累默契和疲劳，连续高负荷可能导致下场伤停。场边快报可查看射正、进球及换人。教练复盘记录权威、凝聚、高层信任和球迷支持的变化。队长提前下场和青训 30 分钟按实踢分钟考核。
- 开局累计牌数、欧战报名、体能与伤停均为游戏假设。参照 [英超换人说明](https://www.premierleague.com/en/news/2669074)、[英超停赛说明](https://www.premierleague.com/en/news/4425344) 及 [欧冠第 63 条](https://documents.uefa.com/r/Regulations-of-the-UEFA-Champions-League-2026/27/Article-63-Yellow-and-red-cards-Online)。本篇只模拟两黄变红及相应单场停赛，未模拟直接红牌、申诉和特殊替换。
- 新版 M6 进度码区分大小写，推荐扫码或复制链接。用 `node game/qa/staff.test.cjs` 检查赛程、换人、伤停和存档，安装 Playwright Core 与 Edge 后运行 `node game/qa/staff-browser.cjs https://wengqidaifeng-code.github.io/save-man-utd/` 测试手机与桌面流程。

**[0.5 球员图鉴](https://wengqidaifeng-code.github.io/save-man-utd/?v=050#cards)** · [球场影集](https://wengqidaifeng-code.github.io/save-man-utd/?v=050#gallery) · [卡灵顿大巴试玩](https://wengqidaifeng-code.github.io/save-man-utd/?v=050#bus)

新版有 30 张曼联队服球员卡、6 张高光卡和 38 张赛场资料照。卡面评分和模拟状态由游戏设定。球员六项能力按位置加权，状态等级 A 到 E 受体能、士气、近况影响。点开球员卡可看详细属性。高光和星级是展示信息。

新开四场或七场赛程，赛前可安排训练和逼抢强度，主帅可以手动或自动轮换。终场记录上场时间、评分、进球和体能消耗。旧档保留原规则。主场看台和卡灵顿事件参考 [美联社报道](https://abcnews.com/Sports/wireStory/jeers-man-united-after-4-0-rout-pochettino-138500886) 与 [卫报报道](https://www.theguardian.com/football/2026/dec/05/manchester-united-players-blocked-from-leaving-training-ground-before-coventry-game-protest)，具体反应和后续由玩家决定。

试玩版 0.4 新增 **11 月 18 日七场接管**。选择「接过这支曼联」→「七场接管」。从十轮八分、净胜球 −5 开始，五场英超争取六分，两场欧冠另计。六分是本次试玩的考核目标。三次场外决定穿插在七场比赛中，合计 17 次选择。

主帅要处理换人名额与青训承诺，队长决定怎样破压，预设新援在欧冠从看台为队友提供线索。七场线有独立存档，支持跨设备进度码。还可玩水晶宫补时、布莱顿半场、维拉补时和四场救火线。手机点一次看跑位，再点一次确认。角球战报支持「发给朋友挑战」，朋友完成选择后才揭晓双方的路线。普通分享链接不含存档。

免注册，进度只保存在本机浏览器中。两个入口的存档相互独立，用右上角的手机图标扫码或复制带进度的链接可换设备或换入口。连接不稳定时可以下载仓库根目录的 `index.html`，用浏览器离线打开。

一款非官方球迷制作的手机网页足球游戏。玩家可以从主帅、现役球员或自建新援的视角，接手 2026–27 赛季前半程的关键比赛。比赛不只给比分，还要让人看懂哪一步改变了局势。

## 现有内容

- [V1.1 完整策划](docs/design-v1.1.md)
- [2026–27 赛季内容库](docs/season-content-2026-27.md)：赛历、75 张决策卡、16 条事件链及资料索引
- [初步开发路线](docs/roadmap.md)
- [补时角球](prototypes/stoppage-time.html)与[积分榜试算](prototypes/standings-sandbox.html)：下载后用浏览器打开，无需安装或联网。GitHub 文件预览不执行 HTML。

## 开发与复测

源码在 `game/src/`。运行 `node game/build.cjs` 生成根目录的单文件游戏，运行 `node game/qa/engine.test.cjs` 、`node game/qa/seven.test.cjs` 和 `node game/qa/squad.test.cjs` 做引擎回归。安装 Playwright Core 和 Edge 后可运行 `node game/qa/seven-browser.cjs`。使用 GitHub Pages 从 main 分支根目录发布。浏览器测试需安装 Playwright Core 和 Edge，在 game 目录运行 `node qa/transfer.test.cjs http://127.0.0.1:49273/`，测试前在仓库根目录启动对应的本地静态服务器。

封面为老特拉福德实拍，[照片及队徽来源](game/PHOTO_CREDITS.md)，标题由 Noto Sans SC 字形转为轮廓。[二维码组件及许可](game/THIRD_PARTY.md)。

完整赛季和自由建人仍在规划中。赛季对照采用 V1.1 资料，推演及虚构对话不代表真人发言。项目不隶属或代表曼联、英超或其他权利方；公开仓库不意味着第三方品牌、素材或数据获得再授权。
