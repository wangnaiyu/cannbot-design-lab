# CANNBot Design Lab

CANNBot Design Lab 收录昇腾智能开发的业务研究与体验设计。可以从一项工程任务了解 CANNBot 怎样组织工作，也可以通过交互示例研究开发者怎样跟进多个 Agent。

**[浏览 CANNBot Design Lab](https://wangnaiyu.github.io/cannbot-design-lab/)**

## 业务研究

### [认识 CANNBot](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/)

一个算子前 32 个数都算对了，为什么还要测第 33 个？从这次验收出发，了解 CANNBot 如何组织昇腾开发、调优和验证，再看四种使用情境、三端体验设计和公开下载记录。

- [从开发任务定位场景插件和技能](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#capability-map)
- [从封面开始放映 11 页演示](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#deck-scope)
- [演示第 5 页 · CANNBot Skills 仓库能力地图](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#deck-inside)
- [演示第 6 页 · 同一个算子为什么需要四种入口？](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#deck-people)
- [演示第 7–9 页 · IDE 插件、CLI 和 Web 工作台](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#deck-ide)
- [演示第 10 页 · 仓库数据与产品端使用数据](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#deck-usage)
- [同样是 PASS，为什么只有审查者能推进流程？](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#hccl-case)
- [阅读 IDE、CLI 和 Web 的交互设计说明](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#experience)
- [仓库版本与本地验证范围](https://wangnaiyu.github.io/cannbot-design-lab/research/cannbot-overview/#checks)

### [CAKE 论文导读](https://wangnaiyu.github.io/cannbot-design-lab/research/cake-reading-guide/)

第 19 轮已经提速，为什么还要跑第 20 轮？从 EngramGateFusion 的跨设备复验读起，对照论文、插件和开发者需要接手的决策。

- [阅读 9 章导读](https://wangnaiyu.github.io/cannbot-design-lab/research/cake-reading-guide/#workflow)
- [从封面开始放映 26 页演示](https://wangnaiyu.github.io/cannbot-design-lab/research/cake-reading-guide/#deck-scope)
- [试着选择可交付的候选版本](https://wangnaiyu.github.io/cannbot-design-lab/research/cake-reading-guide/#deck-candidates)

## 设计方案

### [CANNBot CLI 设计模式](https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/)

当一个 Agent 正在运行测试，另一个等你审批，而你还在输入下一条任务时，终端怎样提醒你，又不打断输入？

这份报告用 9 个设计模式讲解多会话协作。你可以从[领域总览与设计原则](https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#overview)开始，也可以直接选择感兴趣的问题。

| 你想了解什么 | 推荐阅读 |
| --- | --- |
| 怎样选择 Agent 和模型，发出任务后在哪里继续对话？ | [常驻指令台][p01]、[发送即下钻][p02] |
| 多个会话同时运行，怎样看出谁在等待、谁需要审批？ | [会话舱与分组列表][p03]、[字形状态语言][p04]、[注意力召回队列][p05] |
| 只用键盘时，怎样知道当前选中了什么、下一步能做什么？ | [焦点感知与键盘导航][p06]、[情境快捷键栏][p07] |
| 换用不同终端或字体后，怎样保持界面清晰、图标可辨？ | [字符码装饰体系][p08]、[图标三级降级][p09] |

点击示意图可以放大查看细节。在[会话舱][p03]里，还可以切换「分组预览」和「会话预览」，看看右侧如何从整组任务的进度切换到单个会话的输出。

## 反馈

你在同时使用多个编码 Agent 时，最容易在哪一步被打断？欢迎在 [Issues](https://github.com/wangnaiyu/cannbot-design-lab/issues) 分享使用场景或对设计方案的建议。针对具体示例，也可以附上页面链接。

[p01]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p01
[p02]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p02
[p03]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p03
[p04]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p04
[p05]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p05
[p06]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p06
[p07]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p07
[p08]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p08
[p09]: https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/#p09
