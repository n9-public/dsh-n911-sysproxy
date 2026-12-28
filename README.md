# dsh-n911-sysproxy

跟随 Windows 系统代理的 DeepSeek Harness 插件。
本插件开源仓库地址[https://github.com/n9-public/dsh-n911-sysproxy](https://github.com/n9-public/dsh-n911-sysproxy)

本项目是基于 [Rei1mu/dsh-sysproxy](https://github.com/Rei1mu/dsh-sysproxy) 的社区维护分支，包名统一为 **`dsh-n911-sysproxy`**，继续兼容 DSH 0.3 系列插件接口，并已完成 DSH `0.4.0-rc.1` 的加载与配置验证。

## 兼容性

| 项目 | 要求 |
| :-- | :-- |
| DeepSeek Harness | `>=0.3.0-rc.2 <0.4.0-0 \|\| >=0.4.0-rc.1`（保留 0.3 线，0.4 线从 `0.4.0-rc.1` 起支持） |
| Node.js | `>=22` |
| 操作系统 | Windows 10 / Windows 11 |

当前版本在 `0.3.0-rc.2` 与 `0.4.0-rc.1` 上完成加载与配置验证。`engines.dsh` 显式包含 `0.4.0-rc.1`，默认 semver 检查和 DSH 的 `includePrerelease` 检查均可通过；后续版本能否直接运行仍取决于 DSH 是否保持插件接口兼容。

## 作用

1. 每 5 秒读取一次注册表 `HKCU\Software\Microsoft\Windows\CurrentVersion\Internet Settings`。
2. 系统代理开启时，把 `ProxyServer` / `ProxyOverride` 安装为 DSH 的进程级 HTTP 路由。
3. 系统代理关闭或改地址时自动跟随，不需要重启。
4. 插件页开关关闭后，恢复 DSH 启动时的路由。

## 覆盖范围

| 出口 | 是否走系统代理 |
| :-- | :-- |
| 模型 API 请求（`fetch`） | 是 |
| `web_fetch` 工具 | 是（复用 DSH 自带的 `dsh-http-proxy` 策略） |
| bash / MCP 等子进程 | 是（写入 `HTTP_PROXY`、`HTTPS_PROXY`、`NO_PROXY`） |
| localhost、`127.0.0.0/8`、`ProxyOverride` 列出的主机 | 否 |

插件优先通过 `DSH_INSTALL_DIR` 解析宿主自带的 `@deepseek-ai/dsh-http-proxy`，让全局 dispatcher、`web_fetch` 路由和子进程环境使用同一份策略。宿主包不可用时，退回插件内置的 undici dispatcher。

## 不支持

- PAC 脚本（`AutoConfigURL`）。只记一条日志，然后直连。
- SOCKS 代理条目（`socks=...`）。跳过并记日志。
- 非 Windows 平台。插件直接空转。

## 安装

在 DSH 的插件市场 / Discover 中搜索 `dsh-n911-sysproxy`，选择对应条目并安装。条目收录和同步由插件市场完成。

发布到 npm 后，也可以直接使用包名安装：

```sh
dsh plugin --profile desktop add dsh-n911-sysproxy
```

本地开发时，可在「插件」→「添加插件」里填写本仓库目录，或使用绝对路径安装。安装并启用后重启 DSH，插件页出现 `dsh-n911-sysproxy` 和 `enabled` 开关。

从 GitHub 源码 zip 解压出的目录可以直接通过「添加插件」安装，不需要预先执行 `npm install`。插件会优先使用自身依赖，缺少本地依赖时从当前 DSH 安装目录解析 `@deepseek-ai/schemastery` 和 `undici`。

从旧版 `dsh-sysproxy` 迁移时，先停用并移除旧插件，再启用 `dsh-n911-sysproxy`，避免两个插件同时改写进程路由。

## 配置

| 字段 | 类型 | 默认 | 说明 |
| :-- | :-- | :-- | :-- |
| `enabled` | boolean | `true` | 跟随系统代理。关闭后直连。改动立即生效，不需要重启。 |

不要在启动环境或凭据环境文件中预设 `HTTP_PROXY` / `HTTPS_PROXY`。启动环境先于插件生效，会和本插件争抢路由。需要固定代理时，直接开 Windows 系统代理。

## 说明

- 插件运行在 `dsh-desktop-host` 子进程里，拿不到 Electron 的 `Tray` 对象，因此没有托盘「重启」菜单项。需要重启应用时，用托盘的「退出」后重新打开。
- 本插件源自 Rei1mu 的 `dsh-sysproxy`，保留原始 MIT 许可与署名。

## 许可证

MIT
