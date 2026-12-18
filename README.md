# 运气选择 · Luck Choice

一款给“决策犹豫”时刻用的 DSH 插件：左边让硬币在两个固定选项之间做一次真正独立的 50/50 抽取，右边把昨晚的梦交给 AI 解读，再给你一次独立的 50% 抽取作为二次确认。

## 预览

![初始界面：命运硬币与运气小贴士](docs/preview-initial.png)

![完成梦境解读并触发二次确认后的界面](docs/preview-dream.png)

## 功能

- **命运硬币**：两个固定选项，各 50% 概率，每次点击都是独立抽取。
  - 依随自己欲望
  - 按照自己欲望相反的决定
- **运气小贴士**：输入昨晚的梦境（最多 3000 字），由 AI 返回梦境印象、象征线索、决策提示（二选一）、行动建议和一个留给你的反思问题。
- **二次确认**：解读完成后，可以点击「再让运气确认一次」，重新独立投出一次 50/50，用于确认刚才的决策提示。
- **本地随机与隐私**：硬币用浏览器 `crypto.getRandomValues` 取最低位（不可用时回退到 `Math.random()`）；梦境只随单次请求发送给当前配置的 DSH 模型，不写入会话或本地存储。
- **界面**：左下角「运气选择」入口 + 全屏浮层；跟随中英文界面切换和浅色/深色主题；支持 Esc 关闭、点击遮罩关闭、键盘焦点循环和“减少动态效果”。

## 使用

1. 点击左侧栏底部的硬币图标打开「运气选择」。
2. 在「命运硬币」区域点击「投一次硬币」，查看落定的选项。
3. 在「运气小贴士」区域写下令你印象最深的梦境片段，点击「请 AI 解读这个梦」。
4. 阅读 AI 的梦境回信；如果想再要一票，点击「再让运气确认一次」。

> 运气只负责打破僵局，不替你承担选择。梦境解读是一面象征性的镜子，不是预言或诊断。

## 实现概览

- **Host**：`index.js` 注册 `POST /api/luck-choice/dream`，校验同源 `Origin`、`Content-Type`、请求体大小和长度；通过 `ctx.llm` 使用当前默认模型（`agentDefaultModel.currentSelection()`；没有时回退到第一个可用 provider/model）流式生成，再从文本中提取 JSON 并做严格归一化。
- **Client**：`client.js` 使用 `window.__ModuleLoader__.load` 注册静态模块，通过 `ctx.slots` 挂载 `sidebar.footer.action` 和 `shell.overlay`，通过 `ctx.locale` 注册中英文字典。
- **AI 输出**：结构为 `{ impression, symbols: [{ image, meaning }], decision: 'follow' | 'oppose', guidance, question }`。服务端不接受其他决策值，也不会在模型返回无效时伪造分析。
- **错误处理**：HTTP 状态和错误码由 Host 统一返回，客户端映射为本地化提示；上游断开、超时、模型未配置、限流等情况各有提示。

## 包内容

| 文件 | 作用 |
| --- | --- |
| `index.js` | Host 路由与 AI 调用 |
| `client.js` | 侧栏入口、全屏浮层、硬币与梦境界面 |
| `locale/zh.json`、`locale/en.json` | 插件元数据 |
| `icon.svg` | 36×36 插件图标 |
| `cordis.patch.yml` | bundle 挂载声明 |
| `LICENSE` | MIT 许可证 |
| `docs/preview-*.png` | 界面预览截图 |

## 安装

### 从 DSH 插件市场安装

在 DSH 左侧进入 **插件 → 发现**，选择索引源后搜索「运气选择」或 `dsh-plugin-luck-choice`，打开插件卡片并点击 **安装**。

### 从 GitHub 安装

```powershell
dsh plugin --profile desktop add github:xindujt/dsh-plugin-luck-choice
```

也可以固定到某个提交：`github:xindujt/dsh-plugin-luck-choice#<commit>`。本项目没有构建步骤和安装期构建脚本。

### 从源码目录安装

```powershell
dsh plugin --profile desktop add .\dsh-plugin-luck-choice
```

安装后在 DSH 左侧栏底部点击「运气选择」。若未出现入口，重启 DSH 桌面应用。

## 兼容性

- DSH：`>=0.2.2-rc.5 <0.3.0`
- 随机数优先使用浏览器 `crypto.getRandomValues`，不可用时回退到 `Math.random()`。

## 开发验证

```powershell
npm test
```

测试覆盖 Host 路由校验、模型调用与输出归一化、客户端模块加载和语言字典完整性。测试文件保留在源码仓库中，不包含在 npm 发布包内。

## 许可

[MIT](LICENSE) © 2026 YG
