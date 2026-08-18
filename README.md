# DSH 毛玻璃主题（Apple 风 Glassmorphism）

给 DSH Web GUI 换上苹果风格的毛玻璃主题：半透明侧栏 / 对话框 / 消息气泡 + 背景模糊 + 可换背景 + 多图轮播 + 任务完成提醒。

> 主题由 3 部分组成：`glass-theme.css`（样式）+ `background-picker.js`（右下角控制面板）+ 对 `index.html` 注入两个引用。本仓库包含一键安装脚本，任何电脑上装好 DSH 后跑一条命令即可。

## 功能一览

- 右下角圆形小按钮 → 打开「背景与玻璃」控制面板
- **单图模式**：添加一张背景图
- **轮播模式**（高级设置，可折叠）：多选背景图 + 切换间隔 5~120 秒，切换带 0.6s 淡入淡出；单图/轮播二选一
- **模糊强度**、**整体透明度**滑块：实时生效、自动保存
- **任务完成提醒**：生成完成后提示，浏览器在后台也弹系统通知
- 所有设置持久化在浏览器 localStorage，关页面不丢

## 安装（在目标电脑上执行）

前提：目标电脑已安装并运行 DSH（Node.js 环境），且已全局安装 `@deepseek-ai/dsh`。

### 方式一：自动定位（推荐）

```bash
node install.js
```

脚本会自动在全局 node_modules 里查找 DSH 的 dist 目录（支持 nvm / 全局 npm 安装）。

### 方式二：手动指定 dist 路径

```bash
node install.js "C:\...\node_modules\@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-web-frontend\dist"
```

> 找不到 dist？在命令行执行 `npm root -g` 拿到全局 node_modules 路径，再拼上
> `@deepseek-ai\dsh\node_modules\@deepseek-ai\dsh-web-frontend\dist` 即可。

安装完成后：**重启 DSH**，浏览器打开页面后**强制刷新**（Windows/Linux：Ctrl+Shift+R，macOS：Cmd+Shift+R）。

## 检查 / 卸载

```bash
node install.js --check          # 查看安装状态 + 兼容性检查（不改动任何文件）
node install.js --uninstall      # 卸载：移除 index.html 标签 + 删除主题文件
```

## 升级 DSH 之后怎么办

`npm i -g @deepseek-ai/dsh` 升级会重新生成 dist，主题会失效。**重新跑一次 `node install.js` 即可**——主题文件在仓库里，不会丢失。

## 兼容性注意（重要）

主题通过 CSS 选择器引用 DSH 界面元素的**样式类名**（如 `uV2eYG_card`、`gdEzaW_bubble`）。这些类名是 DSH 前端**构建时生成**的（带哈希，运行时注入页面），**不同版本的 DSH 类名可能不同**，主题可能对不上而失效。

- 安装时脚本会读取目标 DSH 的版本号，与主题基于的版本对比并给出提示
- 本主题基于 DSH 版本：**`0.1.0-rc.6`**（`dsh` 与 `dsh-web-frontend` 同版本）
- 如果安装后界面没变化：说明当前 DSH 版本与主题不配套，需要对应版本的主题（或找作者更新）

## 文件说明

| 文件 | 作用 |
|---|---|
| `glass-theme.css` | 毛玻璃样式（背景 / 侧栏 / 对话框 / 气泡 / 面板 / 高光） |
| `background-picker.js` | 右下角控制面板 + 背景轮播 + 任务完成提醒 |
| `install.js` | 一键安装 / 检查 / 卸载脚本 |

## 修改主题后如何让效果生效

直接改这两个主题文件，然后重跑 `node install.js`——脚本会自动刷新 `index.html` 里的缓存版本号，浏览器强制刷新（Ctrl+Shift+R）即可看到新效果，不需要清浏览器缓存。

## 截图

（放一张你的效果截图在这里，让别人一眼看懂）
