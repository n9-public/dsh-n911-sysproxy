# dsh-n911-sysproxy 接手开发报告

日期：2026-12-15  
工作区：`D:\works\github\dsh-n911-sysproxy`  
运行环境：Windows 11、DeepSeek Harness `0.3.0-rc.2`、Node.js `v24.22.3`

## 1. 已完成

### 包与插件身份迁移

- npm 包名由 `dsh-sysproxy` 改为 `dsh-n911-sysproxy`，插件入口导出的 `name` 同步修改。
- `cordis.patch.yml` 的行模块名改为 `dsh-n911-sysproxy`，行 id 保持 `sysproxy`。
- `locale/zh.json` 与 `locale/en.json` 的插件标题统一为 `dsh-n911-sysproxy`。
- `package.json` 的仓库、主页、缺陷地址改为 `n9-public/dsh-n911-sysproxy`，保留原作者 Rei1mu 署名并增加 n9-public 维护者信息。
- `LICENSE` 保留原始 Rei1mu 版权行，补充 n9-public 版权行，仍为 MIT。

### DSH 兼容性

- 新增 `engines.dsh: ">=0.3.0-rc.2"`，不设上限。
- 按 SemVer 实测，该范围接受 `0.3.0-rc.2`、`0.3.0`、`0.3.99`、`0.4.0`、`1.0.0`，拒绝 `0.2.9`、`0.3.0-rc.1`。
- 未来预发布版本（例如 `0.4.0-rc.1`）受 SemVer 预发布匹配规则约束；到了新的主版本预发布阶段，需要按 DSH 接口情况复查并扩范围。
- `@deepseek-ai/schemastery` 依赖从 `~3.18.5` 调整为 `^3.20.0`，与 DSH `0.3.0-rc.2` 随附版本对齐。
- 宿主代理安装器解析顺序改为优先使用 `DSH_INSTALL_DIR`，再尝试 `process.argv[1]`；仍保留内置 undici dispatcher 回退。
- 运行日志前缀统一为 `dsh-n911-sysproxy:`。
- 导出 `normalizeProxyUrl`、`readRoute`、`policyEnv`、`proxyFor` 以便自动化测试。

### 文档与仓库卫生

- README 更新为中文项目说明，包含兼容范围、安装、旧插件迁移、覆盖范围和限制。
- `.gitignore` 新增 `.dsh-meow/`，避免记忆数据库进入版本控制。
- package 增加 `publishConfig`，指向公开 npm 注册表并设置 `access: "public"`。
- package 增加 `test` 脚本及 `semver` 开发依赖。

## 2. 验证结果

### 单元测试

命令：`npm test`

结果：10 项全部通过，覆盖：

- 插件导出名与 volatile 开关 Schema；
- 代理 URL 规范化及非 HTTP 协议拒绝；
- 注册表值到路由的映射、非法条目报告；
- 禁用、不可读、空配置、PAC 场景；
- 单代理地址覆盖 HTTP 与 HTTPS；
- 路由 key 稳定性与变更检测；
- loopback、域名、端口、通配符绕过规则；
- 宿主代理策略需要的环境结构；
- package 清单、`engines.dsh` 范围、导出与文件清单；
- bundle patch 与本地化文件中的新名称。

### 运行时冒烟

命令：使用 DSH 0.3.0-rc.2 的 Electron 运行时执行 `ai_helper/test/runtime-smoke.mjs`

结果：通过。日志确认：

- 成功解析宿主 `@deepseek-ai/dsh-http-proxy`，未走“未找到 dsh-http-proxy”回退分支；
- 读取到本机系统代理 `http://127.0.0.1:10808`；
- 插件日志使用新名称；
- 安装后 `HTTP_PROXY` / `HTTPS_PROXY` / `NO_PROXY` 已按宿主策略发布。

### 隔离 DSH Profile 实测

使用独立临时 `DSH_HOME`，通过 DSH CLI 创建 `web` 模板 profile，并执行：

- `dsh plugin --profile webcheck add D:/works/github/dsh-n911-sysproxy`：成功，以 `link:` 形式写入依赖和 bundles；
- `dsh --profile webcheck --dump-config`：组合结果包含 `id: sysproxy`、`name: dsh-n911-sysproxy`；
- `dsh --profile webcheck --help`：退出码 0；
- 启动临时 Web Host：正常输出监听 URL，进程保持运行，随后已停止测试进程。

### 打包安装实测

- `npm pack` 产物包含 7 个文件：LICENSE、README、cordis.patch.yml、lib/index.js、两个 locale、package.json。
- 将打包产物安装到一个全新的临时 npm 项目后，`import('dsh-n911-sysproxy')` 成功，导出 `name`、`apply`、`Config`，且 `Config` 的 `enabled` 字段标记为 volatile。
- 当前工作区改动均使用 LF；相关文件 CRLF 计数为 0。

## 3. 环境修复与 Desktop 安装结果

### 缺失的 pnpm 入口修复

尝试在现有 Desktop profile 中替换插件时，`plugin_manager` 返回：

