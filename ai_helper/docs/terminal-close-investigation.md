# 安装/卸载插件时终端关闭排查

日期：2026-12-15  
环境：Windows 11，DSH `0.3.0-rc.2`，`dsh-n911-sysproxy@1.0.0` 已启用

## 现象

用户安装其他插件（例如 `dshmarket@1.88.1`）后再卸载，两个过程中终端会瞬间关闭。

## 受控复现

1. 在 `dsh-n911-sysproxy` 启用状态下打开持久终端 `pty-1`。
2. 通过 DSH 原生 `plugin_manager` 安装 `dshmarket@1.88.1`：返回 `application: applied`。
3. 安装后调用 `terminal_list`：`pty-1` 仍处于 `running`，`terminal_send` 可正常执行命令并返回输出。
4. 通过 DSH 原生 `plugin_manager` 卸载 `dshmarket`：返回 `application: applied`。
5. 卸载后再次检查：`pty-1` 仍处于 `running`，继续执行命令成功。
6. 测试完成后移除了 `dshmarket`，并关闭测试终端 `pty-1`。

## 插件侧核对

- `dsh-n911-sysproxy` 是 Host-only bundle，`package.json` 中没有 `dsh.client`。
- 插件入口未注册终端、Session、Sidebar 或客户端 UI。
- 插件只做四件与网络有关的事：读取 Windows 注册表、发布代理环境变量、替换全局 undici dispatcher、监听配置开关。
- DSH 原生日志显示两次 pnpm 操作均成功，没有宿主崩溃记录。

## 原因判断

**当前证据不支持“终端关闭由 `dsh-n911-sysproxy` 引起”。** 在我们启用该插件的受控测试中，通过原生 `plugin_manager` 安装和卸载 `dshmarket` 都没有关闭终端进程。

更可能的原因有两个：

1. **`dshmarket` 自带宿主重启流程**：其包内含 `lib/restart.js`、`lib/self-reload.js`、`lib/hot.js`，README 也说明支持“按需重启”和脱离终端的重启助手。宿主重启会结束现有终端进程；自卸载本身通常也需要重启宿主。
2. **客户端插件图变化**：`dshmarket` 声明了 `dsh.client`，属于带 Web 客户端的插件。安装/卸载它会引起客户端插件图变化，受影响的客户端插件会以新组件状态重新挂载；DSH 文档明确说明，重新加载的客户端插件会丢失自身 React 状态，而 Session、Workspace 等数据层状态保留。侧栏终端标签的显示状态位于客户端，页面重载或客户端插件重新挂载后可能消失。

## 建议

- 如果要安装/卸载插件而不动宿主，使用 DSH 原生插件管理入口，而不是 `dshmarket` 的“重启宿主/自卸载”流程。
- 继续使用 `dshmarket` 时，可在其插件配置中设置 `allowRestart: false`，避免由它重启宿主；需要重启时再手动选择时机。
- 若终端标签消失但 Host 终端进程仍在，这是客户端侧栏状态丢失；若 Host 被重启，则终端进程与界面都会结束。
