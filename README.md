# CANNBot Design Lab

围绕 CANNBot 多 Agent 终端工作台，整理任务发起、并行会话管理与键盘操作的体验设计。

[浏览全部内容 · GitHub Pages](https://wangnaiyu.github.io/cannbot-design-lab/)

## 设计方案

<!-- README 封面仅用于 Demo；设计报告保留文字入口。 -->

[CANNBot CLI 设计模式](https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/) 从一个问题出发：在同一个终端里运行多个编码 Agent 时，开发者如何发起任务、发现需要处理的会话，再回到工作现场？设计稿用 9 个模式说明指令台、会话分组、注意力召回、焦点导航与终端视觉语言，并附上终端界面示例。

## 本地预览与维护

直接用浏览器打开 [首页](index.html) 或 [CLI 设计模式原稿](design/cannbot-cli-patterns/cannbot-cli-patterns.html)。本地预览使用 HTML 文件名，发布后的卡片使用 Pages 目录地址。

卡片信息只在 [目录](_catalog.json) 中编辑。修改目录或 `_shared/site.js` 后，在本仓库运行 `python3 tools/sync_catalog.py`，将离线目录和脚本版本写入首页。运行 `python3 tools/sync_catalog.py --check` 可检查是否一致。在线首页直接读取目录文件。

## 反馈

欢迎通过 [Issues](https://github.com/wangnaiyu/cannbot-design-lab/issues) 反馈问题。请附上页面地址和对应的模式名称。