```text
Error: Cannot find module 'D:\X-Program\DeepSeek_Harness\resources\runtime\primary-runtime\dependencies\pnpm\bin\pnpm.mjs'
```

`D:\X-Program\DeepSeek_Harness\resources\runtime` 目录为空。该问题影响 Desktop 的 `plugin_manager` 安装、移除等包操作，与插件代码无关。

最初创建了 NTFS 目录联接，使 `plugin_manager` 恢复正常：

```text
D:\X-Program\DeepSeek_Harness\resources\runtime\primary-runtime\dependencies\pnpm
  -> C:\Users\FSGROUP\AppData\Roaming\npm\node_modules\pnpm
```

该目录中的 pnpm 为 `12.6.0`。在 DSH 的 Electron 运行时下执行其 `bin/pnpm.mjs --version` 返回 `12.6.0`，随后 `plugin_manager` 的移除和安装操作恢复正常。

后续发现该联接会使插件页点击「添加插件」时闪烁一个黑色控制台窗口：对话框打开时会调用 `pluginManager.registries()`，宿主通过 `execa` 执行 `config get registry`，而全局 pnpm 12 的 `pnpm.mjs` wrapper 会再次启动原生 `pnpm.exe`，没有设置 `windowsHide`，因此 Windows 短暂创建控制台窗口。

现已把联接替换为真实目录，并使用一个隐藏子进程控制台的入口：

```text
D:\X-Program\DeepSeek_Harness\resources\runtime\primary-runtime\dependencies\pnpm\bin\pnpm.mjs
```

该 `pnpm.mjs` 使用 `spawnSync(..., { windowsHide: true })` 调用 `%APPDATA%\npm\node_modules\pnpm\pnpm.exe`。已验证 `--version` 返回 `12.6.0`、`config get registry` 返回正确地址。详见 [黑色控制台窗口排查](black-console-flash-investigation.md)。

注意：该入口是对缺失 DSH primary-runtime 的本地修复。升级、修复安装 DSH，或清理 `resources/runtime` 后，该入口可能丢失；长期方案是补齐官方 primary-runtime，或重新创建该入口。

### Desktop 插件替换结果

- `plugin_manager remove_bundle dsh-sysproxy`：`application: applied`，旧包从依赖中移除。
- `plugin_manager install_bundle D:/works/github/dsh-n911-sysproxy`：`application: applied`，依赖保存为 `link:`，包版本 `1.0.0`。
- `cordis_inspect Config.listConfigs`：当前 `sysproxy` 行只对应 `dsh-n911-sysproxy`，`packageDir` 指向 Desktop profile 下的新包链接。
- Desktop profile 的 `package.json` 与 `pnpm-lock.yaml` 已不再包含旧 `dsh-sysproxy`，旧包目录也清理完毕。
- 当前工具进程继承到 `HTTP_PROXY=http://127.0.0.1:10808`、`HTTPS_PROXY=http://127.0.0.1:10808`，`NO_PROXY` 含本地回环及系统绕过项，与新插件和系统代理设置一致。

### 包名安装与市场发布状态

- npm 注册表查询 `dsh-n911-sysproxy` 返回 404，名称当前未被占用。
- 当前机器的 npm 未登录，`npm publish` 尚未执行。
- 代码改动尚未创建 Git 提交，也未推送到 `n9-public/dsh-n911-sysproxy`。
- 本机配置的 dsh.so 市场索引中当前没有 `dsh-n911-sysproxy` 条目。

要让用户在插件市场只输入 `dsh-n911-sysproxy` 即可安装，需要完成其中一条路径：

1. 推送到 npm 后，用户通过市场或 `dsh plugin add dsh-n911-sysproxy` 安装；
2. 推送到 GitHub，给仓库加 `dsh-plugin` 话题，并在 dsh.so 提交页提交仓库或 npm 包名，等待市场索引同步。

当前 package.json、README、MIT 许可和 `dsh` 字段已满足 dsh.so 提交页列出的仓库接受标准。dsh.so 提交页：<https://www.dsh.so/zh/submit>。

## 4. 变更文件

- `package.json`、`package-lock.json`
- `cordis.patch.yml`
- `lib/index.js`
- `locale/en.json`、`locale/zh.json`
- `README.md`
- `LICENSE`
- `.gitignore`
- `ai_helper/test/sysproxy.test.mjs`
- `ai_helper/test/runtime-smoke.mjs`
- `ai_helper/docs/development-report.md`

## 5. 参考

- DSH 安装内文档：`@deepseek-ai/dsh-agent-preset/skills/dsh-doc/references/dsh-version.md`
- DSH 安装内文档：`@deepseek-ai/dsh-agent-preset/skills/dsh-doc/references/host-plugin.md`
- DSH 0.3.0-rc.2 运行版本：通过 `cordis_inspect` Runtime.getVersion 获取
- 宿主代理安装器：`@deepseek-ai/dsh-http-proxy` 0.3.0-rc.2
- dsh.so 提交说明：<https://www.dsh.so/zh/submit>
- DSH 插件索引官方说明：<https://deepseek-harness.github.io/deepseek-harness/en/guide/plugin-market>
