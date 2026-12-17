# 拯救曼联｜老特拉福德生存指南

**90+3′，客场 1–2。最后一个角球，你打算怎么开？**

**[直接开始游戏](https://wengqidaifeng-code.github.io/save-man-utd/)** · [备用入口](https://red-restart-9327.coiledheron128.chatgpt.site/) · [手机二维码](game/qr.png)

试玩版 0.4 新增 **11 月 18 日七场接管**。选择「接过这支曼联」→「七场接管」。从十轮八分、净胜球 −5 开始，五场英超争取六分，两场欧冠另计。六分是本次试玩的考核目标。三次场外决定穿插在七场比赛中，合计 17 次选择。

主帅要处理换人名额与青训承诺，队长决定怎样破压，预设新援在欧冠从看台为队友提供线索。七场线有独立存档，支持跨设备进度码。还可玩水晶宫补时、布莱顿半场、维拉补时和四场救火线。手机点一次看跑位，再点一次确认。角球战报支持「发给朋友挑战」，朋友完成选择后才揭晓双方的路线。普通分享链接不含存档。

免注册，进度只保存在本机浏览器中。两个入口的存档相互独立，用右上角的手机图标和 12 位进度码可换设备或换入口。连接不稳定时可以下载仓库根目录的 `index.html`，用浏览器离线打开。

一款非官方球迷制作的手机网页足球游戏。玩家可以从主帅、现役球员或自建新援的视角，接手 2026–27 赛季前半程的关键比赛。比赛不只给比分，还要让人看懂哪一步改变了局势。

## 现有内容

- [V1.1 完整策划](docs/design-v1.1.md)
- [2026–27 赛季内容库](docs/season-content-2026-27.md)：赛历、75 张决策卡、16 条事件链及资料索引
- [初步开发路线](docs/roadmap.md)
- [补时角球](prototypes/stoppage-time.html)与[积分榜试算](prototypes/standings-sandbox.html)：下载后用浏览器打开，无需安装或联网。GitHub 文件预览不执行 HTML。

## 开发与复测

源码在 `game/src/`。运行 `node game/build.cjs` 生成根目录的单文件游戏，运行 `node game/qa/engine.test.cjs` 和 `node game/qa/seven.test.cjs` 做引擎回归。安装 Playwright Core 和 Edge 后可运行 `node game/qa/seven-browser.cjs`。使用 GitHub Pages 从 main 分支根目录发布。浏览器测试需安装 Playwright Core 和 Edge，在 game 目录运行 `node qa/transfer.test.cjs http://127.0.0.1:49273/`，测试前在仓库根目录启动对应的本地静态服务器。

封面为生成的匿名球员插画，标题由 Noto Sans SC 字形转为轮廓。[二维码组件及许可](game/THIRD_PARTY.md)。

完整赛季和自由建人仍在规划中。赛季对照采用 V1.1 资料，推演及虚构对话不代表真人发言。项目不隶属或代表曼联、英超或其他权利方；公开仓库不意味着第三方品牌、素材或数据获得再授权。
