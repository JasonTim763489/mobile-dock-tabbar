# mobile-dock-tabbar

手机端底部 Dock 导航栏组件，打包为 WorkBuddy Skill。零依赖，纯 CSS + 少量原生 JS。

## 特性

- 浮动玻璃胶囊 + 毛玻璃背景
- 弹性滑动药丸指示器，支持任意 tab 数量
- 选中态、数字角标、点击反馈
- `visualViewport` 检测键盘弹出并自动隐藏
- 深色模式与 iOS 安全区适配
- 默认仅在 ≤768px 手机宽度显示

## 安装为 Skill

将本目录放到 `~/.workbuddy/skills/mobile-dock-tabbar/`，重启 WorkBuddy 后即可通过「添加底部导航 / Dock 栏」类需求自动触发。

## 文件结构

```
mobile-dock-tabbar/
├── SKILL.md                       # Skill 指令
├── README.md
└── assets/dock-tabbar/
    ├── dock-tabbar.css            # 样式与主题变量
    ├── dock-tabbar.js             # 注入与状态同步
    └── index.html                 # 用法示例
```

## 快速使用

```html
<link rel="stylesheet" href="dock-tabbar.css">
<body class="dock-on">
<script src="dock-tabbar.js"></script>
<script>
DockBar.init({
  active: 'shelf',
  tabs: [{ id: 'shelf', label: '货架', icon: 'package' }],
  onSelect: function (id) {}
});
</script>
</body>
```

API：`init` / `setActive` / `getActive` / `setBadge` / `setHidden` / `setKeyboardHidden` / `destroy` / `icon`。

详细接入说明见 `SKILL.md`，可运行示例见 `assets/dock-tabbar/index.html`。
