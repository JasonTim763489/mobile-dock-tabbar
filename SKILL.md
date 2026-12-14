---
name: mobile-dock-tabbar
description: 为移动端 H5 页面接入零依赖的底部浮动玻璃胶囊 Dock 导航栏（滑动药丸指示器、角标、键盘弹出自动隐藏、深色模式）。当需要给手机网页/混合应用添加或改造底部 TabBar、底部导航栏、Dock 栏时使用本 skill。
agent_created: true
---

# 手机端 Dock 栏（Mobile Dock TabBar）

## 用途

提供一套零依赖的移动端底部导航组件：浮动玻璃胶囊、弹性滑动药丸指示器、选中态同步、数字角标、键盘弹出自动隐藏、深色模式适配。适用于原生 H5、WebView 或无框架的移动页面。

## 何时使用

- 用户要求添加/改造「底部导航」「TabBar」「Dock 栏」「底部标签栏」且目标为手机端页面。
- 页面需要 3–6 个底部入口，并要求毛玻璃质感和跟随选中项滑动的指示器。
- 从既有「原料货架系统」风格页面抽取/复用相同导航组件。

## 使用流程

1. 从 `assets/dock-tabbar/` 复制 `dock-tabbar.css` 与 `dock-tabbar.js` 到目标项目（保留原文件名即可）。
2. 在页面 `<head>` 引入 CSS，给 `<body>` 加 `class="dock-on"`（自动留出底部空间），在 `</body>` 前引入 JS。
3. 调用 `DockBar.init({...})` 注入导航。完整可运行示例见 `assets/dock-tabbar/index.html`。
4. 在路由切换处调用 `DockBar.setActive(id)`；在二级页调用 `DockBar.setHidden(true)`；数据到达时调用 `DockBar.setBadge(id, n)`。
5. 若调整了 tab 数量、宽度或容器尺寸，需再次调用 `DockBar.setActive(当前id)` 以重算药丸像素位置。

## 最小接入代码

```html
<link rel="stylesheet" href="dock-tabbar.css">
<body class="dock-on">
  ...页面内容...
<script src="dock-tabbar.js"></script>
<script>
DockBar.init({
  active: 'shelf',
  tabs: [
    { id: 'shelf', label: '货架', icon: 'package' },
    { id: 'me',    label: '我的', icon: 'person' }
  ],
  onSelect: function (id) { /* 路由逻辑 */ }
});
</script>
</body>
```

- 内置图标名：`package` `flask` `bot` `clipboardCheck` `person` `home` `search` `gear`。
- 自定义 SVG：tab 传 `svg:'<path d="…"/>'`，视口为 24×24。
- 组件会为任意 tab 数量自动设置 `--dock-count`，不要手工写死 `/4` 之类的宽度。

## API

| 方法 | 作用 |
|---|---|
| `init(opts)` | 注入并初始化；重复调用安全。`opts`: `tabs` `active` `onSelect` `badges` |
| `setActive(id)` | 切换选中态并移动药丸 |
| `getActive()` | 获取当前选中 id |
| `setBadge(id, n)` | 设置角标数字；`0`/`null` 清除，超过 99 显示 `99+` |
| `setHidden(bool)` | 整条隐藏/恢复（二级页用），同步内容区留白 |
| `setKeyboardHidden(bool)` | 键盘弹出隐藏；组件已监听 `visualViewport` 自动调用 |
| `destroy()` | 移除组件并清理 body 类 |
| `icon(name, size)` | 生成内置图标 SVG 字符串 |

## 主题与显示规则

- 覆盖 `.dock-tabbar` 上的 CSS 变量即可换肤：`--dock-accent` `--dock-accent-bg` `--dock-text` `--dock-surface` `--dock-danger` `--dock-h` `--dock-icon` `--dock-gap` 等。
- 深色模式通过 `[data-theme="dark"]` 选择器自动生效。
- 默认仅在 `max-width:768px` 显示；需全平台显示时删除 CSS 第 8 节的 `.dock-tabbar{display:none}` 规则。
- 药丸使用 `color-mix()` 绘制内描边，需现代浏览器（iOS 16.4+/Chrome 111+）；旧环境可降级为纯色。

## 已修正的历史缺陷（勿回退）

1. 药丸宽度原写死 `/4`，5 个 tab 时偏宽 → 改为按 `--dock-count` 计算。
2. 位移原 `calc(i * (100% + gap))` 属非法混合类型，transform 被丢弃 → 改为 JS 计算像素写入 `--dock-x`。

## 资源

- `assets/dock-tabbar/dock-tabbar.css` — 全部样式、主题变量、暗色与响应式规则。
- `assets/dock-tabbar/dock-tabbar.js` — 注入、事件委托、状态同步、角标、键盘隐藏。
- `assets/dock-tabbar/index.html` — 可直接打开的接入示例（5 个 tab）。
