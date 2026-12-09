# dsh-workspace-enlarge

DSH Web GUI 插件：放大侧栏的工作区列表。在 **添加工作区（Ctrl+Alt+O）** 按钮右边多一个「放大工作区列表」按钮，点开后收起侧栏顶部的几块，把纵向空间让给工作区树。

![放大前后对比：放大态收起侧栏顶部几块，把空间让给工作区列表](docs/assets/before-after.png)

<sub>示意图使用占位工作区，不是任何真实用户的侧栏。</sub>

## 做什么

点击「放大工作区列表」进入**放大态**，默认隐藏这些区块：

1. 顶部导航（插件 / 市场 / 技能 / 定时任务 / 专家 / 终端 …）
2. 新会话按钮（Ctrl+Alt+N）
3. DeepSeek 标志行
4. 底部栏（回到当前对话 / 更多）
5. 输入框工具行（权限 / 专家 / PUA）
6. 输入框模型 / 发送行
7. 输入框底部状态行

放大时输入框压成**单行**：发送用 **Enter**，换行用 **Shift+Enter**。

再点一次全部恢复。开关状态刷新后保持。

## 设置

打开「设置」（Ctrl+Alt+,）→ 左侧导航「放大工作区」。七个勾选框，默认全勾（= 放大时隐藏）。取消勾选某块，放大时该块保持显示。改动即时生效。

## 实测

1264×805 视口下，工作区列表从 451px 变成 619px 高，输入卡片从 140px 缩到 66px —— 一次多看大约 12 个工作区。

## 安装

```sh
dsh plugin add dsh-workspace-enlarge
```

或者以链接方式装进 `web` profile，并把 `dsh-workspace-enlarge` 加进 `~/.dsh/profiles/web/package.json` 的 `dsh.profile.bundles`。

宿主半边热加载生效；客户端 bundle 需要刷新页面。

## 实现

- `client.js` —— 浏览器端。克隆宿主「添加工作区」按钮（用稳定的 `aria-keyshortcuts="Control+Alt+O"` 定位，不依赖会随构建变化的哈希类名），插到它右边。
- 点击切换 `html[dcu-workspace-enlarge]`；隐藏配置写成 `html[data-dcu-hide-<key>]`，CSS 依此逐项隐藏。
- 输入框锚点用稳定的 `data-*`：`[data-composer-card]`、`[data-dsh-glass-inputbar]`。
- 设置页通过 `settings.section` slot 注册，React 渲染勾选框，读写 localStorage 并即时应用。
- MutationObserver 保证侧栏重渲染后按钮与状态仍在。

## 许可

MIT