# CANNBot Design Lab

围绕 CANNBot 多 Agent 终端工作台，整理任务发起、并行会话管理与键盘操作的体验设计。

[浏览全部内容 · GitHub Pages](https://wangnaiyu.github.io/cannbot-design-lab/)

## 设计方案

<!-- README 封面仅用于 Demo；设计报告保留文字入口。 -->

[CANNBot CLI 设计模式](https://wangnaiyu.github.io/cannbot-design-lab/design/cannbot-cli-patterns/) 从一个问题出发：在同一个终端里运行多个编码 Agent 时，开发者如何发起任务、发现需要处理的会话，再回到工作现场？设计稿用 9 个模式说明指令台、会话分组、注意力召回、焦点导航与终端视觉语言，并附上终端界面示例。

## 本地预览与维护

直接用浏览器打开 [首页](index.html) 或 [CLI 设计模式原稿](design/cannbot-cli-patterns/cannbot-cli-patterns.html)。本地预览使用 HTML 文件名，发布后的卡片使用 Pages 目录地址。

卡片信息只在 [目录](_catalog.json) 中编辑。在线首页直接读取目录文件。新增页面、修改目录或共享资源后，在本仓库运行 `python3 tools/sync_catalog.py`，刷新离线目录和资源版本。发布前运行 `python3 tools/sync_catalog.py --check` 核对各页引用。Pages 打包前也会检查目录、主题按钮和资源版本。

## 全站主题规范

首页和所有内容页共用一项主题偏好。新页面也遵循以下约定。

1. 在根元素设置 `data-theme="light"`。在 `head` 中引入 [主题样式](_shared/theme.css) 和 [主题脚本](_shared/theme.js)，在首屏绘制前恢复用户选择。顶部导航提供 `<button id="themeToggle" type="button" aria-label="切换主题"></button>`。图标和可访问名称由共享脚本设置。
2. 首次访问默认浅色。用户在任意页面切换后，同源页面共用 `cannbot-design-lab:theme`。刷新、前进、后退和已打开的其他标签页都应保持一致。浏览器禁用存储时仍允许在当前页切换。
3. 导航选中、交互焦点和阅读标注使用 `--accent`，浅色为 `#5b34e0`，深色为 `#a891ff`。搭配 `--accent-soft`、`--accent-line` 和 `--on-accent`。背景、文字、边框也引用共享变量。产品示意图保留原有的焦点色和状态语义。
4. 发布前从首页和内容页分别切换一次，核对另一个标签页、返回导航、窄屏入口、表格和弹窗。独立导出时嵌入同一份主题资源，确保断网可切换。独立文件与线上站点的偏好受浏览器存储范围限制。

## 反馈

欢迎通过 [Issues](https://github.com/wangnaiyu/cannbot-design-lab/issues) 反馈问题。请附上页面地址和对应的模式名称。
