# CANNBot Design Lab 站点维护

仓库 README 只介绍站点用途、浏览方式和反馈渠道，不列专题目录、章节大纲或逐页链接。新增专题时，统一在站点首页展示入口。

## 本地预览与维护

直接用浏览器打开 [首页](index.html) 或 [CLI 设计模式原稿](design/cannbot-cli-patterns/cannbot-cli-patterns.html)。本地预览使用 HTML 文件名，发布后的卡片使用 Pages 目录地址。

卡片信息只在 [目录](_catalog.json) 中编辑。在线首页直接读取目录文件。新增页面、修改目录或共享资源后，在本仓库运行 `python3 tools/sync_catalog.py`，刷新离线目录和资源版本。发布前运行 `python3 tools/sync_catalog.py --check` 核对各页引用。Pages 打包前也会检查目录、主题按钮和资源版本。

## 内容页顶部路径

顶部导航按「CANNBot Design Lab / 一级分类 / 二级分类」展示完整路径。名称与顺序来自 [站点目录](_catalog.json) 的 `vocabulary.intents` 和 `subs`。各级都可点击，当前文章名显示在正文。目录中没有二级分类的栏目止于一级。

| 内容 | 站点首页 | 一级分类 | 二级分类 |
| --- | --- | --- | --- |
| 认识 CANNBot、CAKE 论文导读 | [CANNBot Design Lab](index.html) | [业务研究](index.html?tab=research) | [领域学习](index.html?tab=research&sub=domain) |
| CANNBot CLI 设计模式 | [CANNBot Design Lab](index.html) | [设计方案](index.html?tab=design) | [设计报告](index.html?tab=design&sub=report) |

每页在 `.pdl-shell` 的「对象路径」组中依次写首页链接、分隔符、分类链接。一级链接只带 `tab`，二级同时带 `tab` 和 `sub`。宽度不超过 520px 时沿用《认识 CANNBot》的紧凑导航，收起分类并保留首页、相关条目、仓库和主题入口。独立离线包将站内路径转换为线上链接，保留筛选参数。

`python3 tools/sync_catalog.py --check` 会按卡片逐页检查路径文字、顺序和链接。发布前在 951 × 854 和手机竖屏核对实际显示，分别点击分类确认首页筛选。

## Deck 放映排版

以 1920 × 1080（16:9）设计。浏览器放映铺满当前可用区域，打开侧栏和调整窗口时重新排版。标题靠上、页脚靠下并避开操作条，中间按剩余高度调整图表、行距和间距，保持图形比例。避免把整页锁在居中的固定比例画框内。[《认识 CANNBot》](research/cannbot-overview/cannbot-overview.html#deck-platform)的缩略图和打印保留 16:9。修改后同时检查标准屏、较高窗口、超宽屏和手机。

## 全站主题规范

首页和所有内容页共用一项主题偏好。新页面也遵循以下约定。

1. 在根元素设置 `data-theme="light"`。在 `head` 中引入 [主题样式](_shared/theme.css) 和 [主题脚本](_shared/theme.js)，在首屏绘制前恢复用户选择。顶部导航提供 `<button id="themeToggle" type="button" aria-label="切换主题"></button>`。图标和可访问名称由共享脚本设置。
2. 首次访问默认浅色。用户在任意页面切换后，同源页面共用 `cannbot-design-lab:theme`。刷新、前进、后退和已打开的其他标签页都应保持一致。浏览器禁用存储时仍允许在当前页切换。
3. 导航选中、交互焦点和阅读标注使用 `--accent`，浅色为 `#5b34e0`，深色为 `#a891ff`。搭配 `--accent-soft`、`--accent-line` 和 `--on-accent`。背景、文字、边框也引用共享变量。产品示意图保留原有的焦点色和状态语义。
4. 发布前从首页和内容页分别切换一次，核对另一个标签页、返回导航、窄屏入口、表格和弹窗。独立导出时嵌入同一份主题资源，确保断网可切换。独立文件与线上站点的偏好受浏览器存储范围限制。
